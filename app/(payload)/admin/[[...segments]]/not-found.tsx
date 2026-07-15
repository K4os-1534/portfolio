import { NotFoundPage } from '@payloadcms/next/views'
import { importMap } from '../importMap'

import configPromise from '../../../../payload.config'

type Args = {
  params: Promise<{ segments: string[] }>
  searchParams: Promise<{ [key: string]: string | string[] }>
}

export default function NotFound({ params, searchParams }: Args) {
  return NotFoundPage({ config: configPromise, params, searchParams, importMap })
}
