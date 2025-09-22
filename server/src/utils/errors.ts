export class AppError extends Error {
  status: number
  code: string
  details?: unknown

  constructor(options: { message: string; status?: number; code?: string; details?: unknown }) {
    super(options.message)
    this.status = options.status ?? 500
    this.code = options.code ?? 'INTERNAL_ERROR'
    this.details = options.details
    Error.captureStackTrace?.(this, AppError)
  }
}

export const isAppError = (error: unknown): error is AppError => error instanceof AppError

export const assertCondition = (condition: unknown, message: string, status = 400, code = 'BAD_REQUEST') => {
  if (!condition) {
    throw new AppError({ message, status, code })
  }
}
