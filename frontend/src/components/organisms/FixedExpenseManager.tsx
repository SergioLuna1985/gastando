import React from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { Pencil, Trash2 } from 'lucide-react';
import { api, send } from '../../lib/api';
import { date } from '../../lib/format';
import { ErrorText } from '../atoms/ErrorText';
import type { Category } from '../../types';

type FixedItem = { id: number; detail: string; categoryId: number; dueDate: string | null; active: boolean };
type Values = { detail: string; categoryId: string; dueDate: string };
const empty: Values = { detail: '', categoryId: '', dueDate: '' };

export function FixedExpenseManager() {
  const qc = useQueryClient();
  const items = useQuery({ queryKey: ['admin-fixed-expenses'], queryFn: () => api<FixedItem[]>('/admin/fixed-expenses') });
  const categories = useQuery({ queryKey: ['categories'], queryFn: () => api<Category[]>('/categories') });
  const [editing, setEditing] = React.useState<FixedItem | null>(null);
  const form = useForm<Values>({ defaultValues: empty });
  const refresh = () => { qc.invalidateQueries({ queryKey: ['admin-fixed-expenses'] }); qc.invalidateQueries({ queryKey: ['fixed-expenses'] }); };
  const save = useMutation({ mutationFn: (values: Values) => api(editing ? `/admin/fixed-expenses/${editing.id}` : '/admin/fixed-expenses', send(editing ? 'PATCH' : 'POST', { detail: values.detail, categoryId: Number(values.categoryId), dueDate: values.dueDate || null })), onSuccess: () => { setEditing(null); form.reset(empty); refresh(); } });
  const remove = useMutation({ mutationFn: (id: number) => api(`/admin/fixed-expenses/${id}`, send('DELETE')), onSuccess: refresh });
  return <section className="card"><h2 className="text-lg font-semibold">Gastos fijos mensuales</h2>
    <form className="mt-4 space-y-4" onSubmit={form.handleSubmit(values => save.mutate(values))}>
      <div><label className="label" htmlFor="fixed-detail">Detalle</label><input id="fixed-detail" className="input" maxLength={100} required {...form.register('detail', { required: true, maxLength: 100 })} /></div>
      <div><label className="label" htmlFor="fixed-category">Categoría</label><select id="fixed-category" className="input" required {...form.register('categoryId', { required: true })}><option value="">Elegí una categoría</option>{categories.data?.map(cat => <option key={cat.id} value={cat.id}>{cat.name}</option>)}</select><ErrorText error={categories.error} /></div>
      <div><label className="label" htmlFor="fixed-base-date">Fecha de vencimiento habitual (opcional)</label><input id="fixed-base-date" className="input" type="date" min="0001-01-01" max="9999-12-31" {...form.register('dueDate')} /><p className="mt-1 text-xs text-slate-500">Se repetirá el día de esta fecha cada mes; se puede cambiar solo para el mes actual desde Mis gastos.</p></div>
      <ErrorText error={save.error} /><div className="flex flex-wrap gap-2"><button className="btn" disabled={save.isPending || !categories.data}>{editing ? 'Guardar cambios' : 'Agregar gasto fijo'}</button>{editing && <button type="button" className="btn-secondary" onClick={() => { setEditing(null); form.reset(empty); save.reset(); }}>Cancelar</button>}</div>
    </form>
    <p className="mt-6 text-xs text-slate-500">Los gastos desactivados conservan los pagos registrados.</p><ErrorText error={items.error || remove.error} />
    <ul className="mt-2 divide-y divide-slate-100">{items.data?.map(item => <li key={item.id} className="flex items-center justify-between gap-2 py-3"><div className="min-w-0"><p className="break-words text-sm font-medium">{item.detail} {!item.active && <span className="text-xs text-slate-400">(inactivo)</span>}</p><p className="text-xs text-slate-500">{item.dueDate ? `Vencimiento habitual: día ${Number(item.dueDate.slice(8))} (fecha configurada: ${date(item.dueDate)})` : 'Sin vencimiento habitual'}</p></div>{item.active && <div className="flex shrink-0"><button className="p-2 text-slate-500" aria-label={`Editar ${item.detail}`} onClick={() => { setEditing(item); form.reset({ detail: item.detail, categoryId: String(item.categoryId), dueDate: item.dueDate ?? '' }); }}><Pencil size={17} /></button><button className="p-2 text-slate-500 hover:text-red-700" aria-label={`Desactivar ${item.detail}`} onClick={() => { if (window.confirm('¿Desactivar este gasto fijo? Los pagos se conservarán.')) { if (editing?.id === item.id) { setEditing(null); form.reset(empty); } remove.mutate(item.id); } }}><Trash2 size={17} /></button></div>}</li>)}</ul>
  </section>;
}
