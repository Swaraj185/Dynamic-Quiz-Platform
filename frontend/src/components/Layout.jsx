import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="layout">
      <header className="header">
        <NavLink to="/" className="logo">OA Simulator</NavLink>
        <nav className="nav">
          <NavLink to="/" end>Topics</NavLink>
          <NavLink to="/history">History</NavLink>
          <span className="user">{user?.name}</span>
          <button type="button" className="btn btn-ghost" onClick={handleLogout}>Logout</button>
        </nav>
      </header>
      <main className="main">
        <Outlet />
      </main>
    </div>
  );
}
