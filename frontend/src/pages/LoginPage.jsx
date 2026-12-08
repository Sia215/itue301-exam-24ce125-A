import { useState } from 'react';
import { ArrowRight, Check, Eye, EyeOff, LockKeyhole, Mail, PackageCheck, Radar, ShieldCheck, Truck, User } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function LoginPage() {
  const [mode, setMode] = useState('login'); // 'login' | 'register'
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('customer');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login, register } = useAuth();
  const navigate = useNavigate();

  const submit = async (event) => {
    event.preventDefault();
    setError('');
    if (mode === 'register' && !name.trim()) return setError('Enter your full name.');
    if (!email.trim() || !/^\S+@\S+\.\S+$/.test(email)) return setError('Enter a valid email address.');
    if (password.length < 6) return setError('Password must be at least 6 characters.');
    setLoading(true);
    try {
      let session;
      if (mode === 'login') {
        session = await login(email.trim(), password, role);
      } else {
        session = await register(name.trim(), email.trim(), password, role);
      }
      navigate(session.role === 'agent' ? '/agent' : '/my-parcels');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const toggle = () => { setMode(m => m === 'login' ? 'register' : 'login'); setError(''); };

  return <main className="login-layout">
    <section className="login-story">
      <div className="story-inner">
        <div className="story-brand"><span className="story-brand-icon"><PackageCheck size={23} /></span><span>swift<span>parcel</span></span></div>
        <div className="story-copy"><span className="eyebrow light">THE JOURNEY, MADE SIMPLE</span><h1>Your parcels.<br /><em>Always within reach.</em></h1><p>Book a pickup, follow every mile, and know exactly when your delivery arrives.</p></div>
        <div className="route-visual" aria-label="Illustration of a parcel moving between delivery hubs">
          <div className="route-sun" /><div className="route-line" /><span className="route-dot origin-dot" /><span className="route-dot destination-dot" />
          <div className="route-label label-origin"><strong>Origin hub</strong><small>Ready for dispatch</small></div><div className="route-label label-destination"><strong>On the way</strong><small>Moving with care</small></div>
          <div className="parcel-illustration"><PackageCheck size={45} strokeWidth={1.35} /></div>
          <div className="route-city city-left">MUMBAI</div><div className="route-city city-right">YOUR CITY</div>
        </div>
        <div className="trust-row"><div><span><ShieldCheck size={17} /></span><p><strong>Secure booking</strong><small>Your details stay safe</small></p></div><div><span><Radar size={17} /></span><p><strong>Live updates</strong><small>Know each milestone</small></p></div><div><span><Truck size={17} /></span><p><strong>Reliable delivery</strong><small>Handled with care</small></p></div></div>
        <span className="story-foot">BUILT AROUND EVERY DELIVERY</span>
      </div>
    </section>
    <section className="login-panel"><div className="login-form-wrap">
      <span className="eyebrow">{mode === 'login' ? 'WELCOME BACK' : 'GET STARTED'}</span>
      <h2>{mode === 'login' ? 'Sign in to SwiftParcel' : 'Create your account'}</h2>
      <p className="login-intro">{mode === 'login' ? 'Your next delivery is only a few steps away.' : 'Join SwiftParcel and start shipping today.'}</p>
      <form className="login-form" onSubmit={submit} noValidate>
        {mode === 'register' && <>
          <label htmlFor="fullname">Full name</label>
          <div className="input-with-icon" style={{ marginBottom: 17 }}><User size={18} /><input id="fullname" type="text" autoComplete="name" placeholder="Your full name" value={name} onChange={(e) => { setName(e.target.value); setError(''); }} /></div>
        </>}
        <label htmlFor="email">Email address</label>
        <div className="input-with-icon"><Mail size={18} /><input id="email" type="email" autoComplete="email" placeholder="you@example.com" value={email} onChange={(e) => { setEmail(e.target.value); setError(''); }} /></div>
        <div className="password-label"><label htmlFor="password">Password</label></div>
        <div className="input-with-icon"><LockKeyhole size={18} /><input id="password" type={showPassword ? 'text' : 'password'} autoComplete={mode === 'login' ? 'current-password' : 'new-password'} placeholder="At least 6 characters" value={password} onChange={(e) => { setPassword(e.target.value); setError(''); }} /><button type="button" className="reveal-button" aria-label={showPassword ? 'Hide password' : 'Show password'} onClick={() => setShowPassword(v => !v)}>{showPassword ? <EyeOff size={18} /> : <Eye size={18} />}</button></div>
        <label htmlFor="role-select">Account type</label>
        <select id="role-select" className="role-select" value={role} onChange={(e) => setRole(e.target.value)}>
          <option value="customer">Customer</option>
          <option value="agent">Delivery agent</option>
        </select>
        {error && <p className="form-error" role="alert">{error}</p>}
        <button className="button button-primary login-submit" type="submit" disabled={loading}>
          {loading ? 'Please wait…' : mode === 'login' ? 'Sign in' : 'Create account'} {!loading && <ArrowRight size={17} />}
        </button>
      </form>
      <p className="login-register">
        {mode === 'login' ? 'New to SwiftParcel?' : 'Already have an account?'}{' '}
        <button type="button" onClick={toggle}>{mode === 'login' ? 'Create an account' : 'Sign in'}</button>
      </p>
      <div className="login-secure"><Check size={15} /> Protected by SwiftParcel secure access</div>
    </div></section>
  </main>;
}
