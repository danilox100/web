import { FormEvent, useCallback, useEffect, useState } from 'react';

const BASE = import.meta.env.VITE_API_URL ?? 'http://localhost:3333';

export type Session = { token: string; user: { id: number; name: string; role: 'admin' | 'vendedor' } };

export const getSession = (): Session | null => JSON.parse(localStorage.getItem('crm') ?? 'null');

export async function api<T>(path: string, method = 'GET', body?: unknown): Promise<T> {
  const token = getSession()?.token;
  const res = await fetch(BASE + path, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` }),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  if (res.status === 401 && token) {
    localStorage.removeItem('crm');
    location.assign('/');
  }
  if (!res.ok) throw new Error((await res.json().catch(() => null))?.error ?? 'Falha na requisição');
  return res.status === 204 ? (undefined as T) : res.json();
}

/** Carrega um GET e permite recarregar após alterações. */
export function useData<T>(path: string) {
  const [data, setData] = useState<T>();
  const [error, setError] = useState('');
  const reload = useCallback(() => {
    api<T>(path).then((d) => { setData(d); setError(''); }, (e) => setError(e.message));
  }, [path]);
  useEffect(reload, [reload]);
  return { data, error, reload };
}

/** Envia um formulário, limpa os campos e mostra erros. */
export const submit = (action: (values: Record<string, string>) => Promise<unknown>) =>
  async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const values = Object.fromEntries(new FormData(form)) as Record<string, string>;
    try {
      await action(values);
      form.reset();
    } catch (e) {
      alert((e as Error).message);
    }
  };

export const money = (v: number) => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
export const date = (v: string) => v.split('-').reverse().join('/');
export const STAGES = ['lead', 'proposta', 'negociacao', 'ganho', 'perdido'] as const;
export const TYPES = ['tarefa', 'ligacao', 'email', 'reuniao', 'nota'] as const;
