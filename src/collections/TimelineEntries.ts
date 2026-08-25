import type { CollectionConfig } from 'payload'

export const TimelineEntries: CollectionConfig = {
  slug: 'timeline-entries',
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'category', 'date'],
    group: 'Content',
  },
  hooks: {
    afterChange: [
      () => {
        const { revalidateCache } = require('./hooks')
        revalidateCache()
      }
    ],
    afterDelete: [
      () => {
        const { revalidateCache } = require('./hooks')
        revalidateCache()
      }
    ]
  },
  fields: [
    {
      name: 'date',
      type: 'date',
      required: true,
    },
    {
      name: 'category',
      type: 'select',
      required: true,
      options: [
        { label: 'Certification', value: 'cert' },
        { label: 'Blog Post', value: 'blog' },
        { label: 'CTF', value: 'ctf' },
        { label: 'Internship', value: 'internship' },
        { label: 'Milestone', value: 'milestone' },
      ],
    },
    {
      name: 'title',
      type: 'text',
      required: true,
    },
    {
      name: 'description',
      type: 'textarea',
    },
    {
      name: 'link',
      type: 'text',
    },
    {
      name: 'linkLabel',
      type: 'text',
      admin: {
        description: 'Anchor text for the link. e.g. "View Certificate"',
      },
    },
    {
      name: 'certTab',
      type: 'select',
      admin: {
        description: 'Which tab is this cert in? Required when category is "cert".',
        condition: (data) => data.category === 'cert',
      },
      options: [
        { label: 'Professional Cert', value: 'professional' },
        { label: 'Course Completion', value: 'course' },
        { label: 'CTF Award', value: 'ctf' },
      ],
    },
  ],
}
