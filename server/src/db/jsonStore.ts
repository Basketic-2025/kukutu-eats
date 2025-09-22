import { promises as fs } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { z } from 'zod'

import { withLock } from '../utils/asyncLock'
import env from '../config/env'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const resolvePath = (filePath: string) =>
  path.isAbsolute(filePath) ? filePath : path.resolve(__dirname, '..', '..', filePath)

const stripBom = (value: string) => value.replace(/^\uFEFF/, '')

const clone = <T>(value: T): T => {
  const copier = (globalThis as unknown as { structuredClone?: (input: T) => T }).structuredClone
  if (typeof copier === 'function') {
    return copier(value)
  }
  return JSON.parse(JSON.stringify(value))
}

export class JsonStore<T> {
  private filePath: string
  private schema: z.ZodType<T, z.ZodTypeDef, any>
  private defaultValue: T

  constructor(options: { filePath: string; schema: z.ZodType<T, z.ZodTypeDef, any>; defaultValue: T }) {
    this.filePath = resolvePath(options.filePath)
    this.schema = options.schema
    this.defaultValue = options.defaultValue
  }

  private async ensureDir() {
    await fs.mkdir(path.dirname(this.filePath), { recursive: true })
  }

  private async readFromDisk(): Promise<T> {
    try {
      const raw = await fs.readFile(this.filePath, 'utf8')
      const sanitized = stripBom(raw)
      const parsed = JSON.parse(sanitized)
      return this.schema.parse(parsed)
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === 'ENOENT') {
        await this.writeInternal(this.defaultValue)
        return clone(this.defaultValue)
      }
      throw error
    }
  }

  private async writeInternal(data: T) {
    await this.ensureDir()
    const validated = this.schema.parse(data)
    const payload = JSON.stringify(validated, null, 2)
    const tempPath = `${this.filePath}.${process.pid}.${Date.now()}.tmp`
    await fs.writeFile(tempPath, payload, 'utf8')
    await fs.rename(tempPath, this.filePath)
  }

  async get(): Promise<T> {
    return this.readFromDisk()
  }

  async set(data: T): Promise<T> {
    return withLock(this.filePath, async () => {
      await this.writeInternal(data)
      return this.schema.parse(data)
    })
  }

  async update(mutator: (data: T) => T | Promise<T>): Promise<T> {
    return withLock(this.filePath, async () => {
      const current = await this.readFromDisk()
      const draft = clone(current)
      const updated = await mutator(draft)
      await this.writeInternal(updated)
      return this.schema.parse(updated)
    })
  }
}

export const createArrayStore = <T>(options: {
  fileName: string
  schema: z.ZodType<T, z.ZodTypeDef, any>
}): JsonStore<T[]> => {
  const filePath = path.join(env.dataDir, options.fileName)
  return new JsonStore<T[]>({
    filePath,
    schema: z.array(options.schema),
    defaultValue: []
  })
}

export const createObjectStore = <T>(options: {
  fileName: string
  schema: z.ZodType<T, z.ZodTypeDef, any>
  defaultValue: T
}): JsonStore<T> => {
  const filePath = path.join(env.dataDir, options.fileName)
  return new JsonStore<T>({
    filePath,
    schema: options.schema,
    defaultValue: options.defaultValue
  })
}