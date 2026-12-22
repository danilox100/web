import { Link } from 'react-router-dom';
import { api, date, money, STAGES, submit, useData } from './api';

type Ref = { id: number; name: string };
type Deal = { id: number; title: string; value: number; stage: string; customer: Ref };
type Activity = { id: number; type: string; description: string; dueDate: string | null; done: boolean; customer: Ref };
type User = { id: number; name: string; email: string; role: string };

export function Pipeline() {
  const { data = [], error, reload } = useData<Deal[]>('/deals');
  const move = async (id: number, stage: string) => {
    await api(`/deals/${id}`, 'PATCH', { stage }).catch((e) => alert(e.message));
    reload();
  };
  return (
    <>
      <h1>Funil de vendas</h1>
      {error && <p className="error">{error}</p>}
      <div className="board">
        {STAGES.map((stage) => {
          const deals = data.filter((d) => d.stage === stage);
          return (
            <section key={stage}>
              <h2>{stage}</h2>
              <p>{money(deals.reduce((sum, d) => sum + d.value, 0))}</p>
              {deals.map((d) => (
                <div className="card" key={d.id}>
                  <strong>{d.title}</strong>
                  <p><Link to={`/clientes/${d.customer.id}`}>{d.customer.name}</Link></p>
                  <p>{money(d.value)}</p>
                  <select value={d.stage} onChange={(e) => move(d.id, e.target.value)}>
                    {STAGES.map((s) => <option key={s}>{s}</option>)}
                  </select>
                </div>
              ))}
            </section>
          );
        })}
      </div>
    </>
  );
}

export function Tasks() {
  const { data = [], error, reload } = useData<Activity[]>('/activities');
  const toggle = async (a: Activity) => {
    await api(`/activities/${a.id}`, 'PATCH', { done: !a.done }).catch((e) => alert(e.message));
    reload();
  };
  return (
    <>
      <h1>Tarefas</h1>
      {error && <p className="error">{error}</p>}
      {data.filter((a) => a.type === 'tarefa').map((a) => (
        <label className="card item" key={a.id}>
          <span>
            <input type="checkbox" checked={a.done} onChange={() => toggle(a)} /> {a.description}
          </span>
          <span><Link to={`/clientes/${a.customer.id}`}>{a.customer.name}</Link>{a.dueDate && ` · ${date(a.dueDate)}`}</span>
        </label>
      ))}
    </>
  );
}

export function Users() {
  const { data = [], error, reload } = useData<User[]>('/users');
  const create = submit(async (v) => { await api('/users', 'POST', v); reload(); });
  if (error) return <p className="error">{error}</p>;
  return (
    <>
      <h1>Usuários</h1>
      <form className="row" onSubmit={create}>
        <input name="name" placeholder="Nome" required minLength={2} />
        <input name="email" type="email" placeholder="E-mail" required />
        <input name="password" type="password" placeholder="Senha (8+)" required minLength={8} />
        <select name="role"><option>vendedor</option><option>admin</option></select>
        <button>Criar</button>
      </form>
      {data.map((u) => <div className="card item" key={u.id}><strong>{u.name}</strong><span>{u.email} · {u.role}</span></div>)}
    </>
  );
}
