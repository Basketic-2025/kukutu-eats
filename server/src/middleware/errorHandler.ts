import type { NextFunction, Request, Response } from 'express'
import { ZodError } from 'zod'

import { AppError, isAppError } from '../utils/errors'

export const notFoundHandler = (_req: Request, res: Response) => {
  res.status(404).json({ message: 'Not Found' })
}

export const errorHandler = (error: unknown, _req: Request, res: Response, _next: NextFunction) => {
  if (error instanceof ZodError) {
    return res.status(400).json({
      message: 'Validation failed',
      issues: error.errors
    })
  }

  if (isAppError(error)) {
    return res.status(error.status).json({
      message: error.message,
      code: error.code,
      details: error.details
    })
  }

  console.error('Unexpected error', error)
  return res.status(500).json({
    message: 'Something went wrong'
  })
}
