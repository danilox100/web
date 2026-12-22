import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, NavLink, Route, Routes } from 'react-router-dom';
import { api, getSession, Session, submit } from './api';
import { CustomerDetail, Customers } from './Customers';
import { Pipeline, Tasks, Users } from './Pages';
import './styles.css';

function Login() {
  const login = submit(async (values) => {
    localStorage.setItem('crm', JSON.stringify(await api<Session>('/auth/login', 'POST', values)));
    location.assign('/');
  });
  return (
    <form className="card login" onSubmit={login}>
      <h1>CRM</h1>
      <input name="email" type="email" placeholder="E-mail" required />
      <input name="password" type="password" placeholder="Senha" required />
      <button>Entrar</button>
    </form>
  );
}

function App() {
  const session = getSession();
  if (!session) return <Login />;
  const logout = () => { localStorage.removeItem('crm'); location.assign('/'); };
  return (
    <BrowserRouter>
      <nav>
        <strong>CRM</strong>
        <NavLink to="/">Clientes</NavLink>
        <NavLink to="/funil">Funil</NavLink>
        <NavLink to="/tarefas">Tarefas</NavLink>
        {session.user.role === 'admin' && <NavLink to="/usuarios">Usuários</NavLink>}
        <button className="ghost" onClick={logout}>Sair ({session.user.name})</button>
      </nav>
      <main>
        <Routes>
          <Route path="/" element={<Customers />} />
          <Route path="/clientes/:id" element={<CustomerDetail />} />
          <Route path="/funil" element={<Pipeline />} />
          <Route path="/tarefas" element={<Tasks />} />
          <Route path="/usuarios" element={<Users />} />
        </Routes>
      </main>
    </BrowserRouter>
  );
}

createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>);
