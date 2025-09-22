import bcrypt from 'bcrypt'
import crypto from 'node:crypto'

const SALT_ROUNDS = 12

export const hashPassword = (plain: string) => bcrypt.hash(plain, SALT_ROUNDS)
export const verifyPassword = (plain: string, hash: string) => bcrypt.compare(plain, hash)

export const sha256 = (input: string) => crypto.createHash('sha256').update(input).digest('hex')
