import { unstable_cache } from 'next/cache'
import { getPayloadClient } from '@/lib/payload'

export const getCachedPosts = unstable_cache(
  async (type: 'blog' | 'writeup') => {
    const payload = await getPayloadClient()
    return payload.find({
      collection: 'posts',
      where: {
        and: [
          { type: { equals: type } },
          { status: { equals: 'published' } },
        ],
      },
      sort: '-publishedAt',
    })
  },
  ['posts'],
  { revalidate: 60 } // revalidate every 60 seconds
)

export const getCachedRecentPosts = unstable_cache(
  async () => {
    const payload = await getPayloadClient()
    return payload.find({
      collection: 'posts',
      where: { status: { equals: 'published' } },
      sort: '-publishedAt',
      limit: 3,
    })
  },
  ['recent-posts'],
  { revalidate: 60 }
)

export const getCachedCertificates = unstable_cache(
  async () => {
    const payload = await getPayloadClient()
    return payload.find({
      collection: 'certificates',
      depth: 1,
      sort: '-dateEarned',
      limit: 100,
    })
  },
  ['certificates'],
  { revalidate: 60 }
)

export const getCachedTimeline = unstable_cache(
  async () => {
    const payload = await getPayloadClient()
    return payload.find({
      collection: 'timeline-entries',
      sort: '-date',
      limit: 200,
    })
  },
  ['timeline-entries'],
  { revalidate: 60 }
)

export const getCachedSiteSettings = unstable_cache(
  async () => {
    const payload = await getPayloadClient()
    return payload.findGlobal({ slug: 'site-settings' })
  },
  ['site-settings'],
  { revalidate: 60 }
)

export const getCachedCounts = unstable_cache(
  async () => {
    const payload = await getPayloadClient()
    const [blogCount, writeupCount, ctfCount] = await Promise.all([
      payload.count({
        collection: 'posts',
        where: { and: [{ type: { equals: 'blog' } }, { status: { equals: 'published' } }] },
      }),
      payload.count({
        collection: 'posts',
        where: { and: [{ type: { equals: 'writeup' } }, { status: { equals: 'published' } }] },
      }),
      payload.count({
        collection: 'certificates',
        where: { tab: { equals: 'ctf' } },
      }),
    ])
    return {
      blogCount: blogCount.totalDocs,
      writeupCount: writeupCount.totalDocs,
      ctfCount: ctfCount.totalDocs,
    }
  },
  ['counts'],
  { revalidate: 60 }
)
