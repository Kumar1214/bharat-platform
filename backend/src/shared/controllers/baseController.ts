import { Request, Response } from 'express';
import { parsePagination, formatPaginatedResponse, buildSequelizePaginationSortOptions } from '../utils/pagination';
import { cacheService } from '../utils/cache';

export interface BaseControllerOptions {
  cacheTtl?: number;
  defaultSortField?: string;
  defaultSortOrder?: 'ASC' | 'DESC';
}

export class BaseController {
  protected cacheTtl: number;
  protected defaultSortField: string;
  protected defaultSortOrder: 'ASC' | 'DESC';

  constructor(options: BaseControllerOptions = {}) {
    this.cacheTtl = options.cacheTtl || 300; // 5 minutes default
    this.defaultSortField = options.defaultSortField || 'createdAt';
    this.defaultSortOrder = options.defaultSortOrder || 'DESC';
  }

  /**
   * Get paginated results with caching
   * @param req Express request
   * @param res Express response
   * @param model Sequelize model
   * @param cacheKey Cache key prefix
   * @param whereClause Additional WHERE conditions
   * @param includeClause Include associations
   */
  async getPagedResults(
    req: Request,
    res: Response,
    model: any,
    cacheKey: string,
    whereClause: any = {},
    includeClause: any = []
  ): Promise<void | Response> {
    try {
      // Parse pagination parameters
      const pagination = parsePagination(req.query);

      // Build cache key with pagination params
      const fullCacheKey = `${cacheKey}:page-${pagination.page}:limit-${pagination.limit}`;

      // Try to get from cache
      const cachedResult = await cacheService.get(fullCacheKey);
      if (cachedResult) {
        res.set('X-Cache', 'HIT');
        return res.json({
          success: true,
          ...cachedResult
        });
      }

      // Build pagination and sort options
      const paginationOptions = buildSequelizePaginationSortOptions(
        pagination,
        this.defaultSortField,
        this.defaultSortOrder
      );

      // Query the database
      const { count, rows } = await model.findAndCountAll({
        where: whereClause,
        include: includeClause,
        distinct: true,
        ...paginationOptions
      });

      // Format the response
      const result = formatPaginatedResponse(
        rows,
        count,
        pagination.page,
        pagination.limit
      );

      // Cache the result
      await cacheService.set(fullCacheKey, result, { ttl: this.cacheTtl });

      res.set('X-Cache', 'MISS');
      res.json({
        success: true,
        ...result
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: (error as Error).message
      });
    }
  }

  /**
   * Get a single record with caching
   * @param req Express request
   * @param res Express response
   * @param model Sequelize model
   * @param cacheKey Cache key
   * @param id Record ID
   */
  async getSingleRecord(
    _req: Request,
    res: Response,
    model: any,
    cacheKey: string,
    id: string | number
  ): Promise<void | Response> {
    try {
      // Try to get from cache
      const cachedResult = await cacheService.get(cacheKey);
      if (cachedResult) {
        res.set('X-Cache', 'HIT');
        return res.json({
          success: true,
          data: cachedResult
        });
      }

      // Query the database
      const record = await model.findByPk(id);

      if (!record) {
        return res.status(404).json({
          success: false,
          error: 'Record not found'
        });
      }

      // Cache the result
      await cacheService.set(cacheKey, record, { ttl: this.cacheTtl });

      res.set('X-Cache', 'MISS');
      res.json({
        success: true,
        data: record
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: (error as Error).message
      });
    }
  }

  /**
   * Create a new record
   * @param req Express request
   * @param res Express response
   * @param model Sequelize model
   * @param createData Data to create
   * @param cacheKey Cache key to invalidate
   */
  async createRecord(
    _req: Request,
    res: Response,
    model: any,
    createData: any,
    cacheKey?: string
  ): Promise<void | Response> {
    try {
      // Create the record
      const record = await model.create(createData);

      // Invalidate related cache
      if (cacheKey) {
        await cacheService.invalidate(cacheKey);
      }

      return res.status(201).json({
        success: true,
        data: record
      });
    } catch (error) {
      return res.status(500).json({
        success: false,
        error: (error as Error).message
      });
    }
  }

  /**
   * Update a record
   * @param req Express request
   * @param res Express response
   * @param model Sequelize model
   * @param id Record ID
   * @param updateData Data to update
   * @param cacheKey Cache key to invalidate
   */
  async updateRecord(
    _req: Request,
    res: Response,
    model: any,
    id: string | number,
    updateData: any,
    cacheKey?: string
  ): Promise<void | Response> {
    try {
      // Find the record
      const record = await model.findByPk(id);

      if (!record) {
        return res.status(404).json({
          success: false,
          error: 'Record not found'
        });
      }

      // Update the record
      await record.update(updateData);

      // Invalidate related cache
      if (cacheKey) {
        await cacheService.invalidate(cacheKey);
      }

      return res.json({
        success: true,
        data: record
      });
    } catch (error) {
      return res.status(500).json({
        success: false,
        error: (error as Error).message
      });
    }
  }

  /**
   * Delete a record
   * @param req Express request
   * @param res Express response
   * @param model Sequelize model
   * @param id Record ID
   * @param cacheKey Cache key to invalidate
   */
  async deleteRecord(
    _req: Request,
    res: Response,
    model: any,
    id: string | number,
    cacheKey?: string
  ): Promise<void | Response> {
    try {
      // Find the record
      const record = await model.findByPk(id);

      if (!record) {
        return res.status(404).json({
          success: false,
          error: 'Record not found'
        });
      }

      // Delete the record
      await record.destroy();

      // Invalidate related cache
      if (cacheKey) {
        await cacheService.invalidate(cacheKey);
      }

      return res.json({
        success: true,
        message: 'Record deleted successfully'
      });
    } catch (error) {
      return res.status(500).json({
        success: false,
        error: (error as Error).message
      });
    }
  }
}