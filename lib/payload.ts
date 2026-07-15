import configPromise from '../payload.config'
import { getPayload } from 'payload'

import type { Payload } from 'payload'

let payloadInstance: Payload | null = null

export const getPayloadClient = async (): Promise<Payload> => {
  if (payloadInstance) return payloadInstance
  payloadInstance = await getPayload({ config: configPromise })
  return payloadInstance
}
