import type { Context } from 'hono';
import { and, desc, eq, gte, lt } from 'drizzle-orm';
import { z } from 'zod';
import { db } from '../db.js';
import { categories, expenses, groupings, user } from '../schema.js';
import type { AppEnv } from '../types.js';
import { idParam } from './utils.js';
import { isUniqueViolation } from './dateUtils.js';
import { reportRange } from './reportPeriod.js';

const expenseInput = z.object({ categoryId: z.number().int().positive(), amount: z.number().int().positive().max(2147483647), expenseDate: z.iso.date().refine(value => !value.startsWith('0000-')), detail: z.string().max(100).optional().transform(value => value === undefined ? undefined : value.trim() || null), groupingId: z.number().int().positive().max(2147483647).nullable().optional() });
const expenseSelection = { id: expenses.id, amount: expenses.amount, categoryId: expenses.categoryId, category: categories.name, group: categories.group, detail: expenses.detail, groupingId: expenses.groupingId, groupingName: groupings.name, expenseDate: expenses.expenseDate, createdAt: expenses.createdAt, userId: expenses.userId, userName: user.name };

export const listMyExpenses = async (c: Context<AppEnv>) => c.json(await db.select(expenseSelection).from(expenses).innerJoin(categories, eq(expenses.categoryId, categories.id)).innerJoin(user, eq(expenses.userId, user.id)).leftJoin(groupings, eq(expenses.groupingId, groupings.id)).where(eq(expenses.userId, c.get('identity').id)).orderBy(desc(expenses.createdAt), desc(expenses.id)).limit(5));

export const listFamilyExpenses = async (c: Context<AppEnv>) => {
  // Derive the calendar month in Buenos Aires and compare date-only values.
  const parts = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Argentina/Buenos_Aires', year: 'numeric', month: '2-digit' }).formatToParts(new Date());
  const currentYear = Number(parts.find(p => p.type === 'year')!.value), currentMonth = Number(parts.find(p => p.type === 'month')!.value);
  const reportInput = z.object({ period: z.enum(['monthly', 'annual', 'interannual']).default('monthly'), year: z.string().regex(/^\d{4}$/).transform(Number).pipe(z.number().int().min(2).max(9998)).optional(), month: z.string().regex(/^(0?[1-9]|1[0-2])$/).transform(Number).optional() }).safeParse({ period: c.req.query('period'), year: c.req.query('year'), month: c.req.query('month') });
  if (!reportInput.success) return c.json({ error: 'Período, mes o año inválido' }, 400);
  const { period } = reportInput.data;
  const year = reportInput.data.year ?? currentYear, month = reportInput.data.month ?? currentMonth;
  const { start, end } = reportRange(period, year, month);
  const selectedUser = c.req.query('userId');
  const selectedGrouping = c.req.query('groupingId');
  const parsedGrouping = selectedGrouping === undefined ? undefined : z.coerce.number().int().positive().max(2147483647).safeParse(selectedGrouping);
  if (parsedGrouping && !parsedGrouping.success) return c.json({ error: 'Agrupación inválida' }, 400);
  const conditions = [];
  if (selectedUser) conditions.push(eq(expenses.userId, selectedUser));
  if (parsedGrouping?.success) conditions.push(eq(expenses.groupingId, parsedGrouping.data));
  const rows = await db.select(expenseSelection).from(expenses).innerJoin(categories, eq(expenses.categoryId, categories.id)).innerJoin(user, eq(expenses.userId, user.id)).leftJoin(groupings, eq(expenses.groupingId, groupings.id)).where(and(...conditions, gte(expenses.expenseDate, start), lt(expenses.expenseDate, end))).orderBy(desc(expenses.expenseDate), desc(expenses.id));
  const summarize = (items: { categoryId: number; category: string; amount: number }[]) => {
    const totals = new Map<number, { category: string; amount: number }>();
    for (const row of items) { const previous = totals.get(row.categoryId); totals.set(row.categoryId, { category: row.category, amount: (previous?.amount || 0) + row.amount }); }
    return { total: items.reduce((sum, row) => sum + row.amount, 0), categories: [...totals.values()].sort((a, b) => b.amount - a.amount) };
  };
  const historical = parsedGrouping?.success ? summarize(await db.select({ categoryId: expenses.categoryId, category: categories.name, amount: expenses.amount }).from(expenses).innerJoin(categories, eq(expenses.categoryId, categories.id)).where(and(...conditions))) : undefined;
  return c.json({ ...summarize(rows), expenses: rows, period, month, year, start, end, historical });
};

export const createExpense = async (c: Context<AppEnv>) => {
  const input = expenseInput.safeParse(await c.req.json().catch(() => null));
  if (!input.success) return c.json({ error: 'Ingresá una categoría, un importe y una fecha válidos; el detalle admite hasta 100 caracteres' }, 400);
  const [category] = await db.select().from(categories).where(and(eq(categories.id, input.data.categoryId), eq(categories.active, true)));
  if (!category) return c.json({ error: 'La categoría no está disponible' }, 400);
  if (input.data.groupingId) {
    const [grouping] = await db.select().from(groupings).where(and(eq(groupings.id, input.data.groupingId), eq(groupings.active, true)));
    if (!grouping) return c.json({ error: 'La agrupación no está disponible' }, 400);
  }
  const [result] = await db.insert(expenses).values({ ...input.data, userId: c.get('identity').id }).returning();
  return c.json(result, 201);
};

export const updateExpense = async (c: Context<AppEnv>) => {
  const input = expenseInput.safeParse(await c.req.json().catch(() => null));
  if (!input.success) return c.json({ error: 'Ingresá una categoría, un importe y una fecha válidos; el detalle admite hasta 100 caracteres' }, 400);
  const [category] = await db.select().from(categories).where(and(eq(categories.id, input.data.categoryId), eq(categories.active, true)));
  if (!category) return c.json({ error: 'La categoría no está disponible' }, 400);
  if (input.data.groupingId) {
    const [grouping] = await db.select().from(groupings).where(eq(groupings.id, input.data.groupingId));
    if (!grouping) return c.json({ error: 'La agrupación no está disponible' }, 400);
    if (!grouping.active) {
      const [current] = await db.select({ groupingId: expenses.groupingId }).from(expenses).where(and(eq(expenses.id, idParam(c.req.param('id')!)), eq(expenses.userId, c.get('identity').id)));
      if (!current || current.groupingId !== grouping.id) return c.json({ error: 'La agrupación no está disponible' }, 400);
    }
  }
  try {
    const [result] = await db.update(expenses).set(input.data).where(and(eq(expenses.id, idParam(c.req.param('id')!)), eq(expenses.userId, c.get('identity').id))).returning();
    return result ? c.json(result) : c.json({ error: 'Gasto no encontrado' }, 404);
  } catch (error) {
    if (isUniqueViolation(error)) return c.json({ error: 'Ya hay un pago de este gasto fijo en el mes seleccionado' }, 409);
    throw error;
  }
};

export const deleteExpense = async (c: Context<AppEnv>) => {
  const [result] = await db.delete(expenses).where(and(eq(expenses.id, idParam(c.req.param('id')!)), eq(expenses.userId, c.get('identity').id))).returning();
  return result ? c.json({ ok: true }) : c.json({ error: 'Gasto no encontrado' }, 404);
};
