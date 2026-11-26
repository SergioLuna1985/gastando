import type { UseFormReturn } from 'react-hook-form';
import type { UseMutationResult } from '@tanstack/react-query';
import { ErrorText } from '../atoms/ErrorText';

export type UserFormValues = { name: string; email: string; password: string };
type Props = { userForm: UseFormReturn<UserFormValues>; createUser: UseMutationResult<unknown, Error, UserFormValues>; notice: string; setNotice: (notice: string) => void };

export function CreateUserForm({ userForm, createUser, notice, setNotice }: Props) {
  return <section className="card"><h2 className="text-lg font-semibold">Crear cuenta</h2><form className="mt-4 space-y-4" onSubmit={userForm.handleSubmit(values => { setNotice(''); createUser.mutate(values); })}><div><label className="label" htmlFor="new-name">Nombre</label><input id="new-name" className="input" required {...userForm.register('name')} /></div><div><label className="label" htmlFor="new-email">Correo electrónico</label><input id="new-email" className="input" type="email" required {...userForm.register('email')} /></div><div><label className="label" htmlFor="new-password">Contraseña inicial</label><input id="new-password" className="input" type="password" minLength={8} autoComplete="new-password" required {...userForm.register('password')} /><p className="mt-1 text-xs text-slate-500">Al menos 8 caracteres.</p></div><ErrorText error={createUser.error} />{notice && <p role="status" className="text-sm text-emerald-700">{notice}</p>}<button className="btn" disabled={createUser.isPending}>Crear cuenta</button></form></section>;
}
