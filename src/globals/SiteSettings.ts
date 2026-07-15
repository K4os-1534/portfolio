import type { GlobalConfig } from 'payload'

export const SiteSettings: GlobalConfig = {
  slug: 'site-settings',
  admin: {
    group: 'System',
  },
  hooks: {
    afterChange: [
      () => {
        const { revalidateCache } = require('../collections/hooks')
        revalidateCache()
      }
    ],
  },
  fields: [
    {
      name: 'openToWork',
      type: 'checkbox',
      defaultValue: true,
      admin: {
        description: 'Controls the pulsing status dot in the navbar.',
      },
    },
    {
      name: 'currentlyStudying',
      type: 'text',
      admin: {
        description: 'e.g. "CPTS Labs — Module 14/28". Shown on homepage widget.',
      },
    },
    {
      name: 'footerTagline',
      type: 'text',
    },
    {
      name: 'htbRank',
      type: 'text',
      admin: {
        description: 'Manually set your HTB Rank for the homepage stats.',
      }
    },
    {
      name: 'htbAcademyRank',
      type: 'text',
      admin: {
        description: 'Manually set your HTB Academy Rank for the homepage stats.',
      }
    },
    {
      name: 'thmRank',
      type: 'text',
      admin: {
        description: 'Manually set your THM Rank for the homepage stats.',
      }
    },
  ],
}
