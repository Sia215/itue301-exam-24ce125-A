import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Menu, PackageCheck, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';

export default function NavBar() {
  const [open, setOpen] = useState(false);
  const { customer, role, logout } = useAuth();
  const navigate = useNavigate();
  const signOut = () => { logout(); navigate('/'); };
  const linkClass = ({ isActive }) => `nav-link${isActive ? ' active' : ''}`;
  return <header className="site-header"><div className="nav-inner">
    <Link className="brand" to="/my-parcels" onClick={() => setOpen(false)}><span className="brand-mark"><PackageCheck size={21} /></span><span>swift<span className="brand-accent">parcel</span><small>Delivering trust, every mile.</small></span></Link>
    <button className="menu-toggle" aria-label={open ? 'Close menu' : 'Open menu'} aria-expanded={open} onClick={() => setOpen((v) => !v)}>{open ? <X /> : <Menu />}</button>
    <nav className={`nav-menu${open ? ' open' : ''}`}>
      <NavLink className={linkClass} to="/my-parcels" onClick={() => setOpen(false)}>My Parcels</NavLink>
      <NavLink className={linkClass} to="/book" onClick={() => setOpen(false)}>Book Parcel</NavLink>
      {(role === 'agent' || role === 'admin') && <NavLink className={linkClass} to="/agent" onClick={() => setOpen(false)}>Agent Panel</NavLink>}
      <div className="nav-account"><div className="avatar">{customer?.name?.[0]?.toUpperCase() ?? 'S'}</div><span className="account-name">{customer?.name ?? 'Member'}<small>{role === 'agent' ? 'Delivery agent' : 'Customer'}</small></span><button className="logout-button" onClick={signOut}>Log out</button></div>
    </nav>
  </div></header>;
}
