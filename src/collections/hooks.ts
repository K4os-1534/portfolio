import { revalidateTag } from 'next/cache'

export const revalidateCache = () => {
  // @ts-ignore
  revalidateTag('posts')
  // @ts-ignore
  revalidateTag('recent-posts')
  // @ts-ignore
  revalidateTag('certificates')
  // @ts-ignore
  revalidateTag('timeline-entries')
  // @ts-ignore
  revalidateTag('site-settings')
  // @ts-ignore
  revalidateTag('counts')
}
