import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight, CalendarDays, CheckCircle2, Clock3, Plus, ShieldCheck, Sparkles, Users, Wallet } from "lucide-react";
import api from "../api"; import { useAuth } from "../context/AuthContext";
const money=n=>`Rs. ${Number(n||0).toLocaleString()}`;
export default function Dashboard(){
 const {user}=useAuth(); const [services,setServices]=useState([]); const [bookings,setBookings]=useState([]); const [stats,setStats]=useState(null); const [err,setErr]=useState("");
 useEffect(()=>{api.get("/services").then(r=>setServices(r.data.services)).catch(()=>setErr("Could not load services"));api.get("/bookings").then(r=>setBookings(r.data.bookings)).catch(()=>{});if(user.role==="Admin")api.get("/admin/stats").then(r=>setStats(r.data)).catch(()=>{});},[]);
 const recent=bookings.slice(0,4);
 return <div className="dashboard">
  <section className="welcome-banner"><div><div className="eyebrow light-eyebrow">YOUR SAHULAT OVERVIEW</div><h1>Good things start<br/>with <em>less hassle.</em></h1><p>Welcome back, {user.name.split(" ")[0]}. What can we make easier today?</p><Link className="btn btn-white" to={user.role==="Customer"?"/bookings":"/bookings"}>Explore workspace <ArrowUpRight size={17}/></Link></div><div className="banner-art"><div className="banner-sun"/><div className="float-card float-one">✦ <span>Trusted help</span></div><div className="float-card float-two">✓ <span>Sorted, simply</span></div><div className="banner-circle">سہولت</div></div></section>
  {err&&<div className="error-box">{err}</div>}
  <div className="stats-grid">
   <div className="stat-card"><div className="stat-icon purple"><CalendarDays/></div><span>Total bookings</span><strong>{user.role==="Admin"?stats?.total??"—":bookings.length}</strong><small>Across your workspace</small></div>
   <div className="stat-card"><div className="stat-icon mint"><CheckCircle2/></div><span>Completed</span><strong>{user.role==="Admin"?(stats?.byStatus?.find(x=>x._id==="Completed")?.count??"—"):bookings.filter(b=>b.status==="Completed").length}</strong><small>Jobs successfully done</small></div>
   <div className="stat-card"><div className="stat-icon amber"><Wallet/></div><span>{user.role==="Admin"?"Simulated revenue":"Wallet balance"}</span><strong>{money(user.role==="Admin"?stats?.revenue:user.walletBalance)}</strong><small>{user.role==="Admin"?"From recorded payments":"Available for payments"}</small></div>
   <div className="stat-card"><div className="stat-icon blue"><Users/></div><span>{user.role==="Admin"?"Pending providers":"Account status"}</span><strong>{user.role==="Admin"?stats?.pendingProviders??"—":user.role==="Provider"?user.providerStatus:"Active"}</strong><small>{user.role==="Admin"?"Awaiting review":user.role==="Provider"?"Provider verification":"You're all set"}</small></div>
  </div>
  {user.role==="Customer"&&<><div className="section-heading"><div><div className="eyebrow">MADE FOR YOUR EVERYDAY</div><h2>What do you need help with?</h2></div><span className="subtle-link">Explore services <ArrowUpRight size={15}/></span></div><div className="service-grid">{services.map(s=><Link to={`/book?service=${s._id}`} className="service-card" key={s._id}><div className="service-emoji">{s.icon}</div><div className="service-category">{s.category}</div><h3>{s.name}</h3><p>{s.description}</p><div className="service-bottom"><b>{money(s.price)}</b><span><Plus size={17}/></span></div></Link>)}</div></>}
  {user.role==="Provider"&&<div className="provider-callout"><div className="stat-icon mint"><ShieldCheck/></div><div><h3>Your provider space</h3><p>Application status: <b>{user.providerStatus}</b>. Verified providers can accept requests and update job progress.</p></div><Link className="btn btn-dark" to="/provider">Manage profile <ArrowUpRight size={16}/></Link></div>}
  <div className="section-heading recent-heading"><div><div className="eyebrow">KEEP AN EYE ON IT</div><h2>{user.role==="Customer"?"Recent bookings":"Recent service activity"}</h2></div><Link to="/bookings" className="subtle-link">View all <ArrowUpRight size={15}/></Link></div>
  <div className="table-card">{recent.length?recent.map(b=><div className="booking-row" key={b._id}><div className="booking-symbol">{b.serviceName?.[0]||"S"}</div><div className="booking-info"><b>{b.serviceName}</b><small>{b.trackingNumber} · {b.area||"Area not set"}</small></div><span className={`status status-${b.status.toLowerCase().replaceAll(" ","-")}`}>{b.status}</span><strong>{money(b.price)}</strong></div>):<div className="empty-state"><Clock3 size={25}/><b>No bookings yet</b><span>Your upcoming services will appear here.</span></div>}</div>
 </div>;
}
