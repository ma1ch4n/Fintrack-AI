import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import {
  TrendingUp,
  TrendingDown,
  DollarSign,
  ArrowUpRight,
  ArrowDownRight,
  PiggyBank,
  Wallet,
  Calendar,
  AlertCircle
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  PieChart,
  Pie,
  Cell
} from 'recharts';

const Dashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  // Currency helper
  const formatMoney = (amount) => {
    const symbol = user?.currency === 'PHP' ? '₱' : '$';
    return `${symbol}${amount.toLocaleString('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    })}`;
  };

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        const response = await api.get('/dashboard');
        if (response.data.status === 'success') {
          setStats(response.data.data);
        }
      } catch (err) {
        console.warn('Backend API offline, loading mock data.');
        setStats({
          currentBalance: 12450.80,
          monthlyIncome: 6500.00,
          monthlyExpenses: 2840.20,
          totalSavings: 4500.00,
          balanceChange: 12.5,
          incomeChange: 8.2,
          expenseChange: -4.3,
          savingsChange: 15.0,
          spendingTrend: [
            { month: 'Jan', income: 5000, expenses: 2100 },
            { month: 'Feb', income: 5000, expenses: 2400 },
            { month: 'Mar', income: 5500, expenses: 1900 },
            { month: 'Apr', income: 6000, expenses: 3100 },
            { month: 'May', income: 6000, expenses: 2500 },
            { month: 'Jun', income: 6500, expenses: 2840 }
          ],
          categories: [
            { name: 'Food & Dining', value: 850, color: '#22C55E' },
            { name: 'Rent & Housing', value: 1200, color: '#15803D' },
            { name: 'Utilities', value: 340, color: '#4ADE80' },
            { name: 'Entertainment', value: 250, color: '#86EFAC' },
            { name: 'Transportation', value: 200, color: '#166534' }
          ],
          recentTransactions: [
            { id: 1, merchant: 'Netflix', category: 'Entertainment', amount: 15.99, type: 'expense', date: '2026-07-03' },
            { id: 2, merchant: 'Starbucks', category: 'Food & Dining', amount: 6.50, type: 'expense', date: '2026-07-02' },
            { id: 3, merchant: 'Salary Payroll', category: 'Income', amount: 3250.00, type: 'income', date: '2026-06-30' },
            { id: 4, merchant: 'Apartment Rent', category: 'Rent & Housing', amount: 1200.00, type: 'expense', date: '2026-06-28' },
            { id: 5, merchant: 'Chevron Gas', category: 'Transportation', amount: 45.00, type: 'expense', date: '2026-06-25' }
          ],
          upcomingBills: [
            { id: 1, title: 'Electricity Utility', amount: 145.00, dueDate: '2026-07-10', paid: false },
            { id: 2, title: 'AWS Cloud Hosting', amount: 84.50, dueDate: '2026-07-15', paid: false },
            { id: 3, title: 'Internet Fiber', amount: 60.00, dueDate: '2026-07-18', paid: false }
          ]
        });
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        {/* Top cards loading */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-32 bg-zinc-900 border border-zinc-800 rounded-xl" />
          ))}
        </div>
        {/* Charts loading */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 h-96 bg-zinc-900 border border-zinc-800 rounded-xl" />
          <div className="h-96 bg-zinc-900 border border-zinc-800 rounded-xl" />
        </div>
      </div>
    );
  }

  const summaryCards = [
    {
      title: 'Current Balance',
      value: formatMoney(stats.currentBalance),
      icon: Wallet,
      change: stats.balanceChange,
      color: 'text-primary bg-primary/10 border-primary/20'
    },
    {
      title: 'Monthly Income',
      value: formatMoney(stats.monthlyIncome),
      icon: TrendingUp,
      change: stats.incomeChange,
      color: 'text-green-400 bg-green-500/10 border-green-500/20'
    },
    {
      title: 'Monthly Expenses',
      value: formatMoney(stats.monthlyExpenses),
      icon: TrendingDown,
      change: stats.expenseChange,
      color: 'text-red-400 bg-red-500/10 border-red-500/20'
    },
    {
      title: 'Total Savings',
      value: formatMoney(stats.totalSavings),
      icon: PiggyBank,
      change: stats.savingsChange,
      color: 'text-blue-400 bg-blue-500/10 border-blue-500/20'
    }
  ];

  return (
    <div className="space-y-6">
      {/* Title */}
      <div>
        <h1 className="text-2xl font-bold text-white">Dashboard</h1>
        <p className="text-sm text-text-secondary mt-1">
          Welcome back, {user?.fullname || 'User'}. Here is your financial overview.
        </p>
      </div>

      {/* Summary Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {summaryCards.map((card) => {
          const isPositive = card.change >= 0;
          return (
            <div
              key={card.title}
              className="bg-bg-card border border-zinc-900 rounded-xl p-6 shadow-neon hover:border-primary/30 transition-all flex items-center justify-between bg-grid-white"
            >
              <div className="space-y-2">
                <p className="text-[10px] font-bold text-text-secondary uppercase tracking-wider">
                  {card.title}
                </p>
                <p className="text-2xl font-bold text-white">{card.value}</p>
                <div className="flex items-center gap-1">
                  <span
                    className={`flex items-center text-xs font-bold ${
                      isPositive ? 'text-green-400' : 'text-red-400'
                    }`}
                  >
                    {isPositive ? <ArrowUpRight size={14} /> : <ArrowDownRight size={14} />}
                    {Math.abs(card.change)}%
                  </span>
                  <span className="text-[9px] text-zinc-500 font-semibold uppercase">vs last month</span>
                </div>
              </div>
              <div className={`p-3.5 rounded-xl border ${card.color}`}>
                <card.icon size={22} />
              </div>
            </div>
          );
        })}
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Spending Trend */}
        <div className="lg:col-span-2 bg-bg-card border border-zinc-900 rounded-xl p-6 shadow-neon bg-grid-white">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xs font-bold text-white uppercase tracking-wider">
              Income vs Expenses
            </h2>
            <div className="flex items-center gap-3 text-[10px] font-bold text-text-secondary uppercase">
              <span className="flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-primary" /> Income
              </span>
              <span className="flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-zinc-600" /> Expenses
              </span>
            </div>
          </div>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats.spendingTrend} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <XAxis dataKey="month" tickLine={false} axisLine={false} tick={{ fontSize: 11, fill: '#64748B' }} />
                <YAxis tickLine={false} axisLine={false} tick={{ fontSize: 11, fill: '#64748B' }} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#090B0E', borderColor: '#1E2330', borderRadius: '8px' }}
                  labelStyle={{ color: '#F8FAFC', fontWeight: 'bold' }}
                />
                <Bar dataKey="income" fill="#22C55E" radius={[4, 4, 0, 0]} />
                <Bar dataKey="expenses" fill="#475569" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Expenses by Category */}
        <div className="bg-bg-card border border-zinc-900 rounded-xl p-6 shadow-neon bg-grid-white">
          <h2 className="text-xs font-bold text-white uppercase tracking-wider mb-6">
            Expenses Categories
          </h2>
          <div className="h-44 relative flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={stats.categories}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={4}
                  dataKey="value"
                >
                  {stats.categories.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
            <div className="absolute text-center">
              <p className="text-2xl font-bold text-white">100%</p>
              <p className="text-[9px] text-primary font-bold uppercase tracking-wider">Tracked</p>
            </div>
          </div>
          {/* Legend */}
          <div className="mt-4 space-y-2 overflow-y-auto max-h-24">
            {stats.categories.map((category) => (
              <div key={category.name} className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full" style={{ backgroundColor: category.color }} />
                  <span className="text-gray-300 font-medium">{category.name}</span>
                </div>
                <span className="font-bold text-white">{formatMoney(category.value)}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Table & Bills section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Transactions */}
        <div className="lg:col-span-2 bg-bg-card border border-zinc-900 rounded-xl p-6 shadow-neon bg-grid-white">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xs font-bold text-white uppercase tracking-wider">
              Recent Transactions
            </h2>
            <a
              href="/transactions"
              className="text-xs font-semibold text-primary hover:text-primary-hover transition-colors"
            >
              View all
            </a>
          </div>
          <div className="space-y-4">
            {stats.recentTransactions.map((tx) => (
              <div key={tx.id} className="flex items-center justify-between pb-3 border-b border-zinc-900 last:border-b-0 last:pb-0">
                <div className="flex items-center gap-3">
                  <div
                    className={`w-9 h-9 rounded-lg flex items-center justify-center font-bold text-xs border ${
                      tx.type === 'income'
                        ? 'bg-green-500/10 text-primary border-green-500/20'
                        : 'bg-red-500/10 text-red-400 border-red-500/20'
                    }`}
                  >
                    {tx.merchant.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-white">{tx.merchant}</p>
                    <p className="text-[10px] text-text-secondary font-medium uppercase tracking-wide">
                      {tx.category} • {tx.date}
                    </p>
                  </div>
                </div>
                <span
                  className={`text-sm font-bold ${
                    tx.type === 'income' ? 'text-green-400' : 'text-white'
                  }`}
                >
                  {tx.type === 'income' ? '+' : '-'}{formatMoney(tx.amount)}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Upcoming Bills */}
        <div className="bg-bg-card border border-zinc-900 rounded-xl p-6 shadow-neon bg-grid-white flex flex-col justify-between">
          <div>
            <h2 className="text-xs font-bold text-white uppercase tracking-wider mb-6">
              Upcoming Bills
            </h2>
            <div className="space-y-4">
              {stats.upcomingBills.map((bill) => (
                <div key={bill.id} className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-zinc-900 text-gray-400 border border-zinc-850">
                      <Calendar size={16} />
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-white">{bill.title}</p>
                      <p className="text-[10px] text-text-secondary font-medium">Due: {bill.dueDate}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-xs font-bold text-white">{formatMoney(bill.amount)}</p>
                    <span className="inline-block text-[9px] font-bold px-1.5 py-0.5 rounded-full bg-amber-500/10 text-amber-400 border border-amber-500/20 mt-1">
                      Pending
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className="pt-6 mt-6 border-t border-zinc-900 flex items-center gap-2 text-xs text-text-secondary">
            <AlertCircle size={14} className="text-amber-400" />
            <span>You have 3 bills due in the next 14 days.</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
