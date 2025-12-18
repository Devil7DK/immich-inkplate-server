import type { Request, RequestHandler } from 'express';
import * as Yup from 'yup';

import { logger } from '../logger';

type InferSchema<T> = T extends Yup.AnyObjectSchema
  ? Yup.InferType<T>
  : Record<string, never>;

export const validate = <
  B extends Yup.AnyObjectSchema | undefined,
  P extends Yup.AnyObjectSchema | undefined,
  Q extends Yup.AnyObjectSchema | undefined,
>(schemas: {
  body?: B;
  params?: P;
  query?: Q;
}): RequestHandler<
  P extends Yup.AnyObjectSchema ? InferSchema<P> : Record<string, never>,
  Record<string, unknown>,
  B extends Yup.AnyObjectSchema ? InferSchema<B> : Record<string, never>,
  Q extends Yup.AnyObjectSchema ? InferSchema<Q> : Record<string, never>
> => {
  return async (
    req: Request<
      P extends Yup.AnyObjectSchema ? InferSchema<P> : Record<string, never>,
      Record<string, unknown>,
      B extends Yup.AnyObjectSchema ? InferSchema<B> : Record<string, never>,
      Q extends Yup.AnyObjectSchema ? InferSchema<Q> : Record<string, never>
    >,
    res,
    next,
  ) => {
    try {
      // ✅ Validate params if schema provided
      if (schemas.params) {
        const validatedParams: InferSchema<NonNullable<P>> =
          await schemas.params.validate(req.params, {
            abortEarly: false,
            stripUnknown: true,
          });
        req.params = validatedParams;
      }

      // ✅ Validate query if schema provided
      if (schemas.query) {
        await schemas.query.validate(req.query, {
          abortEarly: false,
          stripUnknown: true,
        });
      }

      // ✅ Validate body if schema provided
      if (schemas.body) {
        const validatedBody: InferSchema<NonNullable<B>> =
          await schemas.body.validate(req.body, {
            abortEarly: false,
            stripUnknown: true,
          });
        req.body = validatedBody;
      }

      next();
    } catch (error) {
      logger.error('Validation error:', error);
      res.status(400).json({
        error:
          error instanceof Yup.ValidationError
            ? error.errors
            : 'Validation failed',
      });
    }
  };
};
