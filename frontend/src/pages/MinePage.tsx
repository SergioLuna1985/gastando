import React from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { ExpenseForm, type ExpenseFormValues } from '../components/organisms/ExpenseForm';
import { ExpenseList } from '../components/organisms/ExpenseList';
import { api, send } from '../lib/api';
import { parseAmount, todayInBuenosAires } from '../lib/format';
import { FixedExpenseList } from '../components/organisms/FixedExpenseList';
import type { Category, Expense, Grouping } from '../types';

export function MinePage() {

  const qc = useQueryClient();
  const cats = useQuery({ queryKey: ['categories'], queryFn: () => api<Category[]>('/categories') });
  const groups = useQuery({ queryKey: ['groupings'], queryFn: () => api<Grouping[]>('/groupings') });
  const list = useQuery({ queryKey: ['mine'], queryFn: () => api<Expense[]>('/expenses/mine') });
  const [editing, setEditing] = React.useState<Expense | null>(null);
  const { register, handleSubmit, reset, formState: { errors } } = useForm<ExpenseFormValues>({ defaultValues: { categoryId: '', amount: '', detail: '', groupingId: '', expenseDate: todayInBuenosAires() } });
  const mutation = useMutation({
    mutationFn: ({ categoryId, amount, expenseDate, detail, groupingId }: ExpenseFormValues) => {

      const cents = parseAmount(amount);
      
      return api(editing ? `/expenses/${editing.id}` : '/expenses', send(editing ? 'PATCH' : 'POST', { categoryId: Number(categoryId), amount: cents, expenseDate, detail, groupingId: groupingId ? Number(groupingId) : null }));
    }, onSuccess: () => { reset({ categoryId: '', amount: '', detail: '', groupingId: '', expenseDate: todayInBuenosAires() }); setEditing(null); qc.invalidateQueries({ queryKey: ['mine'] }); qc.invalidateQueries({ queryKey: ['family'] }); qc.invalidateQueries({ queryKey: ['fixed-expenses'] }); }
  });

  const remove = useMutation({ mutationFn: (id: number) => api(`/expenses/${id}`, send('DELETE')), onSuccess: () => { qc.invalidateQueries({ queryKey: ['mine'] }); qc.invalidateQueries({ queryKey: ['family'] }); qc.invalidateQueries({ queryKey: ['fixed-expenses'] }); } });
  return <div className="space-y-6">
            <div>
              <h1 className="text-2xl font-bold">Mis gastos</h1>
              <p className="mt-1 text-sm text-slate-500">Registrá tus gastos de todos los días.</p>
            </div>
            <div className="grid gap-6 xl:grid-cols-2 xl:items-start">
              <ExpenseForm categories={cats.data} categoriesError={cats.error} groupings={groups.data} groupingsError={groups.error} editing={editing} register={register} handleSubmit={handleSubmit} errors={errors} error={mutation.error} isPending={mutation.isPending || !groups.data} onSubmit={values => mutation.mutate(values)} onCancel={() => { setEditing(null); reset({ categoryId: '', amount: '', detail: '', groupingId: '', expenseDate: todayInBuenosAires() }); mutation.reset(); }} />
              <FixedExpenseList />
              <ExpenseList expenses={list.data} isLoading={list.isLoading} error={list.error} removeError={remove.error} editDisabled={!groups.data} onEdit={item => { setEditing(item); reset({ categoryId: String(item.categoryId), amount: (item.amount / 100).toFixed(2).replace('.', ','), detail: item.detail ?? '', groupingId: item.groupingId == null ? '' : String(item.groupingId), expenseDate: item.expenseDate }); window.scrollTo({ top: 0, behavior: 'smooth' }); }} onRemove={id => { if (window.confirm('¿Eliminar este gasto?')) remove.mutate(id); }} />
            </div>
          </div>;
}
