const jwt = require('jsonwebtoken');
const User = require('../../modules/identity/User');

// Protect routes middleware
exports.protect = async (req, res, next) => {
  try {
    let token;

    // Check for token in headers
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
      token = req.headers.authorization.split(' ')[1];
    } else if (req.cookies && req.cookies.token) {
      token = req.cookies.token;
    }

    // Make sure token exists
    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Not authorized to access this route'
      });
    }

    // Verify token
    try {
      const { isTokenBlacklisted } = require('../../middleware/auth');
      if (await isTokenBlacklisted(token)) {
        return res.status(401).json({
          success: false,
          message: 'Token has been revoked',
          code: 'TOKEN_REVOKED'
        });
      }

      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      console.log('Protect Middleware: Token Decoded:', decoded);

      req.user = await User.findByPk(decoded.id);

      if (!req.user) {
        console.log('Protect Middleware: User Not Found for ID:', decoded.id);
        return res.status(401).json({ success: false, message: 'User belonging to token no longer exists' });
      }

      // Check if user account is active
      if (req.user.status !== 'active') {
        console.log('Protect Middleware: User Inactive - ID:', decoded.id, 'Status:', req.user.status);
        return res.status(401).json({ success: false, message: 'Account is inactive' });
      }

      // Normalize role to accountType for frontend compatibility (PascalCase)
      req.user.accountType = req.user.role.charAt(0).toUpperCase() + req.user.role.slice(1);

      console.log('Protect Middleware: User Role:', req.user.role, 'AccountType:', req.user.accountType);
      next();
    } catch (err) {
      console.error('Protect Middleware: Token Verification Failed:', err.message);
      return res.status(401).json({
        success: false,
        message: 'Not authorized to access this route'
      });
    }

  } catch (err) {
    return res.status(401).json({
      success: false,
      message: 'Not authorized: ' + (err.message || 'Unknown error'),
      ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
    });
  }
};

// Grant access to specific roles
exports.authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: `User role ${req.user ? req.user.role : 'unknown'} is not authorized to access this route`
      });
    }
    next();
  };
};

// Optional Authentication (sets req.user if token valid, else continues)
exports.optionalAuth = async (req, res, next) => {
  try {
    let token;
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
      token = req.headers.authorization.split(' ')[1];
    } else if (req.cookies && req.cookies.token) {
      token = req.cookies.token;
    }

    if (!token) {
      return next();
    }

    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      req.user = await User.findByPk(decoded.id);
      next();
    } catch (err) {
      // Invalid token? Just continue as guest
      // console.log('OptionalAuth: Token failed, continuing as guest');
      next();
    }
  } catch (err) {
    next();
  }
};