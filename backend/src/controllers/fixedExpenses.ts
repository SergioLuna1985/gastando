import type { Context } from 'hono';
import { and, desc, eq, isNotNull } from 'drizzle-orm';
import { z } from 'zod';
import { db } from '../db.js';
import { categories, expenses, fixedExpenseDueDates, fixedExpenses } from '../schema.js';
import type { AppEnv } from '../types.js';
import { idParam } from './utils.js';
import { isUniqueViolation, todayInBuenosAires } from './dateUtils.js';

const calendarDate = z.iso.date().refine(value => !value.startsWith('0000-'));
const fixedInput = z.object({ detail: z.string().trim().min(1).max(100), categoryId: z.number().int().positive(), dueDate: calendarDate.nullable() });
const monthInput = z.string().regex(/^\d{4}-\d{2}$/);
const amountInput = z.object({ amount: z.number().int().positive().max(2147483647), month: monthInput });
const dueInput = z.object({ dueDate: calendarDate.nullable(), month: monthInput });

function defaultDueDate(base: string | null, month: string) {
  if (!base) return null;
  const [year, number] = month.split('-').map(Number);
  const days = new Date(Date.UTC(year, number, 0)).getUTCDate();
  return `${month}-${String(Math.min(Number(base.slice(8, 10)), days)).padStart(2, '0')}`;
}

export const listFixedExpenses = async (c: Context<AppEnv>) => {
  const month = todayInBuenosAires().slice(0, 7);
  const items = await db.select().from(fixedExpenses).where(eq(fixedExpenses.active, true)).orderBy(fixedExpenses.detail);
  const payments = await db.select({ fixedExpenseId: expenses.fixedExpenseId, amount: expenses.amount, expenseDate: expenses.expenseDate }).from(expenses).where(isNotNull(expenses.fixedExpenseId)).orderBy(desc(expenses.createdAt), desc(expenses.id));
  const overrides = await db.select().from(fixedExpenseDueDates).where(eq(fixedExpenseDueDates.month, `${month}-01`));
  return c.json({ month, items: items.map(item => ({ id: item.id, detail: item.detail, dueDate: overrides.find(o => o.fixedExpenseId === item.id)?.dueDate ?? defaultDueDate(item.dueDate, month), lastAmount: payments.find(p => p.fixedExpenseId === item.id)?.amount ?? null, paid: payments.some(p => p.fixedExpenseId === item.id && p.expenseDate.slice(0, 7) === month) })) });
};

export const listAdminFixedExpenses = async (c: Context<AppEnv>) => c.json(await db.select().from(fixedExpenses).orderBy(fixedExpenses.detail));

export const createFixedExpense = async (c: Context<AppEnv>) => {
  const input = fixedInput.safeParse(await c.req.json().catch(() => null));
  if (!input.success) return c.json({ error: 'Ingresá un detalle, categoría y vencimiento válidos' }, 400);
  const [category] = await db.select().from(categories).where(and(eq(categories.id, input.data.categoryId), eq(categories.active, true)));
  if (!category) return c.json({ error: 'La categoría no está disponible' }, 400);
  const [item] = await db.insert(fixedExpenses).values(input.data).returning();
  return c.json(item, 201);
};

export const updateFixedExpense = async (c: Context<AppEnv>) => {
  const input = fixedInput.safeParse(await c.req.json().catch(() => null));
  if (!input.success) return c.json({ error: 'Ingresá un detalle, categoría y vencimiento válidos' }, 400);
  const [category] = await db.select().from(categories).where(and(eq(categories.id, input.data.categoryId), eq(categories.active, true)));
  if (!category) return c.json({ error: 'La categoría no está disponible' }, 400);
  const [item] = await db.update(fixedExpenses).set(input.data).where(and(eq(fixedExpenses.id, idParam(c.req.param('id')!)), eq(fixedExpenses.active, true))).returning();
  return item ? c.json(item) : c.json({ error: 'Gasto fijo no encontrado o inactivo' }, 404);
};

export const deactivateFixedExpense = async (c: Context<AppEnv>) => {
  const [item] = await db.update(fixedExpenses).set({ active: false }).where(eq(fixedExpenses.id, idParam(c.req.param('id')!))).returning();
  return item ? c.json(item) : c.json({ error: 'Gasto fijo no encontrado' }, 404);
};

export const updateDueDate = async (c: Context<AppEnv>) => {
  const input = dueInput.safeParse(await c.req.json().catch(() => null));
  const month = todayInBuenosAires().slice(0, 7);
  if (!input.success || input.data.month !== month || (input.data.dueDate && !input.data.dueDate.startsWith(`${month}-`))) return c.json({ error: 'Elegí una fecha del mes actual y actualizá la pantalla si cambió el mes' }, 400);
  const id = idParam(c.req.param('id')!);
  const [item] = await db.select().from(fixedExpenses).where(and(eq(fixedExpenses.id, id), eq(fixedExpenses.active, true)));
  if (!item) return c.json({ error: 'Gasto fijo no encontrado' }, 404);
  if (input.data.dueDate === null) {
    await db.delete(fixedExpenseDueDates).where(and(eq(fixedExpenseDueDates.fixedExpenseId, id), eq(fixedExpenseDueDates.month, `${month}-01`)));
  } else {
    await db.insert(fixedExpenseDueDates).values({ fixedExpenseId: id, month: `${month}-01`, dueDate: input.data.dueDate }).onConflictDoUpdate({ target: [fixedExpenseDueDates.fixedExpenseId, fixedExpenseDueDates.month], set: { dueDate: input.data.dueDate } });
  }
  return c.json({ ok: true });
};

export const payFixedExpense = async (c: Context<AppEnv>) => {
  const input = amountInput.safeParse(await c.req.json().catch(() => null));
  const today = todayInBuenosAires();
  if (!input.success || input.data.month !== today.slice(0, 7)) return c.json({ error: 'Ingresá un importe válido y actualizá la pantalla si cambió el mes' }, 400);
  const [item] = await db.select({ id: fixedExpenses.id, detail: fixedExpenses.detail, categoryId: fixedExpenses.categoryId }).from(fixedExpenses).innerJoin(categories, eq(fixedExpenses.categoryId, categories.id)).where(and(eq(fixedExpenses.id, idParam(c.req.param('id')!)), eq(fixedExpenses.active, true), eq(categories.active, true)));
  if (!item) return c.json({ error: 'El gasto fijo o su categoría no están disponibles' }, 400);
  try {
    const [result] = await db.insert(expenses).values({ fixedExpenseId: item.id, detail: item.detail, categoryId: item.categoryId, amount: input.data.amount, expenseDate: today, userId: c.get('identity').id }).returning();
    return c.json(result, 201);
  } catch (error) {
    if (isUniqueViolation(error)) return c.json({ error: 'Este gasto fijo ya fue pagado este mes' }, 409);
    throw error;
  }
};
