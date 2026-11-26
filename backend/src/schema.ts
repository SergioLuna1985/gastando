import { pgTable, text, timestamp, date, boolean, integer, index, uniqueIndex } from 'drizzle-orm/pg-core';
import { sql } from 'drizzle-orm';

export const user = pgTable('user', { 
    id: text('id').primaryKey(), 
    name: text('name').notNull(), 
    email: text('email').notNull().unique(), 
    emailVerified: boolean('email_verified').notNull().default(false), 
    image: text('image'), 
    createdAt: timestamp('created_at').notNull().defaultNow(), 
    updatedAt: timestamp('updated_at').notNull().defaultNow(), 
    role: text('role').default('user'), 
    banned: boolean('banned').default(false), 
    banReason: text('ban_reason'), 
    banExpires: timestamp('ban_expires') });

export const session = pgTable('session', { 
    id: text('id').primaryKey(), 
    expiresAt: timestamp('expires_at').notNull(), 
    token: text('token').notNull().unique(), 
    createdAt: timestamp('created_at').notNull().defaultNow(), 
    updatedAt: timestamp('updated_at').notNull().defaultNow(), 
    ipAddress: text('ip_address'), 
    userAgent: text('user_agent'), 
    userId: text('user_id').notNull().references(() => user.id, { onDelete: 'cascade' }), 
    impersonatedBy: text('impersonated_by') });
    
export const account = pgTable('account', { 
    id: text('id').primaryKey(), 
    accountId: text('account_id').notNull(), 
    providerId: text('provider_id').notNull(), 
    userId: text('user_id').notNull().references(() => user.id, { onDelete: 'cascade' }), 
    accessToken: text('access_token'), 
    refreshToken: text('refresh_token'), 
    idToken: text('id_token'), 
    accessTokenExpiresAt: timestamp('access_token_expires_at'), 
    refreshTokenExpiresAt: timestamp('refresh_token_expires_at'), 
    scope: text('scope'), 
    password: text('password'), 
    createdAt: timestamp('created_at').notNull().defaultNow(), 
    updatedAt: timestamp('updated_at').notNull().defaultNow() });

export const verification = pgTable('verification', { 
    id: text('id').primaryKey(), 
    identifier: text('identifier').notNull(), 
    value: text('value').notNull(), 
    expiresAt: timestamp('expires_at').notNull(), 
    createdAt: timestamp('created_at').defaultNow(), 
    updatedAt: timestamp('updated_at').defaultNow() });
export const categories = pgTable('categories', { 
    id: integer('id').primaryKey().generatedAlwaysAsIdentity(), 
    name: text('name').notNull(), 
    group: text('group_name').notNull(), 
    active: boolean('active').notNull().default(true) });
export const groupings = pgTable('groupings', {
    id: integer('id').primaryKey().generatedAlwaysAsIdentity(),
    name: text('name').notNull(),
    active: boolean('active').notNull().default(true) });
export const fixedExpenses = pgTable('fixed_expenses', {
    id: integer('id').primaryKey().generatedAlwaysAsIdentity(),
    detail: text('detail').notNull(),
    categoryId: integer('category_id').notNull().references(() => categories.id),
    dueDate: date('due_date'),
    active: boolean('active').notNull().default(true) });
export const fixedExpenseDueDates = pgTable('fixed_expense_due_dates', {
    id: integer('id').primaryKey().generatedAlwaysAsIdentity(),
    fixedExpenseId: integer('fixed_expense_id').notNull().references(() => fixedExpenses.id),
    month: date('month').notNull(),
    dueDate: date('due_date').notNull() },
    table => [uniqueIndex('fixed_expense_due_dates_item_month_idx').on(table.fixedExpenseId, table.month)]);
// Amounts are stored as integer centavos, never floating-point pesos.

export const expenses = pgTable('expenses', { 
    id: integer('id').primaryKey().generatedAlwaysAsIdentity(), 
    userId: text('user_id').notNull().references(() => user.id), 
    categoryId: integer('category_id').notNull().references(() => categories.id), 
    amount: integer('amount').notNull(), 
    detail: text('detail'),
    groupingId: integer('grouping_id').references(() => groupings.id),
    fixedExpenseId: integer('fixed_expense_id').references(() => fixedExpenses.id),
    expenseDate: date('expense_date').notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow() }, 
    table => [index('expenses_created_at_idx').on(table.createdAt), index('expenses_user_id_idx').on(table.userId), index('expenses_expense_date_idx').on(table.expenseDate), uniqueIndex('expenses_fixed_item_month_idx').on(table.fixedExpenseId, sql`date_trunc('month', ${table.expenseDate}::timestamp)`).where(sql`${table.fixedExpenseId} is not null`)]);
