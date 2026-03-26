import { Request, Response, NextFunction } from 'express';

interface CustomError extends Error {
  statusCode?: number;
  code?: string | number;
  name: string;
  errors?: Record<string, any>;
}

const errorHandler = (err: CustomError, _req: Request, res: Response, _next: NextFunction) => {
  let error = { ...err };
  error.message = err.message;

  // Log error for debugging in development
  if (process.env.NODE_ENV === 'development') {
    console.error('Error:', err);
  }

  // Mongoose bad ObjectId (not applicable since we're using Sequelize, but keeping for compatibility)
  if (err.name === 'CastError') {
    const message = 'Resource not found';
    error = { statusCode: 404, message } as CustomError;
  }

  // Sequelize unique constraint violation
  if (err.code === '23505') { // PostgreSQL unique violation code
    const message = 'Duplicate field value entered';
    error = { statusCode: 400, message } as CustomError;
  }

  // Sequelize validation error
  if (err.name === 'SequelizeValidationError' || err.name === 'ValidationError') {
    const message = Object.values(err.errors || {}).map((val: any) => val.message).join(', ');
    error = { statusCode: 400, message } as CustomError;
  }

  // JWT errors
  if (err.name === 'JsonWebTokenError') {
    const message = 'Invalid token';
    error = { statusCode: 401, message } as CustomError;
  }

  if (err.name === 'TokenExpiredError') {
    const message = 'Token expired';
    error = { statusCode: 401, message } as CustomError;
  }

  res.status(error.statusCode || 500).json({
    success: false,
    error: error.message || 'Server Error'
  });
};

export default errorHandler;