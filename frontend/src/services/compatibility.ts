// src/services/compatibility.ts
// @ts-ignore
import { /* apiService, authService, */ userService, productService, courseService /* , settingsService */ } from './api';
import { User, Product, Course, ApiResponse, PaginatedResponse } from '../types';

/**
 * Compatibility layer for API responses between old and new backend
 */
export class CompatibilityLayer {
  /**
   * Transforms user data from backend format to frontend format
   * @param userData Raw user data from backend
   * @returns Transformed user data
   */
  static transformUser(userData: any): User {
    return {
      id: userData.id || userData._id || '',
      email: userData.email || '',
      name: userData.name || userData.fullName || userData.username || '',
      role: userData.role || userData.userRole || 'user',
      avatar: userData.avatar || userData.profilePicture || userData.image || null,
      createdAt: userData.createdAt || userData.created_at || new Date().toISOString(),
      updatedAt: userData.updatedAt || userData.updated_at || new Date().toISOString(),
    };
  }

  /**
   * Transforms product data from backend format to frontend format
   * @param productData Raw product data from backend
   * @returns Transformed product data
   */
  static transformProduct(productData: any): Product {
    return {
      id: productData.id || productData._id || '',
      name: productData.name || productData.title || '',
      description: productData.description || productData.desc || '',
      price: productData.price || productData.amount || 0,
      category: productData.category || productData.categoryId || '',
      image: productData.image || productData.imageUrl || productData.img || '',
      stock: productData.stock || productData.quantity || 0,
      rating: productData.rating || productData.avgRating || 0,
      sellerId: productData.sellerId || productData.vendorId || productData.userId || '',
      createdAt: productData.createdAt || productData.created_at || new Date().toISOString(),
      updatedAt: productData.updatedAt || productData.updated_at || new Date().toISOString(),
    };
  }

  /**
   * Transforms course data from backend format to frontend format
   * @param courseData Raw course data from backend
   * @returns Transformed course data
   */
  static transformCourse(courseData: any): Course {
    return {
      id: courseData.id || courseData._id || '',
      title: courseData.title || courseData.name || '',
      description: courseData.description || courseData.desc || '',
      instructor: courseData.instructor || courseData.author || courseData.teacher || '',
      duration: courseData.duration || courseData.hours || 0,
      price: courseData.price || courseData.amount || 0,
      thumbnail: courseData.thumbnail || courseData.image || courseData.img || '',
      rating: courseData.rating || courseData.avgRating || 0,
      lessons: courseData.lessons || [],
      createdAt: courseData.createdAt || courseData.created_at || new Date().toISOString(),
      updatedAt: courseData.updatedAt || courseData.updated_at || new Date().toISOString(),
    };
  }

  /**
   * Transforms API response to ensure compatibility
   * @param response Raw API response
   * @returns Compatible response
   */
  static transformApiResponse<T>(response: any): ApiResponse<T> {
    // Handle different response formats
    if (response.success !== undefined) {
      // Already in new format
      return {
        success: response.success,
        data: response.data,
        message: response.message,
        error: response.error
      };
    } else if (response.status === 'ok' || response.status === 'success') {
      // Old format with status field
      return {
        success: true,
        data: response.data || response.result || response,
        message: response.message
      };
    } else if (response.error || response.err) {
      // Error response
      return {
        success: false,
        error: response.error || response.err || response.message,
        message: response.message
      };
    } else {
      // Assume success for backward compatibility
      return {
        success: true,
        data: response
      };
    }
  }

  /**
   * Transforms paginated response to ensure compatibility
   * @param response Raw paginated API response
   * @returns Compatible paginated response
   */
  static transformPaginatedResponse<T>(response: any): PaginatedResponse<T> {
    // New format
    if (response.data && response.total !== undefined) {
      return {
        data: response.data,
        total: response.total,
        page: response.page,
        limit: response.limit,
        totalPages: response.totalPages
      };
    }
    // Old format with different field names
    else if (response.items || response.results) {
      return {
        data: response.items || response.results,
        total: response.total || response.count || 0,
        page: response.page || response.currentPage || 1,
        limit: response.limit || response.perPage || 10,
        totalPages: response.totalPages || response.lastPage || 1
      };
    }
    // Default case
    else {
      return {
        data: response.data || [],
        total: response.total || response.count || 0,
        page: response.page || 1,
        limit: response.limit || 10,
        totalPages: Math.ceil((response.total || response.count || 0) / (response.limit || 10))
      };
    }
  }

  /**
   * Wrapper for user profile retrieval with compatibility
   * @returns User profile data
   */
  static async getUserProfile(): Promise<User> {
    try {
      const response = await userService.getProfile();
      const transformedResponse = this.transformApiResponse(response.data);

      if (!transformedResponse.success || !transformedResponse.data) {
        throw new Error(transformedResponse.error || 'Failed to fetch user profile');
      }

      return this.transformUser(transformedResponse.data);
    } catch (error) {
      console.error('Error fetching user profile:', error);
      throw error;
    }
  }

  /**
   * Wrapper for getting paginated products with compatibility
   * @param params Query parameters
   * @returns Paginated products
   */
  static async getProducts(params?: { page?: number; limit?: number; category?: string; search?: string }): Promise<PaginatedResponse<Product>> {
    try {
      const response = await productService.getProducts(params);
      const transformedResponse = this.transformApiResponse(response.data);

      if (!transformedResponse.success || !transformedResponse.data) {
        throw new Error(transformedResponse.error || 'Failed to fetch products');
      }

      const paginatedData = this.transformPaginatedResponse(transformedResponse.data);
      return {
        ...paginatedData,
        data: paginatedData.data.map(item => this.transformProduct(item))
      };
    } catch (error) {
      console.error('Error fetching products:', error);
      throw error;
    }
  }

  /**
   * Wrapper for getting paginated courses with compatibility
   * @param params Query parameters
   * @returns Paginated courses
   */
  static async getCourses(params?: { page?: number; limit?: number; category?: string; search?: string }): Promise<PaginatedResponse<Course>> {
    try {
      const response = await courseService.getCourses(params);
      const transformedResponse = this.transformApiResponse(response.data);

      if (!transformedResponse.success || !transformedResponse.data) {
        throw new Error(transformedResponse.error || 'Failed to fetch courses');
      }

      const paginatedData = this.transformPaginatedResponse(transformedResponse.data);
      return {
        ...paginatedData,
        data: paginatedData.data.map(item => this.transformCourse(item))
      };
    } catch (error) {
      console.error('Error fetching courses:', error);
      throw error;
    }
  }
}

// Export individual transformation functions
export const {
  transformUser,
  transformProduct,
  transformCourse,
  transformApiResponse,
  transformPaginatedResponse
} = CompatibilityLayer;

// Export the compatibility layer as a service
export default CompatibilityLayer;