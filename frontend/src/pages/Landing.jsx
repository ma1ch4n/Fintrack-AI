import React from 'react';
import { Link } from 'react-router-dom';
import {
  TrendingUp,
  ShieldCheck,
  AreaChart,
  Wallet,
  ArrowRight,
  PiggyBank,
  CheckCircle
} from 'lucide-react';
import logo from '../assets/fintracklogo.png';
import mockup from '../assets/dashboard_mockup.png';

const Landing = () => {
  return (
    <div className="min-h-screen bg-bg-dark text-text-primary flex flex-col selection:bg-primary selection:text-white">
      {/* Top Navbar */}
      <header className="border-b border-zinc-900 bg-bg-dark/80 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <img src={logo} alt="FinTrack AI" className="h-8 w-auto object-contain" />
            <span className="font-bold text-lg tracking-tight">FinTrack <span className="text-primary">AI</span></span>
          </div>

          <div className="flex items-center gap-4">
            <Link
              to="/login"
              className="text-xs font-semibold text-gray-400 hover:text-white transition-colors"
            >
              Sign In
            </Link>
            <Link
              to="/register"
              className="bg-primary hover:bg-primary-hover text-bg-dark text-xs font-bold px-4 py-2 rounded-lg shadow-neon transition-all"
            >
              Register Free
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative pt-20 pb-16 overflow-hidden bg-grid-white">
        {/* Glow gradients behind content */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-primary/5 rounded-full blur-[120px] pointer-events-none" />

        <div className="max-w-7xl mx-auto px-6 text-center space-y-8 relative z-10">
          <div className="inline-flex items-center gap-2 bg-zinc-900/60 border border-zinc-800 rounded-full px-3 py-1 text-[11px] font-bold text-primary tracking-wide uppercase">
            <CheckCircle size={12} /> Portfolio Edition v1.0
          </div>

          <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight max-w-3xl mx-auto leading-tight md:leading-none">
            Control Your Cash Flow with <span className="text-primary">AI-Powered</span> Precision.
          </h1>

          <p className="text-sm md:text-base text-text-secondary max-w-xl mx-auto leading-relaxed">
            The premium personal finance tracker built for developers. Seamlessly monitor accounts, configure budgets, track milestones, and analyze spending patterns.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
            <Link
              to="/register"
              className="flex items-center gap-2 bg-primary hover:bg-primary-hover text-bg-dark font-extrabold text-sm px-6 py-3 rounded-lg shadow-neon-glow hover:shadow-neon hover:scale-[1.02] transition-all cursor-pointer"
            >
              <span>Get Started Free</span>
              <ArrowRight size={16} />
            </Link>
            <Link
              to="/login"
              className="border border-zinc-800 hover:border-zinc-700 bg-zinc-950 text-white font-bold text-sm px-6 py-3 rounded-lg hover:bg-zinc-900 transition-all cursor-pointer"
            >
              Live Demo View
            </Link>
          </div>

          {/* Interactive Mockup Container */}
          <div className="max-w-4xl mx-auto pt-12 relative">
            <div className="absolute inset-0 bg-primary/10 rounded-2xl blur-xl -z-10" />
            <div className="border border-zinc-800 rounded-2xl overflow-hidden bg-bg-card p-2 shadow-2xl">
              <img
                src={mockup}
                alt="FinTrack Dashboard Mockup"
                className="w-full h-auto rounded-xl border border-zinc-800/50 shadow-neon"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Grid Features Section */}
      <section className="py-20 border-t border-zinc-900 bg-zinc-950/40 relative">
        <div className="max-w-7xl mx-auto px-6 space-y-12">
          <div className="text-center space-y-2">
            <h2 className="text-xs font-bold text-primary uppercase tracking-widest">Capabilities</h2>
            <p className="text-2xl md:text-3xl font-bold tracking-tight">Structured For Smart Budgeting</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Feature 1 */}
            <div className="bg-bg-card border border-zinc-900 rounded-xl p-8 space-y-4 hover:border-primary/50 transition-all bg-grid-white">
              <div className="p-3 bg-green-500/10 text-primary w-fit rounded-lg">
                <Wallet size={20} />
              </div>
              <h3 className="font-bold text-lg text-white">Multi-Account Management</h3>
              <p className="text-xs text-text-secondary leading-relaxed">
                Connect and manage multiple cash vaults, credit cards, or digital wallets like GCash and Maya. Monitor balances globally.
              </p>
            </div>

            {/* Feature 2 */}
            <div className="bg-bg-card border border-zinc-900 rounded-xl p-8 space-y-4 hover:border-primary/50 transition-all bg-grid-white">
              <div className="p-3 bg-green-500/10 text-primary w-fit rounded-lg">
                <AreaChart size={20} />
              </div>
              <h3 className="font-bold text-lg text-white">Detailed Spending Metrics</h3>
              <p className="text-xs text-text-secondary leading-relaxed">
                Visualize monthly categories, recurring bills, and savings goal progresses using interactive SVG charting vectors.
              </p>
            </div>

            {/* Feature 3 */}
            <div className="bg-bg-card border border-zinc-900 rounded-xl p-8 space-y-4 hover:border-primary/50 transition-all bg-grid-white">
              <div className="p-3 bg-green-500/10 text-primary w-fit rounded-lg">
                <ShieldCheck size={20} />
              </div>
              <h3 className="font-bold text-lg text-white">Secure Sessions (JWT)</h3>
              <p className="text-xs text-text-secondary leading-relaxed">
                Authenticated session locks signed cryptographically. Password data is securely salted and hashed in database buffers.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Footer */}
      <section className="py-16 border-t border-zinc-900 bg-bg-dark text-center space-y-6">
        <h2 className="text-2xl font-bold">Start Tracking Smarter Today</h2>
        <p className="text-xs text-text-secondary max-w-sm mx-auto">
          Create your free portfolio account now and experience premium budgeting dashboard flows.
        </p>
        <Link
          to="/register"
          className="inline-flex items-center gap-2 bg-primary hover:bg-primary-hover text-bg-dark font-extrabold text-xs px-6 py-2.5 rounded-lg shadow-neon transition-all"
        >
          <span>Register Account</span>
          <ArrowRight size={14} />
        </Link>
      </section>

      {/* Bottom Footer */}
      <footer className="border-t border-zinc-900 py-6 bg-zinc-950 text-center text-xs text-zinc-600">
        &copy; 2026 FinTrack AI. Designed and built as a full-stack portfolio application.
      </footer>
    </div>
  );
};

export default Landing;
