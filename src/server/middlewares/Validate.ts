import type { Request, RequestHandler } from 'express';
import * as Yup from 'yup';

import type { IUser } from '../../common';
import { logger } from '../logger';

type InferSchema<T> = T extends Yup.AnyObjectSchema
  ? Yup.InferType<T>
  : Record<string, never>;

export const validate = <
  B extends Yup.AnyObjectSchema | undefined,
  P extends Yup.AnyObjectSchema | undefined,
  Q extends Yup.AnyObjectSchema | undefined,
>(schemas: {
  body?: B | ((user: IUser) => B);
  params?: P;
  query?: Q | ((user: IUser) => Q);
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
        const schema =
          typeof schemas.query === 'function'
            ? schemas.query((req as { user: IUser }).user)
            : schemas.query;

        if (schema) {
          await schema.validate(req.query, {
            abortEarly: false,
            stripUnknown: true,
          });
        }
      }

      // ✅ Validate body if schema provided
      if (schemas.body) {
        const schema =
          typeof schemas.body === 'function'
            ? schemas.body((req as { user: IUser }).user)
            : schemas.body;

        if (schema) {
          const validatedBody: InferSchema<NonNullable<B>> =
            await schema.validate(req.body, {
              abortEarly: false,
              stripUnknown: true,
            });
          req.body = validatedBody;
        }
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
