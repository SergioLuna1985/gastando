import React from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { CategoryManager, type CategoryFormValues } from '../components/organisms/CategoryManager';
import { CreateUserForm, type UserFormValues } from '../components/organisms/CreateUserForm';
import { GroupingManager } from '../components/organisms/GroupingManager';
import { FixedExpenseManager } from '../components/organisms/FixedExpenseManager';
import { api, send } from '../lib/api';
import type { Category } from '../types';

export function AdminPage() {

  const qc = useQueryClient();
  const cats = useQuery({ queryKey: ['admin-categories'], queryFn: () => api<Category[]>('/admin/categories') });
  const [editing, setEditing] = React.useState<Category | null>(null);
  const categoryForm = useForm<CategoryFormValues>({ defaultValues: { group: 'Fijos' } });
  const userForm = useForm<UserFormValues>();
  const [notice, setNotice] = React.useState('');
  const categoryMutation = useMutation({ mutationFn: (values: { name: string; group: string }) => api(editing ? `/admin/categories/${editing.id}` : '/admin/categories', send(editing ? 'PATCH' : 'POST', values)), onSuccess: () => { setEditing(null); categoryForm.reset({ name: '', group: 'Fijos' }); qc.invalidateQueries({ queryKey: ['admin-categories'] }); qc.invalidateQueries({ queryKey: ['categories'] }); qc.invalidateQueries({ queryKey: ['mine'] }); qc.invalidateQueries({ queryKey: ['family'] }); } });
  const deactivate = useMutation({ mutationFn: (id: number) => api(`/admin/categories/${id}`, send('DELETE')), onSuccess: () => { qc.invalidateQueries({ queryKey: ['admin-categories'] }); qc.invalidateQueries({ queryKey: ['categories'] }); } });
  const createUser = useMutation({ mutationFn: (values: { name: string; email: string; password: string }) => api('/admin/users', send('POST', values)), onSuccess: () => { userForm.reset(); setNotice('Cuenta creada correctamente.'); qc.invalidateQueries({ queryKey: ['users'] }); } });
  
  return <div className="space-y-6">
            <div>
              <h1 className="text-2xl font-bold">Administración SER</h1>
              <p className="mt-1 text-sm text-slate-500">Gestioná las cuentas, categorías y agrupaciones de tu familia.</p>
            </div>
            <div className="grid gap-6 md:grid-cols-2 md:items-start">
              <CreateUserForm userForm={userForm} createUser={createUser} notice={notice} setNotice={setNotice} />
              <CategoryManager cats={cats} editing={editing} setEditing={setEditing} categoryForm={categoryForm} categoryMutation={categoryMutation} deactivate={deactivate} />
              <GroupingManager />
              <FixedExpenseManager />
            </div>
          </div>;

}
