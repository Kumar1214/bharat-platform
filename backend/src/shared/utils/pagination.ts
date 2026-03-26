export interface PaginationOptions {
  page: number;
  limit: number;
  offset: number;
}

export interface PaginatedResult<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

/**
 * Parse pagination parameters from request query
 * @param query Express request query object
 * @param defaultPage Default page number (1)
 * @param defaultLimit Default limit (10)
 * @param maxLimit Maximum allowed limit (100)
 * @returns Parsed pagination options
 */
export const parsePagination = (
  query: any,
  defaultPage: number = 1,
  defaultLimit: number = 10,
  maxLimit: number = 100
): PaginationOptions => {
  // Parse page
  let page = parseInt(query.page, 10);
  if (isNaN(page) || page < 1) {
    page = defaultPage;
  }

  // Parse limit
  let limit = parseInt(query.limit, 10);
  if (isNaN(limit) || limit < 1) {
    limit = defaultLimit;
  } else if (limit > maxLimit) {
    limit = maxLimit;
  }

  const offset = (page - 1) * limit;

  return { page, limit, offset };
};

/**
 * Calculate pagination metadata
 * @param total Total number of records
 * @param page Current page
 * @param limit Number of records per page
 * @returns Pagination metadata
 */
export const calculatePaginationMeta = (
  total: number,
  page: number,
  limit: number
): Omit<PaginatedResult<any>, 'data'> => {
  const totalPages = Math.ceil(total / limit);

  return {
    total,
    page,
    limit,
    totalPages
  };
};

/**
 * Format paginated response
 * @param data Array of data items
 * @param total Total number of records
 * @param page Current page
 * @param limit Number of records per page
 * @returns Formatted paginated response
 */
export const formatPaginatedResponse = <T>(
  data: T[],
  total: number,
  page: number,
  limit: number
): PaginatedResult<T> => {
  const meta = calculatePaginationMeta(total, page, limit);
  
  return {
    data,
    ...meta
  };
};

/**
 * Build Sequelize pagination options
 * @param pagination Pagination options
 * @returns Sequelize pagination options
 */
export const buildSequelizePaginationOptions = (pagination: PaginationOptions) => {
  return {
    limit: pagination.limit,
    offset: pagination.offset
  };
};

/**
 * Build Sequelize pagination and sorting options
 * @param pagination Pagination options
 * @param sortField Field to sort by (default: 'createdAt')
 * @param sortOrder Sort order (default: 'DESC')
 * @returns Sequelize pagination and sorting options
 */
export const buildSequelizePaginationSortOptions = (
  pagination: PaginationOptions,
  sortField: string = 'createdAt',
  sortOrder: 'ASC' | 'DESC' = 'DESC'
) => {
  return {
    ...buildSequelizePaginationOptions(pagination),
    order: [[sortField, sortOrder]]
  };
};