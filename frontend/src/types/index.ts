export type Category = { id: number; name: string; group: string; active: boolean };
export type Grouping = { id: number; name: string; active: boolean };
export type Expense = { id: number; amount: number; categoryId: number; category: string; detail: string | null; groupingId: number | null; groupingName: string | null; expenseDate: string; createdAt: string };
export type Summary = { total: number; categories: { category: string; amount: number }[] };
export type ReportPeriod = 'monthly' | 'annual' | 'interannual';
export type Family = Summary & { expenses: (Expense & { userName: string })[]; period: ReportPeriod; month: number; year: number; start: string; end: string; historical?: Summary };
export type Member = { id: string; name: string };
export type Tab = 'mine' | 'family' | 'admin';
