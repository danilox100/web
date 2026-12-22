import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { api, date, money, submit, TYPES, useData } from './api';

type Customer = { id: number; name: string; email: string | null; phone: string | null; document: string | null };
type Detail = Customer & {
  contacts: { id: number; name: string; position: string | null; phone: string | null }[];
  deals: { id: number; title: string; value: number; stage: string }[];
  activities: { id: number; type: string; description: string; dueDate: string | null; done: boolean; user: { name: string } }[];
};

export function Customers() {
  const [q, setQ] = useState('');
  const [page, setPage] = useState(1);
  const { data, error, reload } = useData<{ rows: Customer[]; pages: number }>(
    `/customers?q=${encodeURIComponent(q)}&page=${page}`,
  );
  const create = submit(async (v) => { await api('/customers', 'POST', v); reload(); });

  return (
    <>
      <h1>Clientes</h1>
      <form className="row" onSubmit={create}>
        <input name="name" placeholder="Nome" required minLength={2} />
        <input name="email" type="email" placeholder="E-mail" />
        <input name="phone" placeholder="Telefone" />
        <input name="document" placeholder="CPF/CNPJ" />
        <button>Adicionar</button>
      </form>
      <input placeholder="Buscar por nome" value={q} onChange={(e) => { setQ(e.target.value); setPage(1); }} />
      {error && <p className="error">{error}</p>}
      {data?.rows.map((c) => (
        <Link className="card item" to={`/clientes/${c.id}`} key={c.id}>
          <strong>{c.name}</strong><span>{c.email} {c.phone}</span>
        </Link>
      ))}
      {data && data.pages > 1 && (
        <div className="row">
          <button disabled={page === 1} onClick={() => setPage(page - 1)}>Anterior</button>
          <span>{page} de {data.pages}</span>
          <button disabled={page >= data.pages} onClick={() => setPage(page + 1)}>Próxima</button>
        </div>
      )}
    </>
  );
}

export function CustomerDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { data: c, error, reload } = useData<Detail>(`/customers/${id}`);
  if (error) return <p className="error">{error}</p>;
  if (!c) return <p>Carregando...</p>;
  const customerId = c.id;

  const addContact = submit(async (v) => { await api(`/customers/${id}/contacts`, 'POST', v); reload(); });
  const addDeal = submit(async (v) => {
    await api('/deals', 'POST', { customerId, title: v.title, value: Number(v.value) });
    reload();
  });
  const addActivity = submit(async (v) => {
    await api('/activities', 'POST', { ...v, customerId, dueDate: v.dueDate || null });
    reload();
  });
  const remove = async () => {
    if (!confirm('Excluir o cliente e todos os dados dele?')) return;
    await api(`/customers/${id}`, 'DELETE');
    navigate('/');
  };

  return (
    <>
      <h1>{c.name}</h1>
      <p>{[c.email, c.phone, c.document].filter(Boolean).join(' · ')}</p>
      <button className="ghost" onClick={remove}>Excluir cliente</button>

      <h2>Contatos</h2>
      <form className="row" onSubmit={addContact}>
        <input name="name" placeholder="Nome" required minLength={2} />
        <input name="position" placeholder="Cargo" />
        <input name="phone" placeholder="Telefone" />
        <button>Adicionar</button>
      </form>
      {c.contacts.map((x) => <div className="card item" key={x.id}><strong>{x.name}</strong><span>{x.position} {x.phone}</span></div>)}

      <h2>Negócios</h2>
      <form className="row" onSubmit={addDeal}>
        <input name="title" placeholder="Título" required minLength={2} />
        <input name="value" type="number" min="0" step="0.01" placeholder="Valor" required />
        <button>Adicionar</button>
      </form>
      {c.deals.map((d) => <div className="card item" key={d.id}><strong>{d.title}</strong><span>{money(d.value)} · {d.stage}</span></div>)}

      <h2>Histórico</h2>
      <form className="row" onSubmit={addActivity}>
        <select name="type">{TYPES.map((t) => <option key={t}>{t}</option>)}</select>
        <input name="description" placeholder="Descrição" required minLength={2} />
        <input name="dueDate" type="date" />
        <button>Registrar</button>
      </form>
      {c.activities.map((a) => (
        <div className="card item" key={a.id}>
          <strong>{a.type}: {a.description}</strong>
          <span>{a.user.name}{a.dueDate && ` · ${date(a.dueDate)}`}{a.done && ' · concluída'}</span>
        </div>
      ))}
    </>
  );
}
