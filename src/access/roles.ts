import type { Access, FieldAccess, PayloadRequest } from 'payload'

export const isAdmin = (user: PayloadRequest['user']): boolean => user?.role === 'admin'

export const adminOnly: Access = ({ req }) => isAdmin(req.user)

export const adminOnlyField: FieldAccess = ({ req }) => isAdmin(req.user)

/** Admin or staff. Users is the only auth collection, so any logged-in user is one of the two. */
export const loggedIn: Access = ({ req }) => Boolean(req.user)

export const adminOrSelf: Access = ({ req }) => {
  if (isAdmin(req.user)) return true
  if (req.user) return { id: { equals: req.user.id } }
  return false
}
