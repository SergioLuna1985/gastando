import type { Context } from 'hono';
import { and, eq } from 'drizzle-orm';
import { z } from 'zod';
import { db } from '../db.js';
import { groupings } from '../schema.js';
import type { AppEnv } from '../types.js';
import { idParam } from './utils.js';

const inputSchema = z.object({ name: z.string().trim().min(1).max(100) });

export const listGroupings = async (c: Context<AppEnv>) => c.json(await db.select().from(groupings).orderBy(groupings.name));

export const createGrouping = async (c: Context<AppEnv>) => {
  const input = inputSchema.safeParse(await c.req.json().catch(() => null));
  if (!input.success) return c.json({ error: 'Ingresá un nombre válido de hasta 100 caracteres' }, 400);
  const [result] = await db.insert(groupings).values(input.data).returning();
  return c.json(result, 201);
};

export const updateGrouping = async (c: Context<AppEnv>) => {
  const input = inputSchema.safeParse(await c.req.json().catch(() => null));
  if (!input.success) return c.json({ error: 'Ingresá un nombre válido de hasta 100 caracteres' }, 400);
  const [result] = await db.update(groupings).set(input.data).where(and(eq(groupings.id, idParam(c.req.param('id')!)), eq(groupings.active, true))).returning();
  return result ? c.json(result) : c.json({ error: 'Agrupación no encontrada o inactiva' }, 404);
};

export const deactivateGrouping = async (c: Context<AppEnv>) => {
  const [result] = await db.update(groupings).set({ active: false }).where(eq(groupings.id, idParam(c.req.param('id')!))).returning();
  return result ? c.json(result) : c.json({ error: 'Agrupación no encontrada' }, 404);
};
