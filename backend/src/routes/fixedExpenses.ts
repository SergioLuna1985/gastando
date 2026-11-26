import { Hono } from 'hono';
import { listFixedExpenses, listAdminFixedExpenses, createFixedExpense, updateFixedExpense, deactivateFixedExpense, updateDueDate, payFixedExpense } from '../controllers/fixedExpenses.js';
import { requireAdmin } from '../middleware/auth.js';
import type { AppEnv } from '../types.js';

export const fixedExpenseRoutes = new Hono<AppEnv>();
fixedExpenseRoutes.get('/fixed-expenses', listFixedExpenses);
fixedExpenseRoutes.patch('/fixed-expenses/:id/due-date', updateDueDate);
fixedExpenseRoutes.post('/fixed-expenses/:id/pay', payFixedExpense);
fixedExpenseRoutes.get('/admin/fixed-expenses', requireAdmin, listAdminFixedExpenses);
fixedExpenseRoutes.post('/admin/fixed-expenses', requireAdmin, createFixedExpense);
fixedExpenseRoutes.patch('/admin/fixed-expenses/:id', requireAdmin, updateFixedExpense);
fixedExpenseRoutes.delete('/admin/fixed-expenses/:id', requireAdmin, deactivateFixedExpense);
