import { Plus } from 'lucide-react';
import type { FieldErrors, UseFormHandleSubmit, UseFormRegister } from 'react-hook-form';
import { ErrorText } from '../atoms/ErrorText';
import type { Category, Expense, Grouping } from '../../types';

export type ExpenseFormValues = { categoryId: string; amount: string; expenseDate: string; detail: string; groupingId: string };
type Props = { categories: Category[] | undefined; categoriesError: unknown; groupings: Grouping[] | undefined; groupingsError: unknown; editing: Expense | null; register: UseFormRegister<ExpenseFormValues>; handleSubmit: UseFormHandleSubmit<ExpenseFormValues>; errors: FieldErrors<ExpenseFormValues>; error: unknown; isPending: boolean; onSubmit: (values: ExpenseFormValues) => void; onCancel: () => void };

export function ExpenseForm({ categories, categoriesError, groupings, groupingsError, editing, register, handleSubmit, errors, error, isPending, onSubmit, onCancel }: Props) {
  return <section className="card">
    <h2 className="text-lg font-semibold">{editing ? 'Editar gasto' : 'Registrar un gasto'}</h2>
    <form className="mt-5 space-y-4" onSubmit={handleSubmit(onSubmit)}>
      <div><label className="label" htmlFor="category">Categoría</label><select id="category" className="input" {...register('categoryId', { required: true })}><option value="">Elegí una categoría</option>{['Fijos', 'Variables', 'Discrecionales'].map(group => <optgroup key={group} label={group}>{categories?.filter(cat => cat.group === group).map(cat => <option value={cat.id} key={cat.id}>{cat.name}</option>)}</optgroup>)}</select>{errors.categoryId && <p className="text-sm text-red-700">Elegí una categoría.</p>}<ErrorText error={categoriesError} /></div>
      <div><label className="label" htmlFor="detail">Detalle (opcional)</label><input id="detail" className="input" placeholder="Ej. luz o gas" maxLength={100} {...register('detail', { maxLength: 100 })} />{errors.detail && <p className="text-sm text-red-700">El detalle admite hasta 100 caracteres.</p>}</div>
      <div><label className="label" htmlFor="grouping">Agrupación (opcional)</label><select id="grouping" className="input" {...register('groupingId')}><option value="">Sin agrupación</option>{groupings?.filter(item => item.active || item.id === editing?.groupingId).map(item => <option key={item.id} value={item.id}>{item.name}{!item.active ? ' (inactiva)' : ''}</option>)}</select><ErrorText error={groupingsError} /></div>
      <div><label className="label" htmlFor="amount">Importe en pesos</label><input id="amount" className="input" inputMode="decimal" placeholder="Ej. 1500,50" {...register('amount', { required: true })} />{errors.amount && <p className="text-sm text-red-700">Ingresá un importe.</p>}</div>
      <div><label className="label" htmlFor="expense-date">Fecha del gasto</label><input id="expense-date" className="input" type="date" min="0001-01-01" max="9999-12-31" {...register('expenseDate', { required: true })} />{errors.expenseDate && <p className="text-sm text-red-700">Elegí una fecha.</p>}</div>
      <ErrorText error={error} /><button className="btn w-full" disabled={isPending}><Plus size={18} />{editing ? 'Guardar cambios' : 'Guardar gasto'}</button>{editing && <button type="button" className="btn-secondary w-full" onClick={onCancel}>Cancelar edición</button>}
    </form>
  </section>;
}
