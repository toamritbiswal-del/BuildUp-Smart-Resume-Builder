import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { loginUser } from '../../api/authApi';
import { Eye, EyeOff, Mail, Lock, User, Crown } from 'lucide-react';
import toast from 'react-hot-toast';
import Navbar from '../../components/Navbar/Navbar';

const DEMO_ACCOUNTS = [
  {
    label: 'Demo User (Basic)',
    email: 'demo@example.com',
    password: 'DemoUser@123',
    badge: 'Basic',
    icon: User,
  },
  {
    label: 'Demo User (Premium)',
    email: 'premium@example.com',
    password: 'DemoPro@123',
    badge: 'Premium',
    icon: Crown,
  },
];

export default function Login() {
  const [form, setForm] = useState({ email: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [demoLoadingEmail, setDemoLoadingEmail] = useState(null);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const performLogin = async (credentials) => {
    setLoading(true);
    try {
      const res = await loginUser(credentials);
      const { token, ...user } = res.data.response;
      login(user, token);
      toast.success('Welcome back!');
      navigate('/dashboard');
    } catch (err) {
      const data = err.response?.data;
      const msg = (typeof data?.errors === 'string' && data.errors) || data?.message || data?.error || 'Login failed. Please try again.';
      toast.error(msg);
    } finally {
      setLoading(false);
      setDemoLoadingEmail(null);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.email || !form.password) {
      toast.error('Please fill in all fields');
      return;
    }
    await performLogin(form);
  };

  const handleDemoLogin = async (account) => {
    const credentials = { email: account.email, password: account.password };
    setForm(credentials);
    setDemoLoadingEmail(account.email);
    await performLogin(credentials);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-beige via-cream to-sand/30">
      <Navbar />
      <div className="flex items-center justify-center px-4 py-16 min-h-[calc(100vh-64px)]">
        <div className="w-full max-w-md animate-slide-up">
          <div className="text-center mb-8">
            <h1 className="font-serif text-3xl font-bold text-espresso mb-2">Welcome back</h1>
            <p className="text-warm-gray">Sign in to continue building your resume</p>
          </div>

          <div className="card p-8">
            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="label">Email</label>
                <div className="relative">
                  <Mail size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-warm-gray" />
                  <input
                    type="email"
                    name="email"
                    value={form.email}
                    onChange={handleChange}
                    className="input-field pl-10"
                    placeholder="you@example.com"
                  />
                </div>
              </div>

              <div>
                <label className="label">Password</label>
                <div className="relative">
                  <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-warm-gray" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    name="password"
                    value={form.password}
                    onChange={handleChange}
                    className="input-field pl-10 pr-10"
                    placeholder="••••••••"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-warm-gray hover:text-brown transition-colors"
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="btn-primary w-full flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {loading ? (
                  <div className="w-5 h-5 border-2 border-cream/30 border-t-cream rounded-full animate-spin" />
                ) : (
                  'Sign In'
                )}
              </button>
            </form>

            <div className="mt-6 text-center space-y-2">
              <p className="text-sm text-warm-gray">
                Don't have an account?{' '}
                <Link to="/signup" className="text-brown font-medium hover:text-brown-dark transition-colors">
                  Sign up
                </Link>
              </p>
              <Link to="/verify-email" className="text-xs text-warm-gray hover:text-brown transition-colors">
                Didn't verify your email?
              </Link>
            </div>
          </div>

          {import.meta.env.DEV && (
            <div className="card p-5 mt-5 bg-beige/60 border-sand">
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-semibold uppercase tracking-wide text-brown-dark">
                  Quick Test Login
                </span>
                <span className="text-[11px] px-2 py-0.5 rounded-full bg-sand/70 text-brown-dark font-medium">
                  Dev Only
                </span>
              </div>
              <div className="space-y-2.5">
                {DEMO_ACCOUNTS.map((account) => {
                  const Icon = account.icon;
                  const isBusy = demoLoadingEmail === account.email;
                  return (
                    <button
                      key={account.email}
                      type="button"
                      disabled={loading}
                      onClick={() => handleDemoLogin(account)}
                      className="w-full flex items-center justify-between gap-3 p-3 rounded-lg bg-white border border-sand hover:border-brown transition-colors text-left disabled:opacity-60"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5 text-sm font-medium text-espresso">
                          <Icon size={14} className={account.badge === 'Premium' ? 'text-accent' : 'text-brown'} />
                          {account.label}
                        </div>
                        <p className="text-xs text-warm-gray truncate mt-0.5">
                          {account.email} · {account.password}
                        </p>
                      </div>
                      <span className="text-xs font-medium text-brown whitespace-nowrap">
                        {isBusy ? 'Signing in…' : 'Use →'}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
