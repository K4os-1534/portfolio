import type { GlobalConfig } from 'payload'

export const SiteSettings: GlobalConfig = {
  slug: 'site-settings',
  admin: {
    group: 'System',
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
  ],
}
