import type { SiteContent } from '@kukuku/types'

import { apiClient } from './client'

export const fetchSiteContent = async () => {
  const response = await apiClient.get<{ site: SiteContent }>('/site')
  return response.data.site
}
