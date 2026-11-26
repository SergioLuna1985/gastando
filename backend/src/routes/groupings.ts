import { Hono } from 'hono';
import { createGrouping, deactivateGrouping, listGroupings, updateGrouping } from '../controllers/groupings.js';
import { requireAdmin } from '../middleware/auth.js';
import type { AppEnv } from '../types.js';

export const groupingRoutes = new Hono<AppEnv>();
groupingRoutes.get('/groupings', listGroupings);
groupingRoutes.post('/admin/groupings', requireAdmin, createGrouping);
groupingRoutes.patch('/admin/groupings/:id', requireAdmin, updateGrouping);
groupingRoutes.delete('/admin/groupings/:id', requireAdmin, deactivateGrouping);
