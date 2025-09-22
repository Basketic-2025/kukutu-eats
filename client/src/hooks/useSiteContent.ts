import { useQuery } from '@tanstack/react-query'

import { fetchSiteContent } from '../api/site'

export const useSiteContent = () =>
  useQuery({
    queryKey: ['site-content'],
    queryFn: fetchSiteContent,
    staleTime: 1000 * 60 * 60
  })
