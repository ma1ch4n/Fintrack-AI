import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import {
  Wallet,
  Coins,
  TrendingDown,
  Trash2,
  Loader2,
  Calendar,
  AlertTriangle,
  FileText,
  CheckCircle,
  Plus
} from 'lucide-react';

const Daily = () => {
  const { user } = useAuth();
  const isTaglish = user?.language === 'taglish';

  // State values
  const [totalSpent, setTotalSpent] = useState(0);
  const [dailyLimit, setDailyLimit] = useState(0);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitLoading, setSubmitLoading] = useState(false);

  // Form states
  const [amount, setAmount] = useState('');
  const [note, setNote] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('Food');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Big category shortcuts
  const categories = [
    { name: 'Food', icon: '🍲', label: isTaglish ? 'Pagkain' : 'Food' },
    { name: 'Transpo', icon: '🚲', label: isTaglish ? 'Transpo' : 'Transpo' },
    { name: 'Shopping', icon: '🛍️', label: isTaglish ? 'Shopping' : 'Shopping' },
    { name: 'Bills', icon: '⚡', label: isTaglish ? 'Bills/Bayarin' : 'Bills' },
    { name: 'Utang Payment', icon: '💸', label: isTaglish ? 'Pambayad Utang' : 'Utang Pay' },
    { name: 'Others', icon: '🏷️', label: isTaglish ? 'Iba pa' : 'Others' }
  ];

  const formatMoney = (val) => {
    const symbol = user?.currency === 'PHP' ? '₱' : '$';
    return `${symbol}${parseFloat(val).toLocaleString('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    })}`;
  };

  const fetchDailySummary = async () => {
    try {
      setLoading(true);
      const response = await api.get('/daily-summary');
      if (response.data.status === 'success') {
        const { totalSpent, dailyLimit } = response.data.data;
        setTotalSpent(totalSpent);
        setDailyLimit(dailyLimit);
      }
      
      const txResponse = await api.get('/transactions');
      if (txResponse.data.status === 'success') {
        // Filter only today's transactions
        const todayStr = new Date().toISOString().split('T')[0];
        const todayTxs = txResponse.data.data.transactions.filter(t => 
          t.transactionDate.startsWith(todayStr)
        );
        setTransactions(todayTxs);
      }
    } catch (err) {
      console.warn('API summary offline, loading mock totals.');
      setTotalSpent(350);
      setDailyLimit(user?.dailyLimit || 500);
      setTransactions([
        { _id: 't1', merchant: 'Food Category', notes: 'Tanghalian sa Karinderya', amount: 120, transactionType: 'expense', transactionDate: new Date().toISOString() },
        { _id: 't2', merchant: 'Transpo Category', notes: 'Jeepney ride to office', amount: 30, transactionType: 'expense', transactionDate: new Date().toISOString() },
        { _id: 't3', merchant: 'Shopping Category', notes: 'Groceries store', amount: 200, transactionType: 'expense', transactionDate: new Date().toISOString() }
      ]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDailySummary();
  }, []);

  const handleQuickAddSubmit = async (e) => {
    e.preventDefault();
    if (!amount || parseFloat(amount) <= 0) {
      setError(isTaglish ? 'Ilagay ang tamang halaga.' : 'Please enter a valid amount.');
      return;
    }

    setError('');
    setSuccess('');
    setSubmitLoading(true);

    try {
      const response = await api.post('/transactions/quick', {
        amount: parseFloat(amount),
        categoryName: selectedCategory,
        note: note
      });

      if (response.data.status === 'success') {
        setSuccess(isTaglish ? 'Galing! Nailista na ang gastos.' : 'Logged successfully!');
        setAmount('');
        setNote('');
        fetchDailySummary();
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Logging failed. Try again.');
    } finally {
      setSubmitLoading(false);
    }
  };

  const handleDeleteTransaction = async (txId) => {
    try {
      const response = await api.delete(`/transactions/${txId}`);
      if (response.data.status === 'success') {
        fetchDailySummary();
      }
    } catch (err) {
      setError(isTaglish ? 'Failed burahin ang transaksyon.' : 'Failed to delete transaction.');
    }
  };

  const remainingLimit = dailyLimit - totalSpent;
  const progressPercent = Math.min((totalSpent / (dailyLimit || 1)) * 100, 100);

  return (
    <div className="space-y-6 animate-slide-up">
      {/* Top Header Panel */}
      <div className="bg-bg-card border border-zinc-900 rounded-2xl p-6 shadow-neon bg-grid-white">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">
              {isTaglish ? 'LISTA SA ARAW NA ITO' : 'DAILY GASTOS LISTA'}
            </span>
            <h1 className="text-3xl font-extrabold text-white mt-1">
              {isTaglish ? 'Magkano ang nagastos mo ngayon?' : 'Spent Today'}
            </h1>
          </div>
          <div className="text-right">
            <p className="text-sm font-semibold text-text-secondary">
              {isTaglish ? 'Kabuuhang nagastos ngayong araw:' : 'Total logged today:'}
            </p>
            <p className="text-4xl font-extrabold text-primary tracking-tight mt-1">
              {formatMoney(totalSpent)}
            </p>
          </div>
        </div>

        {/* Limit progress tracker */}
        {dailyLimit > 0 && (
          <div className="mt-6 pt-6 border-t border-zinc-900 space-y-2">
            <div className="flex items-center justify-between text-xs font-bold">
              <span className="text-text-secondary">
                {isTaglish ? 'Natitirang Daily Limit:' : 'Remaining Daily Limit:'}
              </span>
              <span className={remainingLimit < 0 ? 'text-red-400' : 'text-primary'}>
                {formatMoney(remainingLimit)} / {formatMoney(dailyLimit)}
              </span>
            </div>
            <div className="w-full h-2.5 bg-zinc-950 rounded-full overflow-hidden border border-zinc-900">
              <div
                className={`h-full transition-all duration-300 ${
                  remainingLimit < 0 ? 'bg-red-500' : 'bg-primary'
                }`}
                style={{ width: `${progressPercent}%` }}
              />
            </div>
            {remainingLimit < 0 && (
              <div className="flex items-center gap-1.5 text-[10px] text-red-400 font-semibold uppercase pt-1">
                <AlertTriangle size={12} />
                <span>{isTaglish ? 'Naku! Lagpas ka na sa iyong daily limit ngayon!' : 'Warning: You have exceeded your daily limit!'}</span>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Main Grid: Add Logger & Today's Logs */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Form: Logger Pad */}
        <div className="lg:col-span-2 bg-bg-card border border-zinc-900 rounded-2xl p-6 shadow-neon bg-grid-white">
          <h2 className="text-xs font-bold text-white uppercase tracking-wider mb-6 flex items-center gap-2">
            <Coins className="text-primary" size={16} />
            <span>{isTaglish ? 'Mabilisang Lista' : 'Quick Logger'}</span>
          </h2>

          {error && (
            <div className="mb-4 p-3 rounded-lg bg-red-950/20 border border-red-900/30 text-xs text-red-400 font-medium">
              {error}
            </div>
          )}
          {success && (
            <div className="mb-4 p-3 rounded-lg bg-green-950/20 border border-green-900/30 text-xs text-primary font-medium flex items-center gap-2">
              <CheckCircle size={14} />
              <span>{success}</span>
            </div>
          )}

          <form onSubmit={handleQuickAddSubmit} className="space-y-6">
            {/* Amount input */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-gray-300">
                {isTaglish ? 'Magkano ang nagastos? (₱)' : 'Enter Spent Amount'}
              </label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-2xl font-bold text-zinc-600">
                  {user?.currency === 'PHP' ? '₱' : '$'}
                </span>
                <input
                  type="number"
                  step="0.01"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="0.00"
                  className="w-full bg-zinc-900 text-3xl font-extrabold border border-zinc-850 rounded-xl pl-12 pr-4 py-4 outline-hidden focus:border-primary focus:bg-zinc-950 text-white tracking-tight"
                  required
                />
              </div>
            </div>

            {/* Category selection grid */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-gray-300">
                {isTaglish ? 'Pumili ng Category' : 'Select Category'}
              </label>
              <div className="grid grid-cols-3 sm:grid-cols-6 gap-3">
                {categories.map((cat) => (
                  <button
                    key={cat.name}
                    type="button"
                    onClick={() => setSelectedCategory(cat.name)}
                    className={`p-3 rounded-xl border flex flex-col items-center justify-center gap-2 cursor-pointer transition-all ${
                      selectedCategory === cat.name
                        ? 'border-primary bg-primary/10 shadow-neon text-white'
                        : 'border-zinc-850 bg-zinc-950/30 text-zinc-400 hover:border-zinc-800'
                    }`}
                  >
                    <span className="text-2xl">{cat.icon}</span>
                    <span className="text-[9px] font-bold text-center uppercase tracking-tight truncate w-full">
                      {cat.label}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Note input */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-gray-300">
                {isTaglish ? 'Maikling detalye / Note' : 'Short Note'}
              </label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500">
                  <FileText size={16} />
                </span>
                <input
                  type="text"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder={isTaglish ? 'Hal. Pananghalian sa McDo, Jeep pamasahe' : 'e.g. Starbucks, Jeep fare'}
                  className="w-full bg-zinc-900 text-xs border border-zinc-850 rounded-lg pl-10 pr-4 py-2.5 outline-hidden focus:border-primary focus:bg-zinc-950 text-white"
                />
              </div>
            </div>

            {/* Button */}
            <button
              type="submit"
              disabled={submitLoading}
              className="w-full bg-primary hover:bg-primary-hover text-bg-dark text-xs font-extrabold py-3.5 rounded-xl flex items-center justify-center gap-2 cursor-pointer shadow-neon hover:shadow-neon-glow hover:scale-[1.01] transition-all"
            >
              {submitLoading ? (
                <>
                  <Loader2 size={16} className="animate-spin" />
                  <span>{isTaglish ? 'Inililista na...' : 'Logging...'}</span>
                </>
              ) : (
                <>
                  <Plus size={16} />
                  <span>{isTaglish ? 'I-LIST NA ANG GASTOS!' : 'LOG EXPENSE'}</span>
                </>
              )}
            </button>
          </form>
        </div>

        {/* Right Section: Today's Timeline */}
        <div className="bg-bg-card border border-zinc-900 rounded-2xl p-6 shadow-neon bg-grid-white flex flex-col justify-between">
          <div>
            <h2 className="text-xs font-bold text-white uppercase tracking-wider mb-6 flex items-center gap-2">
              <Calendar className="text-primary" size={16} />
              <span>{isTaglish ? 'Lista Ngayong Araw' : 'Logged Today'}</span>
            </h2>

            {loading ? (
              <div className="space-y-3">
                {[...Array(3)].map((_, i) => (
                  <div key={i} className="h-12 bg-zinc-900 border border-zinc-800 rounded-lg animate-pulse" />
                ))}
              </div>
            ) : transactions.length === 0 ? (
              <div className="text-center py-12 text-zinc-500 space-y-2">
                <span className="text-3xl">📝</span>
                <p className="text-xs font-bold">
                  {isTaglish ? 'Wala ka pang gastos ngayong araw!' : 'No logged expenses today!'}
                </p>
                <p className="text-[10px]">
                  {isTaglish ? 'I-type ang halaga sa kaliwa para magsimula.' : 'Use the logging panel on the left to start.'}
                </p>
              </div>
            ) : (
              <div className="space-y-3 max-h-[350px] overflow-y-auto pr-1">
                {transactions.map((tx) => (
                  <div
                    key={tx._id}
                    className="flex items-center justify-between p-3 bg-zinc-950/40 border border-zinc-900 rounded-xl hover:border-red-500/20 group transition-all"
                  >
                    <div>
                      <p className="text-xs font-bold text-white">{tx.notes || tx.merchant}</p>
                      <p className="text-[9px] text-zinc-500 font-semibold uppercase tracking-wider mt-0.5">
                        {tx.categoryId?.name || 'General'} • {new Date(tx.transactionDate).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-xs font-extrabold text-white">
                        -{formatMoney(tx.amount)}
                      </span>
                      <button
                        onClick={() => handleDeleteTransaction(tx._id)}
                        className="text-zinc-600 hover:text-red-400 p-1 rounded-lg hover:bg-red-500/10 cursor-pointer transition-colors"
                        title="Delete log"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="pt-4 border-t border-zinc-900 mt-6 text-[10px] text-zinc-500 flex items-center gap-1.5">
            <CheckCircle size={12} className="text-primary" />
            <span>
              {isTaglish 
                ? 'Ang bawat bawas ay may roundup sa active Alkansya!' 
                : 'Every physical expense triggers Alkansya roundups.'}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Daily;
