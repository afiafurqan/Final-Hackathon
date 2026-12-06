import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { ArrowRight, Sparkles } from "lucide-react";
export default function Auth({ mode }) {
  const isRegister = mode === "register"; const { login, register } = useAuth(); const nav = useNavigate();
  const [form,setForm]=useState({name:"",email:"",password:"",phone:"",role:"Customer",inviteCode:""});
  const [error,setError]=useState(""); const [busy,setBusy]=useState(false);
  const change=e=>setForm({...form,[e.target.name]:e.target.value});
  async function submit(e){e.preventDefault();setError("");setBusy(true);try{if(isRegister)await register(form);else await login({email:form.email,password:form.password});nav("/dashboard")}catch(err){setError(err.response?.data?.message||"Something went wrong. Check your API connection.")}finally{setBusy(false)}}
  return <div className="auth-screen"><div className="auth-left"><Link to="/" className="brand light"><span className="brand-mark"><Sparkles/></span><span>sahulat<span className="brand-dot">.</span><small>EVERYDAY, EASIER</small></span></Link><div className="auth-pitch"><div className="eyebrow light-eyebrow">YOUR DAY, MADE LIGHTER</div><h1>Life gets busy.<br/><em>We make it</em><br/>a little easier.</h1><p>Home help, health, learning and more — all in one trusted place.</p><div className="auth-orbit"><span>🧹</span><span>🩺</span><span>📚</span><span>🔧</span><div className="orbit-core"><Sparkles size={32}/></div></div></div><div className="auth-foot">SAHULAT PLATFORM · PAKISTAN</div></div>
    <div className="auth-right"><div className="auth-card"><div className="eyebrow">WELCOME TO SAHULAT</div><h2>{isRegister?"Create your account":"Good to see you again."}</h2><p className="muted">{isRegister?"A few details and you're good to go.":"Sign in to pick up where you left off."}</p>
      <form onSubmit={submit} className="form-stack">{isRegister&&<><label>Full name<input name="name" value={form.name} onChange={change} placeholder="e.g. Ayesha Khan" required/></label><label>Phone number<input name="phone" value={form.phone} onChange={change} placeholder="+92 3xx xxxxxxx"/></label><label>Account type<select name="role" value={form.role} onChange={change}><option>Customer</option><option>Provider</option><option>Admin</option></select></label>{form.role==="Admin"&&<label>Admin invite code<input name="inviteCode" value={form.inviteCode} onChange={change} required/></label>}</>}
      <label>Email address<input type="email" name="email" value={form.email} onChange={change} placeholder="you@example.com" required/></label><label>Password<input type="password" name="password" value={form.password} onChange={change} placeholder="At least 8 characters" minLength={isRegister?8:1} required/></label>
      {error&&<div className="error-box">{error}</div>}<button className="btn btn-primary btn-full" disabled={busy}>{busy?"Please wait…":isRegister?"Create account":"Sign in"} <ArrowRight size={17}/></button></form>
      <div className="auth-switch">{isRegister?"Already have an account?":"New to Sahulat?"} <Link to={isRegister?"/login":"/register"}>{isRegister?"Sign in":"Create account"}</Link></div>
      <div className="auth-note">By continuing, you agree to use Sahulat responsibly. Wallet payments are simulated for this demo.</div>
    </div></div></div>;
}
