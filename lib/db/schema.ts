import { pgTable, primaryKey, text, timestamp } from 'drizzle-orm/pg-core'

export const designLikes = pgTable(
  'design_likes',
  {
    designSlug: text('design_slug').notNull(),
    userId: text('user_id').notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [primaryKey({ name: 'design_likes_pkey', columns: [table.designSlug, table.userId] })],
)
