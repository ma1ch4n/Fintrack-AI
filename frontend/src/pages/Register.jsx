import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Wallet, ShieldCheck, AreaChart, User, Mail, Lock, DollarSign, Loader2, ArrowRight } from 'lucide-react';
import logo from '../assets/fintracklogo.png';

const Register = () => {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [fullname, setFullname] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [monthlyIncome, setMonthlyIncome] = useState('');
  const [currency, setCurrency] = useState('USD');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!fullname || !email || !password) {
      setError('Please fill in all required fields');
      return;
    }
    if (password.length < 8) {
      setError('Password must be at least 8 characters long');
      return;
    }
    setError('');
    setLoading(true);

    try {
      await register({
        fullname,
        email,
        password,
        monthlyIncome: monthlyIncome ? parseFloat(monthlyIncome) : 0,
        currency,
        timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC'
      });
      navigate('/daily'); // Redirect to daily instead of dashboard
    } catch (err) {
      setError(err.message || 'Registration failed. Try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-bg-dark text-text-primary flex items-center justify-center p-4">
      {/* Glow backgrounds */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[350px] h-[350px] bg-primary/5 rounded-full blur-[100px] pointer-events-none" />

      <div className="bg-bg-card rounded-2xl shadow-neon border border-zinc-900 max-w-4xl w-full grid md:grid-cols-2 overflow-hidden min-h-[550px] relative z-10">
        {/* Left Column: Brand & Features (Desktop Only) */}
        <div className="hidden md:flex flex-col justify-between bg-zinc-950 p-12 text-white relative border-r border-zinc-900 bg-grid-green">
          <div className="relative z-10 flex items-center gap-2">
            <img src={logo} alt="FinTrack AI Logo" className="h-8 w-auto object-contain" />
            <span className="font-bold text-xl tracking-tight">FinTrack <span className="text-primary">AI</span></span>
          </div>

          <div className="relative z-10 space-y-6 my-auto">
            <h1 className="text-3xl font-extrabold leading-tight">
              Create Your Free Financial Dashboard.
            </h1>
            <p className="text-text-secondary text-xs leading-relaxed">
              Start managing your cash accounts, transactions, categorization, and savings targets in less than two minutes.
            </p>
            <div className="space-y-3 pt-4">
              <div className="flex items-center gap-3">
                <span className="p-1 rounded-md bg-green-500/10 text-primary border border-green-500/20">
                  <ShieldCheck size={16} />
                </span>
                <span className="text-xs font-semibold text-gray-300">Private & Secured Database</span>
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

        {/* Right Column: Registration Form */}
        <div className="flex flex-col justify-center p-8 md:p-12 overflow-y-auto">
          <div className="mb-6">
            <h2 className="text-2xl font-bold text-white">Get Started</h2>
            <p className="text-sm text-text-secondary mt-1">Create your personal portfolio tracking account</p>
          </div>

          {error && (
            <div className="mb-4 p-3 rounded-lg bg-red-950/20 border border-red-900/30 text-xs text-red-400 font-medium animate-fade-in">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-3">
            {/* Fullname field */}
            <div className="space-y-1">
              <label htmlFor="fullname" className="text-xs font-semibold text-gray-300">
                Full Name <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500">
                  <User size={16} />
                </span>
                <input
                  type="text"
                  id="fullname"
                  value={fullname}
                  onChange={(e) => setFullname(e.target.value)}
                  placeholder="John Doe"
                  className="w-full text-xs border border-zinc-850 rounded-lg pl-10 pr-4 py-2.5 outline-hidden focus:border-primary text-white transition-all bg-zinc-900 focus:bg-zinc-950"
                  required
                />
              </div>
            </div>

            {/* Email field */}
            <div className="space-y-1">
              <label htmlFor="email" className="text-xs font-semibold text-gray-300">
                Email Address <span className="text-red-500">*</span>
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
              <label htmlFor="password" className="text-xs font-semibold text-gray-300">
                Password <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500">
                  <Lock size={16} />
                </span>
                <input
                  type="password"
                  id="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="At least 8 characters"
                  className="w-full text-xs border border-zinc-850 rounded-lg pl-10 pr-4 py-2.5 outline-hidden focus:border-primary text-white transition-all bg-zinc-900 focus:bg-zinc-950"
                  required
                />
              </div>
            </div>

            {/* Income and Currency (Grid) */}
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label htmlFor="income" className="text-xs font-semibold text-gray-300">
                  Monthly Income
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500">
                    <DollarSign size={14} />
                  </span>
                  <input
                    type="number"
                    id="income"
                    value={monthlyIncome}
                    onChange={(e) => setMonthlyIncome(e.target.value)}
                    placeholder="5000"
                    className="w-full text-xs border border-zinc-850 rounded-lg pl-8 pr-4 py-2.5 outline-hidden focus:border-primary text-white transition-all bg-zinc-900 focus:bg-zinc-950"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label htmlFor="currency" className="text-xs font-semibold text-gray-300">
                  Currency
                </label>
                <select
                  id="currency"
                  value={currency}
                  onChange={(e) => setCurrency(e.target.value)}
                  className="w-full text-xs border border-zinc-850 rounded-lg px-3 py-2.5 outline-hidden focus:border-primary text-white transition-all bg-zinc-900 focus:bg-zinc-950"
                >
                  <option value="USD">USD ($)</option>
                  <option value="PHP">PHP (₱)</option>
                  <option value="EUR">EUR (€)</option>
                  <option value="GBP">GBP (£)</option>
                </select>
              </div>
            </div>

            {/* Submit button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-primary hover:bg-primary-hover text-bg-dark text-xs font-extrabold py-2.5 rounded-lg flex items-center justify-center gap-2 cursor-pointer shadow-neon hover:shadow-neon-glow hover:scale-[1.01] transition-all mt-4 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? (
                <>
                  <Loader2 size={16} className="animate-spin" />
                  <span>Creating account...</span>
                </>
              ) : (
                <>
                  <span>Create Account</span>
                  <ArrowRight size={16} />
                </>
              )}
            </button>
          </form>

          <p className="text-xs text-text-secondary text-center mt-6">
            Already have an account?{' '}
            <Link
              to="/login"
              className="font-bold text-primary hover:text-primary-hover transition-colors"
            >
              Sign In
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Register;
