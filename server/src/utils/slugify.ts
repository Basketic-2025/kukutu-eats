import { nanoid } from 'nanoid'

export const slugify = (value: string): string => {
  const base = value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')

  return base ? `${base}` : nanoid(8)
}

export const ensureUniqueSlug = (slug: string, existing: Set<string>): string => {
  if (!existing.has(slug)) {
    return slug
  }
  let attempt = 1
  let candidate = `${slug}-${attempt}`
  while (existing.has(candidate)) {
    attempt += 1
    candidate = `${slug}-${attempt}`
  }
  return candidate
}
