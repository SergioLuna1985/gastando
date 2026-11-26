import React from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { Pencil, Trash2 } from 'lucide-react';
import { ErrorText } from '../atoms/ErrorText';
import { api, send } from '../../lib/api';
import type { Grouping } from '../../types';

export function GroupingManager() {
  const qc = useQueryClient();
  const groups = useQuery({ queryKey: ['groupings'], queryFn: () => api<Grouping[]>('/groupings') });
  const [editing, setEditing] = React.useState<Grouping | null>(null);
  const form = useForm<{ name: string }>({ defaultValues: { name: '' } });
  const refresh = () => {
    qc.invalidateQueries({ queryKey: ['groupings'] });
    qc.invalidateQueries({ queryKey: ['mine'] });
    qc.invalidateQueries({ queryKey: ['family'] });
  };
  const save = useMutation({
    mutationFn: (values: { name: string }) => api(editing ? `/admin/groupings/${editing.id}` : '/admin/groupings', send(editing ? 'PATCH' : 'POST', values)),
    onSuccess: () => { setEditing(null); form.reset({ name: '' }); refresh(); },
  });
  const deactivate = useMutation({ mutationFn: (id: number) => api(`/admin/groupings/${id}`, send('DELETE')), onSuccess: refresh });

  return <section className="card">
    <h2 className="text-lg font-semibold">Agrupaciones</h2>
    <form className="mt-4 space-y-4" onSubmit={form.handleSubmit(values => save.mutate(values))}>
      <div><label className="label" htmlFor="grouping-name">Nombre</label><input id="grouping-name" className="input" required maxLength={100} {...form.register('name', { required: true, maxLength: 100 })} /></div>
      <ErrorText error={save.error} />
      <div className="flex flex-wrap gap-2"><button className="btn" disabled={save.isPending}>{editing ? 'Guardar cambios' : 'Agregar agrupación'}</button>{editing && <button type="button" className="btn-secondary" onClick={() => { setEditing(null); form.reset({ name: '' }); save.reset(); }}>Cancelar</button>}</div>
    </form>
    <p className="mt-6 text-xs text-slate-500">Las agrupaciones desactivadas conservan sus gastos e historial.</p>
    <ErrorText error={groups.error || deactivate.error} />
    <ul className="mt-2 divide-y divide-slate-100">{groups.data?.map(item => <li key={item.id} className="flex items-center justify-between gap-2 py-3">
      <p className="min-w-0 break-words text-sm font-medium">{item.name} {!item.active && <span className="text-xs text-slate-400">(inactiva)</span>}</p>
      {item.active && <div className="flex shrink-0"><button className="p-2 text-slate-500" aria-label={`Editar ${item.name}`} onClick={() => { setEditing(item); form.reset({ name: item.name }); }}><Pencil size={17} /></button><button className="p-2 text-slate-500 hover:text-red-700" aria-label={`Desactivar ${item.name}`} onClick={() => { if (window.confirm('¿Desactivar esta agrupación? Los gastos existentes se conservarán.')) { if (editing?.id === item.id) { setEditing(null); form.reset({ name: '' }); } deactivate.mutate(item.id); } }}><Trash2 size={17} /></button></div>}
    </li>)}</ul>
  </section>;
}
