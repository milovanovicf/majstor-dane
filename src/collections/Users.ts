import { APIError, type CollectionConfig, type PayloadRequest } from 'payload'

import { adminOnly, adminOnlyField, adminOrSelf } from '@/access/roles'

export const Users: CollectionConfig = {
  slug: 'users',
  labels: { singular: 'Korisnik', plural: 'Korisnici' },
  auth: true,
  admin: {
    group: 'Administracija',
    useAsTitle: 'email',
    defaultColumns: ['email', 'name', 'role'],
    hidden: ({ user }) => user?.role !== 'admin',
  },
  access: {
    read: adminOrSelf,
    update: adminOrSelf,
    create: adminOnly,
    delete: adminOnly,
  },
  fields: [
    { name: 'name', type: 'text', label: 'Ime' },
    {
      name: 'role',
      type: 'select',
      label: 'Uloga',
      required: true,
      defaultValue: 'staff',
      saveToJWT: true,
      options: [
        { label: 'Administrator', value: 'admin' },
        { label: 'Zaposleni', value: 'staff' },
      ],
      access: { create: adminOnlyField, update: adminOnlyField },
      admin: {
        description:
          'Zaposleni uređuju modele, kategorije i slike i odgovaraju na upite. Administrator još upravlja korisnicima i podešavanjima sajta.',
      },
    },
  ],
  hooks: {
    beforeChange: [
      async ({ data, operation, originalDoc, req }) => {
        // First-user signup bypasses access control, so the role is decided here instead.
        if (operation === 'create') {
          const { totalDocs } = await req.payload.count({ collection: 'users', req })
          return totalDocs === 0 ? { ...data, role: 'admin' } : data
        }
        if (originalDoc?.role === 'admin' && data.role === 'staff') {
          await assertAnotherAdminExists(req, originalDoc.id)
        }
        return data
      },
    ],
    beforeDelete: [
      async ({ id, req }) => {
        const user = await req.payload.findByID({ collection: 'users', id, req, depth: 0 })
        if (user.role === 'admin') await assertAnotherAdminExists(req, id)
      },
    ],
  },
}

async function assertAnotherAdminExists(req: PayloadRequest, excludeId: number | string) {
  const { totalDocs } = await req.payload.count({
    collection: 'users',
    where: { role: { equals: 'admin' }, id: { not_equals: excludeId } },
    req,
  })
  if (totalDocs === 0) {
    throw new APIError('Mora postojati bar jedan administrator.', 400, undefined, true)
  }
}
