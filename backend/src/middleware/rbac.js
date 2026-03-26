/**
 * Role-Based Access Control (RBAC) Middleware
 * Implements GUEST, STUDENT, INSTRUCTOR, ADMIN roles with hierarchical permissions
 */

// Role hierarchy (higher number = more permissions)
const ROLE_HIERARCHY = {
  GUEST: 0,
  STUDENT: 1,
  INSTRUCTOR: 2,
  ADMIN: 3,
  SUPERADMIN: 4
};

// Permission definitions for each role
const ROLE_PERMISSIONS = {
  GUEST: [
    'view:public-content',
    'search:public'
  ],
  STUDENT: [
    'view:public-content',
    'view:enrolled-courses',
    'view:own-profile',
    'edit:own-profile',
    'search:public',
    'take:quizzes',
    'submit:assignments',
    'view:certificates',
    'purchase:courses',
    'manage:own-wallet'
  ],
  INSTRUCTOR: [
    'view:public-content',
    'view:own-courses',
    'create:courses',
    'edit:own-courses',
    'delete:own-courses',
    'manage:course-content',
    'manage:quizzes',
    'manage:questions',
    'grade:submissions',
    'view:student-progress',
    'view:own-analytics',
    'edit:own-profile',
    'view:own-profile'
  ],
  ADMIN: [
    'view:all-users',
    'manage:all-users',
    'view:all-courses',
    'manage:all-courses',
    'manage:categories',
    'manage:roles',
    'view:analytics',
    'manage:settings',
    'manage:content',
    'manage:media',
    'view:system-logs',
    'manage:payments',
    'manage:refunds',
    'manage:coupons',
    'manage:shipping',
    'manage:orders',
    'manage:products',
    'manage:inventory',
    'manage:coupons',
    'view:feedback',
    'manage:feedback',
    'access:admin-panel',
    'view:own-profile',
    'edit:own-profile'
  ],
  SUPERADMIN: [
    // All permissions
    'super:all',
    'manage:admins',
    'manage:system',
    'view:all-logs',
    'manage:integrations',
    'manage:webhooks',
    'manage:api-keys',
    'manage:plugins',
    'manage:backup',
    'manage:security'
  ]
};

/**
 * Check if a role has a specific permission
 */
const hasPermission = (role, permission) => {
  const permissions = ROLE_PERMISSIONS[role] || [];
  
  // Superadmin has all permissions
  if (permissions.includes('super:all')) {
    return true;
  }
  
  return permissions.includes(permission);
};

/**
 * Check if a role has any of the specified permissions
 */
const hasAnyPermission = (role, permissions) => {
  return permissions.some(permission => hasPermission(role, permission));
};

/**
 * Check if a role has all of the specified permissions
 */
const hasAllPermissions = (role, permissions) => {
  return permissions.every(permission => hasPermission(role, permission));
};

/**
 * Check if role1 has equal or higher permissions than role2
 */
const isRoleEqualOrHigher = (role1, role2) => {
  return ROLE_HIERARCHY[role1] >= ROLE_HIERARCHY[role2];
};

/**
 * Get all permissions for a role
 */
const getRolePermissions = (role) => {
  return ROLE_PERMISSIONS[role] || [];
};

/**
 * RBAC Middleware Factory
 * Creates middleware to check for specific permissions
 */
const rbac = (requiredPermissions) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required',
        code: 'AUTH_REQUIRED'
      });
    }

    const userRole = req.user.role;
    const userPermissions = ROLE_PERMISSIONS[userRole] || [];

    // Superadmin bypass
    if (userPermissions.includes('super:all')) {
      return next();
    }

    // Check if requiredPermissions is an array or single permission
    const permissions = Array.isArray(requiredPermissions) 
      ? requiredPermissions 
      : [requiredPermissions];

    // Check if user has any of the required permissions
    const hasAccess = permissions.some(permission => 
      userPermissions.includes(permission)
    );

    if (!hasAccess) {
      logger.warn(`RBAC: User ${req.user.email} (${userRole}) denied access to permission(s): ${permissions.join(', ')}`);
      return res.status(403).json({
        success: false,
        message: 'Insufficient permissions',
        code: 'INSUFFICIENT_PERMISSIONS',
        required: permissions,
        userRole: userRole
      });
    }

    next();
  };
};

/**
 * Role-based middleware factory
 * Allows access to specific roles only
 */
const requireRole = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required',
        code: 'AUTH_REQUIRED'
      });
    }

    const userRole = req.user.role;

    if (!allowedRoles.includes(userRole)) {
      logger.warn(`RBAC: User ${req.user.email} (${userRole}) role not in allowed list: ${allowedRoles.join(', ')}`);
      return res.status(403).json({
        success: false,
        message: 'Role not authorized',
        code: 'ROLE_NOT_AUTHORIZED',
        requiredRoles: allowedRoles,
        userRole: userRole
      });
    }

    next();
  };
};

/**
 * Minimum role requirement middleware
 * User must have role >= requiredRole in hierarchy
 */
const minimumRole = (requiredRole) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required',
        code: 'AUTH_REQUIRED'
      });
    }

    const userRole = req.user.role;

    if (!isRoleEqualOrHigher(userRole, requiredRole)) {
      logger.warn(`RBAC: User ${req.user.email} (${userRole}) does not meet minimum role requirement: ${requiredRole}`);
      return res.status(403).json({
        success: false,
        message: `Minimum role '${requiredRole}' required`,
        code: 'MINIMUM_ROLE_REQUIRED',
        requiredRole: requiredRole,
        userRole: userRole
      });
    }

    next();
  };
};

/**
 * Admin-only middleware
 */
const adminOnly = (req, res, next) => {
  return requireRole('ADMIN', 'SUPERADMIN')(req, res, next);
};

/**
 * Instructor or higher middleware
 */
const instructorOrHigher = (req, res, next) => {
  return minimumRole('INSTRUCTOR')(req, res, next);
};

/**
 * Student or higher middleware
 */
const studentOrHigher = (req, res, next) => {
  return minimumRole('STUDENT')(req, res, next);
};

/**
 * Self or owner check middleware
 * Used for resources that users can only access if they own them or have higher role
 */
const selfOrHigher = (getOwnerId) => {
  return async (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required',
        code: 'AUTH_REQUIRED'
      });
    }

    // Admin and superadmin can access any resource
    if (['ADMIN', 'SUPERADMIN'].includes(req.user.role)) {
      return next();
    }

    try {
      const ownerId = await getOwnerId(req);
      
      if (req.user.id !== ownerId) {
        logger.warn(`RBAC: User ${req.user.email} denied access to resource owned by user ${ownerId}`);
        return res.status(403).json({
          success: false,
          message: 'Access denied',
          code: 'NOT_RESOURCE_OWNER'
        });
      }

      next();
    } catch (error) {
      logger.error(`RBAC selfOrHigher error: ${error.message}`);
      return res.status(500).json({
        success: false,
        message: 'Authorization check failed',
        code: 'AUTH_CHECK_FAILED'
      });
    }
  };
};

/**
 * Ownership with role hierarchy
 * Allows access if: user owns resource OR user has higher role
 */
const ownerOrRoleHigher = (getOwnerId, ownerRoleField = 'role') => {
  return async (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required',
        code: 'AUTH_REQUIRED'
      });
    }

    try {
      const ownerId = await getOwnerId(req);
      const owner = await require('../models/User').findByPk(ownerId);
      
      if (!owner) {
        return res.status(404).json({
          success: false,
          message: 'Resource owner not found',
          code: 'OWNER_NOT_FOUND'
        });
      }

      // Check if user owns the resource
      const isOwner = req.user.id === ownerId;
      
      // Check if user has higher role than owner
      const userHierarchy = ROLE_HIERARCHY[req.user.role] || 0;
      const ownerHierarchy = ROLE_HIERARCHY[owner[ownerRoleField]] || 0;
      const hasHigherRole = userHierarchy > ownerHierarchy;

      if (!isOwner && !hasHigherRole) {
        logger.warn(`RBAC: User ${req.user.email} denied access to resource owned by ${owner.email}`);
        return res.status(403).json({
          success: false,
          message: 'Access denied',
          code: 'ACCESS_DENIED'
        });
      }

      next();
    } catch (error) {
      logger.error(`RBAC ownerOrRoleHigher error: ${error.message}`);
      return res.status(500).json({
        success: false,
        message: 'Authorization check failed',
        code: 'AUTH_CHECK_FAILED'
      });
    }
  };
};

// Import logger here to avoid circular dependency
const logger = require('../utils/logger');

module.exports = {
  ROLE_HIERARCHY,
  ROLE_PERMISSIONS,
  hasPermission,
  hasAnyPermission,
  hasAllPermissions,
  isRoleEqualOrHigher,
  getRolePermissions,
  rbac,
  requireRole,
  minimumRole,
  adminOnly,
  instructorOrHigher,
  studentOrHigher,
  selfOrHigher,
  ownerOrRoleHigher
};
