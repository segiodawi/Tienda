import { integer, pgTable, primaryKey, text, timestamp } from 'drizzle-orm/pg-core'

export const designLikes = pgTable(
  'design_likes',
  {
    designSlug: text('design_slug').notNull(),
    userId: text('user_id').notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [primaryKey({ name: 'design_likes_pkey', columns: [table.designSlug, table.userId] })],
)

export const cartItems = pgTable(
  'cart_items',
  {
    userId: text('user_id').notNull(),
    productSlug: text('product_slug').notNull(),
    size: text('size').notNull(),
    quantity: integer('quantity').notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [primaryKey({ name: 'cart_items_pkey', columns: [table.userId, table.productSlug, table.size] })],
)
