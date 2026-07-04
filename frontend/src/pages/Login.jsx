import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Wallet, ShieldCheck, AreaChart, Mail, Lock, Loader2, ArrowRight } from 'lucide-react';
import logo from '../assets/fintracklogo.png';

const Login = () => {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) {
      setError('Please fill in all fields');
      return;
    }
    setError('');
    setLoading(true);

    try {
      await login(email, password);
      navigate('/daily'); // Redirect to daily instead of dashboard
    } catch (err) {
      setError(err.message || 'Incorrect email or password');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-bg-dark text-text-primary flex items-center justify-center p-4">
      {/* Glow backgrounds */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[350px] h-[350px] bg-primary/5 rounded-full blur-[100px] pointer-events-none" />

      <div className="bg-bg-card rounded-2xl shadow-neon border border-zinc-900 max-w-4xl w-full grid md:grid-cols-2 overflow-hidden min-h-[500px] relative z-10">
        {/* Left Column: Brand & Features (Desktop Only) */}
        <div className="hidden md:flex flex-col justify-between bg-zinc-950 p-12 text-white relative border-r border-zinc-900 bg-grid-green">
          <div className="relative z-10 flex items-center gap-2">
            <img src={logo} alt="FinTrack AI Logo" className="h-8 w-auto object-contain" />
            <span className="font-bold text-xl tracking-tight">FinTrack <span className="text-primary">AI</span></span>
          </div>

          <div className="relative z-10 space-y-6 my-auto">
            <h1 className="text-3xl font-extrabold leading-tight">
              Master Your Money with Smart Intelligence.
            </h1>
            <p className="text-text-secondary text-xs leading-relaxed">
              Track spending, build budgets, set savings goals, and visualize your financial stats all in one elegant, secure interface.
            </p>
            <div className="space-y-3 pt-4">
              <div className="flex items-center gap-3">
                <span className="p-1 rounded-md bg-green-500/10 text-primary border border-green-500/20">
                  <ShieldCheck size={16} />
                </span>
                <span className="text-xs font-semibold text-gray-300">Bank-Grade JWT Protection</span>
              </div>
              <div className="flex items-center gap-3">
                <span className="p-1 rounded-md bg-green-500/10 text-primary border border-green-500/20">
                  <AreaChart size={16} />
                </span>
                <span className="text-xs font-semibold text-gray-300">Detailed Spending Statistics</span>
              </div>
              <div className="flex items-center gap-3">
                <span className="p-1 rounded-md bg-green-500/10 text-primary border border-green-500/20">
                  <Wallet size={16} />
                </span>
                <span className="text-xs font-semibold text-gray-300">Multi-Account Cash Tracking</span>
              </div>
            </div>
          </div>

          <div className="relative z-10 text-[10px] text-gray-600 font-medium">
            &copy; 2026 FinTrack AI Portfolio Project.
          </div>
        </div>

        {/* Right Column: Authentication Form */}
        <div className="flex flex-col justify-center p-8 md:p-12">
          <div className="mb-8">
            <h2 className="text-2xl font-bold text-white">Welcome back</h2>
            <p className="text-sm text-text-secondary mt-1">Please enter your credentials to login</p>
          </div>

          {error && (
            <div className="mb-6 p-4 rounded-lg bg-red-950/20 border border-red-900/30 text-sm text-red-400 font-medium">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Email field */}
            <div className="space-y-1">
              <label htmlFor="email" className="text-xs font-semibold text-gray-300">
                Email Address
              </label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500">
                  <Mail size={16} />
                </span>
                <input
                  type="email"
                  id="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="johndoe@example.com"
                  className="w-full text-xs border border-zinc-850 rounded-lg pl-10 pr-4 py-2.5 outline-hidden focus:border-primary text-white transition-all bg-zinc-900 focus:bg-zinc-950"
                  required
                />
              </div>
            </div>

            {/* Password field */}
            <div className="space-y-1">
              <div className="flex justify-between items-center">
                <label htmlFor="password" className="text-xs font-semibold text-gray-300">
                  Password
                </label>
                <Link
                  to="/forgot-password"
                  className="text-xs font-semibold text-primary hover:text-primary-hover transition-colors"
                >
                  Forgot password?
                </Link>
              </div>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500">
                  <Lock size={16} />
                </span>
                <input
                  type="password"
                  id="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full text-xs border border-zinc-850 rounded-lg pl-10 pr-4 py-2.5 outline-hidden focus:border-primary text-white transition-all bg-zinc-900 focus:bg-zinc-950"
                  required
                />
              </div>
            </div>

            {/* Submit button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-primary hover:bg-primary-hover text-bg-dark text-xs font-extrabold py-2.5 rounded-lg flex items-center justify-center gap-2 cursor-pointer shadow-neon hover:shadow-neon-glow hover:scale-[1.01] transition-all mt-6 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? (
                <>
                  <Loader2 size={16} className="animate-spin" />
                  <span>Logging in...</span>
                </>
              ) : (
                <>
                  <span>Sign In</span>
                  <ArrowRight size={16} />
                </>
              )}
            </button>
          </form>

          <p className="text-xs text-text-secondary text-center mt-8">
            Don't have an account?{' '}
            <Link
              to="/register"
              className="font-bold text-primary hover:text-primary-hover transition-colors"
            >
              Sign up free
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;
