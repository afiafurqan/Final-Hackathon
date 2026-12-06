import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { Bell, LogOut, Menu, Sparkles, Wallet } from "lucide-react";
import { useState } from "react";
export default function Layout() {
  const { user, logout } = useAuth(); const nav = useNavigate(); const [open, setOpen] = useState(false);
  const links = user?.role === "Admin" ? [["/dashboard","Overview"],["/admin","Provider reviews"],["/bookings","All bookings"]] :
    user?.role === "Provider" ? [["/dashboard","Dashboard"],["/bookings","Service requests"],["/provider","My application"]] :
    [["/dashboard","Home"],["/bookings","My bookings"],["/provider","Become a provider"]];
  return <div className="app-shell">
    <aside className={`sidebar ${open ? "sidebar-open" : ""}`}>
      <Link to="/dashboard" className="brand"><span className="brand-mark"><Sparkles size={21}/></span><span> sahulat<span className="brand-dot">.</span><small>EVERYDAY, EASIER</small></span></Link>
      <div className="side-label">WORKSPACE</div>
      {links.map(([to,label])=><NavLink onClick={()=>setOpen(false)} className={({isActive})=>`side-link ${isActive?"active":""}`} to={to} key={to}>{label}</NavLink>)}
      <div className="sidebar-bottom"><div className="user-mini"><div className="avatar">{user?.name?.[0]?.toUpperCase()}</div><div><b>{user?.name}</b><small>{user?.role}</small></div></div><button className="logout" onClick={()=>{logout();nav("/login")}}><LogOut size={17}/> Sign out</button></div>
    </aside>
    <main className="main-area"><header className="topbar"><button className="mobile-menu" onClick={()=>setOpen(!open)}><Menu/></button><div className="crumb">Sahulat <span>/</span> Workspace</div><div className="top-actions"><span className="role-chip">{user?.role}</span><span className="wallet-chip"><Wallet size={16}/> Rs. {Number(user?.walletBalance||0).toLocaleString()}</span><Link to="/notifications" className="icon-button"><Bell size={18}/></Link></div></header><div className="page-wrap"><Outlet/></div></main>
  </div>;
}
