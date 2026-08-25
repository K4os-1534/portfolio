import type { CollectionConfig } from 'payload'

export const Certificates: CollectionConfig = {
  slug: 'certificates',
  admin: {
    useAsTitle: 'name',
    defaultColumns: ['name', 'issuer', 'tab', 'dateEarned', 'isGold'],
    group: 'Content',
  },
  hooks: {
    afterDelete: [
      async ({ req, doc }) => {
        await req.payload.delete({
          collection: 'timeline-entries',
          where: {
            or: [
              ...(doc.verifyUrl ? [{ link: { equals: doc.verifyUrl } }] : []),
            ],
          },
        })
        const { revalidateCache } = require('./hooks')
        revalidateCache()
      },
    ],
    afterChange: [
      async ({ req, doc, previousDoc, operation }) => {
        // AUTO-CREATE TIMELINE ENTRY WHEN A CERTIFICATE IS CREATED
        if (operation === 'create') {
          const existing = await req.payload.find({
            collection: 'timeline-entries',
            where: { title: { equals: doc.name } },
            limit: 1,
          })

          if (existing.totalDocs === 0) {
            await req.payload.create({
              collection: 'timeline-entries',
              data: {
                date: doc.dateEarned,
                category: 'cert',
                certTab: doc.tab, // 'professional' | 'course' | 'ctf'
                title: doc.name,
                description: doc.issuer,
                link: doc.verifyUrl || '',
                linkLabel: doc.verifyUrl ? 'Verify Certificate' : '',
              },
            })
          }
        }

        // EXISTING LOGIC: sync name/verifyUrl changes (keep this)
        if (operation === 'update' && previousDoc) {
          if (
            doc.name !== previousDoc.name ||
            doc.verifyUrl !== previousDoc.verifyUrl
          ) {
            const entries = await req.payload.find({
              collection: 'timeline-entries',
              where: {
                or: [
                  { title: { equals: previousDoc.name } },
                  ...(previousDoc.verifyUrl
                    ? [{ link: { equals: previousDoc.verifyUrl } }]
                    : []),
                ],
              },
            })
            for (const entry of entries.docs) {
              await req.payload.update({
                collection: 'timeline-entries',
                id: entry.id,
                data: {
                  title: doc.name,
                  certTab: doc.tab, // keep in sync if tab changes
                  ...(doc.verifyUrl ? { link: doc.verifyUrl } : {}),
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
      name: 'name',
      type: 'text',
      required: true,
    },
    {
      name: 'issuer',
      type: 'text',
      required: true,
    },
    {
      name: 'tab',
      type: 'select',
      required: true,
      options: [
        { label: 'Professional', value: 'professional' },
        { label: 'Course', value: 'course' },
        { label: 'CTF Award', value: 'ctf' },
      ],
    },
    {
      name: 'dateEarned',
      type: 'date',
      required: true,
    },
    {
      name: 'verifyUrl',
      type: 'text',
      admin: {
        description: 'Credly, Accredible, or issuer verify link.',
      },
    },
    {
      name: 'isGold',
      type: 'checkbox',
      defaultValue: false,
      admin: {
        description: 'Enables gold border treatment on the public card.',
      },
    },
    {
      name: 'whatILearned',
      type: 'textarea',
      maxLength: 300,
      admin: {
        description: 'Shown on the back of the card flip. Max 300 characters.',
      },
    },
    {
      name: 'image',
      type: 'upload',
      relationTo: 'media',
      admin: {
        description: 'Certificate image or badge. Shown on the front of the card.',
      },
    },
    // CTF-specific fields
    {
      name: 'placement',
      type: 'text',
      admin: {
        condition: (data) => data.tab === 'ctf',
        description: 'e.g. "1st Place", "Top 10%"',
      },
    },
    {
      name: 'teamName',
      type: 'text',
      admin: {
        condition: (data) => data.tab === 'ctf',
      },
    },
    {
      name: 'ctfCategories',
      type: 'select',
      hasMany: true,
      admin: {
        condition: (data) => data.tab === 'ctf',
      },
      options: [
        { label: 'Web', value: 'web' },
        { label: 'Pwn', value: 'pwn' },
        { label: 'Forensics', value: 'forensics' },
        { label: 'Crypto', value: 'crypto' },
        { label: 'Misc', value: 'misc' },
        { label: 'OSINT', value: 'osint' },
      ],
    },
    {
      name: 'ctftimeUrl',
      type: 'text',
      admin: {
        condition: (data) => data.tab === 'ctf',
      },
    },
  ],
}
