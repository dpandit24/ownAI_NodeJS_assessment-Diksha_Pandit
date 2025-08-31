import { Request, Response, NextFunction } from 'express';
import { Schema } from 'joi';
import { ResponseHandler } from '../utils/responseHandler';

export class ValidationMiddleware {
  static validate(schema: Schema, property: 'body' | 'query' | 'params' = 'body') {
    return (req: Request, res: Response, next: NextFunction): void => {
      const { error, value } = schema.validate(req[property], {
        abortEarly: false,
        stripUnknown: true,
        allowUnknown: false
      });

      if (error) {
        const errorDetails = error.details.map(detail => ({
          field: detail.path.join('.'),
          message: detail.message
        }));

        ResponseHandler.validationError(res, 'Validation failed', errorDetails);
        return;
      }

      // Replace the request data with validated data
      req[property] = value;
      next();
    };
  }

  static validateBody(schema: Schema) {
    return ValidationMiddleware.validate(schema, 'body');
  }

  static validateQuery(schema: Schema) {
    return ValidationMiddleware.validate(schema, 'query');
  }

  static validateParams(schema: Schema) {
    return ValidationMiddleware.validate(schema, 'params');
  }
}
