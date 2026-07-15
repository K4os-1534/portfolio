import type { CollectionConfig } from 'payload'

export const Posts: CollectionConfig = {
  slug: 'posts',
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'type', 'status', 'publishedAt'],
    group: 'Content',
  },
  hooks: {
    afterDelete: [
      async ({ req, doc }) => {
        // When a post is deleted, remove linked timeline entries
        await req.payload.delete({
          collection: 'timeline-entries',
          where: {
            or: [
              { link: { equals: doc.externalUrl } },
              { title: { equals: doc.title } },
            ],
          },
        })
        const { revalidateCache } = require('./hooks')
        revalidateCache()
      },
    ],
    afterChange: [
      async ({ req, doc, previousDoc, operation }) => {
        // AUTO-CREATE TIMELINE ENTRY ON FIRST PUBLISH
        if (
          operation === 'update' &&
          doc.status === 'published' &&
          previousDoc?.status === 'draft'
        ) {
          // Check if a timeline entry already exists for this post to avoid duplicates
          const existing = await req.payload.find({
            collection: 'timeline-entries',
            where: {
              or: [
                { link: { equals: doc.externalUrl } },
                { title: { equals: doc.title } },
              ],
            },
            limit: 1,
          })

          if (existing.totalDocs === 0) {
            await req.payload.create({
              collection: 'timeline-entries',
              data: {
                date: doc.publishedAt || new Date().toISOString(),
                category: doc.type === 'blog' ? 'blog' : 'blog', // both map to 'blog' category
                title: doc.title,
                description: doc.excerpt || '',
                link: doc.externalUrl,
                linkLabel: doc.type === 'blog' ? 'Read Post' : 'Read Writeup',
              },
            })
          }
        }

        // Also handle CREATE operation where status is already 'published'
        if (operation === 'create' && doc.status === 'published') {
          const existing = await req.payload.find({
            collection: 'timeline-entries',
            where: { link: { equals: doc.externalUrl } },
            limit: 1,
          })

          if (existing.totalDocs === 0) {
            await req.payload.create({
              collection: 'timeline-entries',
              data: {
                date: doc.publishedAt || new Date().toISOString(),
                category: 'blog',
                title: doc.title,
                description: doc.excerpt || '',
                link: doc.externalUrl,
                linkLabel: doc.type === 'blog' ? 'Read Post' : 'Read Writeup',
              },
            })
          }
        }

        // EXISTING LOGIC: sync title/URL changes to timeline (keep this)
        if (operation === 'update' && previousDoc) {
          if (
            doc.title !== previousDoc.title ||
            doc.externalUrl !== previousDoc.externalUrl
          ) {
            const entries = await req.payload.find({
              collection: 'timeline-entries',
              where: {
                or: [
                  { link: { equals: previousDoc.externalUrl } },
                  { title: { equals: previousDoc.title } },
                ],
              },
            })
            for (const entry of entries.docs) {
              await req.payload.update({
                collection: 'timeline-entries',
                id: entry.id,
                data: {
                  title: doc.title,
                  link: doc.externalUrl,
                },
              })
            }
          }
        }
        const { revalidateCache } = require('./hooks')
        revalidateCache()
      },
    ],
  },
  fields: [
    {
      name: 'title',
      type: 'text',
      required: true,
    },
    {
      name: 'slug',
      type: 'text',
      required: true,
      unique: true,
      admin: {
        description: 'Auto-generated from title. Must be unique.',
      },
      hooks: {
        beforeValidate: [
          ({ value, data }) => {
            if (!value && data?.title) {
              return data.title
                .toLowerCase()
                .replace(/[^a-z0-9]+/g, '-')
                .replace(/(^-|-$)/g, '')
            }
            return value
          },
        ],
      },
    },
    {
      name: 'type',
      type: 'select',
      required: true,
      defaultValue: 'blog',
      options: [
        { label: 'Blog Post', value: 'blog' },
        { label: 'Writeup', value: 'writeup' },
      ],
    },
    {
      name: 'externalUrl',
      type: 'text',
      required: true,
      admin: {
        description: 'Full URL to the Medium post or external writeup.',
      },
      validate: (value: string | null | undefined) => {
        if (!value) return 'Medium URL is required.'
        try {
          new URL(value)
          return true
        } catch {
          return 'Must be a valid URL starting with https://'
        }
      },
    },
    {
      name: 'excerpt',
      type: 'textarea',
      maxLength: 200,
      admin: {
        description: 'Short description shown on card previews. Max 200 characters.',
      },
    },
    {
      name: 'status',
      type: 'select',
      required: true,
      defaultValue: 'draft',
      options: [
        { label: 'Draft', value: 'draft' },
        { label: 'Published', value: 'published' },
      ],
    },
    {
      name: 'publishedAt',
      type: 'date',
      admin: {
        condition: (data) => data.status === 'published',
        description: 'Date shown publicly. Defaults to today when published.',
      },
    },
    {
      name: 'tags',
      type: 'array',
      fields: [
        {
          name: 'tag',
          type: 'text',
        },
      ],
    },
    // Writeup-specific fields
    {
      name: 'event',
      type: 'text',
      admin: {
        condition: (data) => data.type === 'writeup',
        description: 'e.g. "Hack The Box", "PicoCTF 2026"',
      },
    },
    {
      name: 'categories',
      type: 'select',
      hasMany: true,
      admin: {
        condition: (data) => data.type === 'writeup',
      },
      options: [
        { label: 'Web', value: 'web' },
        { label: 'Pwn', value: 'pwn' },
        { label: 'Reverse Engineering', value: 'rev' },
        { label: 'Forensics', value: 'forensics' },
        { label: 'Crypto', value: 'crypto' },
        { label: 'OSINT', value: 'osint' },
        { label: 'Misc', value: 'misc' },
        { label: 'Privilege Escalation', value: 'privesc' },
        { label: 'Active Directory', value: 'ad' },
      ],
    },
    {
      name: 'difficulty',
      type: 'select',
      admin: {
        condition: (data) => data.type === 'writeup',
      },
      options: [
        { label: 'Easy', value: 'easy' },
        { label: 'Medium', value: 'medium' },
        { label: 'Hard', value: 'hard' },
        { label: 'Insane', value: 'insane' },
      ],
    },
    {
      name: 'solved',
      type: 'checkbox',
      defaultValue: true,
      admin: {
        condition: (data) => data.type === 'writeup',
      },
    },
  ],
}
