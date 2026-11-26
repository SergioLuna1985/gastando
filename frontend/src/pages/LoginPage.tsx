import React from 'react';
import { useForm } from 'react-hook-form';
import { Wallet } from 'lucide-react';
import { auth } from '../lib/auth';
import { ErrorText } from '../components/atoms/ErrorText';

export function LoginPage() {
  const { register, handleSubmit, formState: { isSubmitting } } = useForm<{ email: string; password: string }>();
  const [error, setError] = React.useState('');
  return <main className="mx-auto flex min-h-screen max-w-md items-center px-4">
            <div className="card w-full space-y-6">
              <div>
                <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-100 text-emerald-800">
                  <Wallet />
                </div>
                <h1 className="text-2xl font-bold">Bienvenido a Gastando</h1>
                <p className="mt-1 text-sm text-slate-500">Las cuentas de tu familia, en un solo lugar.</p>
              </div>
              <form className="space-y-4" onSubmit={handleSubmit(
                async values => { 
                  setError(''); 
                  const result = await auth.signIn.email(values); 
                  if (result.error) 
                    setError('Correo o contraseña incorrectos.'); 
                }
              )}>
              <div>
                <label className="label" htmlFor="email">Correo electrónico</label>
                <input className="input" id="email" type="email" autoComplete="username" required {...register('email')} />
              </div>
              <div>
                <label className="label" htmlFor="password">Contraseña</label>
                <input className="input" id="password" type="password" autoComplete="current-password" required {...register('password')} />
              </div>
              <ErrorText error={error} />
              <button className="btn w-full" disabled={isSubmitting}>Ingresar</button>
              </form>
              <p className="text-xs text-slate-500">Pedile al administrador que cree tu cuenta.</p>
              </div>
            </main>;
}
