import { siteContentSchema, type SiteContent } from '@kukuku/types'

import { clone } from '../../utils/clone'
import { createObjectStore } from '../jsonStore'

const siteStore = createObjectStore<SiteContent>({
  fileName: 'site.json',
  schema: siteContentSchema,
  defaultValue: {
    id: 'site',
    heroHeadline: 'Your cravings, delivered.',
    heroSubheadline: "Nairobi's boldest delivery bowls."
  }
})

export const getSiteContent = async (): Promise<SiteContent> => {
  const content = await siteStore.get()
  return clone(content)
}

export const updateSiteContent = async (updates: Partial<SiteContent>): Promise<SiteContent> => {
  const updated = await siteStore.update((current) => ({
    ...current,
    ...updates
  }))
  return clone(updated)
}
