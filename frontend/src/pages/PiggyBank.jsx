import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import {
  PiggyBank as PiggyIcon,
  Plus,
  Coins,
  ArrowUpRight,
  ArrowDownRight,
  Flame,
  X,
  Loader2,
  Trash,
  CheckCircle,
  HelpCircle
} from 'lucide-react';

const PiggyBank = () => {
  const { user } = useAuth();
  const isTaglish = user?.language === 'taglish';

  const [jars, setJars] = useState([]);
  const [accounts, setAccounts] = useState([]);
  const [loading, setLoading] = useState(true);

  // Modals state
  const [showAddModal, setShowAddModal] = useState(false);
  const [showDropModal, setShowDropModal] = useState(false);
  const [showWithdrawModal, setShowWithdrawModal] = useState(false);
  const [selectedJar, setSelectedJar] = useState(null);
  
  // Form states
  const [jarName, setJarName] = useState('');
  const [jarTarget, setJarTarget] = useState('');
  const [roundUpEnabled, setRoundUpEnabled] = useState(true);
  const [linkedAccountId, setLinkedAccountId] = useState('');
  const [dropAmount, setDropAmount] = useState('');
  const [dropAccountId, setDropAccountId] = useState('');
  const [withdrawAmount, setWithdrawAmount] = useState('');
  const [withdrawAccountId, setWithdrawAccountId] = useState('');

  const [actionLoading, setActionLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const formatMoney = (val) => {
    const symbol = user?.currency === 'PHP' ? '₱' : '$';
    return `${symbol}${parseFloat(val).toLocaleString('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    })}`;
  };

  const fetchJarsAndAccounts = async () => {
    try {
      setLoading(true);
      const jarResponse = await api.get('/piggy');
      if (jarResponse.data.status === 'success') {
        setJars(jarResponse.data.data.jars);
      }
      const accResponse = await api.get('/accounts');
      if (accResponse.data.status === 'success') {
        setAccounts(accResponse.data.data.accounts);
      }
    } catch (err) {
      console.warn('API jars offline, using mock jars.');
      setJars([
        { _id: 'j1', name: 'Emergency Fund', currentAmount: 4500, targetAmount: 10000, roundUpEnabled: true, isActive: true },
        { _id: 'j2', name: 'Gala sa Boracay', currentAmount: 1200, targetAmount: 5000, roundUpEnabled: false, isActive: true }
      ]);
      setAccounts([
        { _id: 'a1', accountName: 'Cash Wallet', balance: 1500 },
        { _id: 'a2', accountName: 'GCash', balance: 2500 }
      ]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchJarsAndAccounts();
  }, []);

  const handleCreateJar = async (e) => {
    e.preventDefault();
    if (!jarName) return;

    setError('');
    setActionLoading(true);

    try {
      const response = await api.post('/piggy', {
        name: jarName,
        targetAmount: jarTarget ? parseFloat(jarTarget) : 0,
        roundUpEnabled: roundUpEnabled,
        linkedAccount: linkedAccountId || undefined
      });

      if (response.data.status === 'success') {
        setShowAddModal(false);
        setJarName('');
        setJarTarget('');
        setLinkedAccountId('');
        fetchJarsAndAccounts();
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create savings jar.');
    } finally {
      setActionLoading(false);
    }
  };

  const handleDropCoin = async (e) => {
    e.preventDefault();
    if (!dropAmount || !dropAccountId || !selectedJar) return;

    setError('');
    setActionLoading(true);

    try {
      const response = await api.post('/piggy/drop', {
        jarId: selectedJar._id,
        accountId: dropAccountId,
        amount: parseFloat(dropAmount)
      });

      if (response.data.status === 'success') {
        setSuccess(isTaglish ? 'Kling! Hulog ang barya.' : 'Clink! Coins dropped.');
        setShowDropModal(false);
        setDropAmount('');
        setDropAccountId('');
        fetchJarsAndAccounts();
        setTimeout(() => setSuccess(''), 3000);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to drop coins.');
    } finally {
      setActionLoading(false);
    }
  };

  const handleWithdrawCoin = async (e) => {
    e.preventDefault();
    if (!withdrawAmount || !withdrawAccountId || !selectedJar) return;

    setError('');
    setActionLoading(true);

    try {
      const response = await api.post('/piggy/withdraw', {
        jarId: selectedJar._id,
        accountId: withdrawAccountId,
        amount: parseFloat(withdrawAmount)
      });

      if (response.data.status === 'success') {
        setSuccess(isTaglish ? 'Nakuha na ang pera sa alkansya.' : 'Savings withdrawn successfully.');
        setShowWithdrawModal(false);
        setWithdrawAmount('');
        setWithdrawAccountId('');
        fetchJarsAndAccounts();
        setTimeout(() => setSuccess(''), 3000);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to withdraw savings.');
    } finally {
      setActionLoading(false);
    }
  };

  const handleBreakJar = async (jarId) => {
    const isConfirmed = window.confirm(
      isTaglish 
        ? 'Sigurado ka ba? Babasagin natin ang alkansyang ito at ibabalik ang lahat ng ipon sa default account.' 
        : 'Are you sure you want to break this jar? All savings will be transferred back to your linked wallet.'
    );
    if (!isConfirmed) return;

    setError('');
    try {
      const response = await api.post(`/piggy/break/${jarId}`);
      if (response.data.status === 'success') {
        alert(
          isTaglish 
            ? `Basag! Naibalik na ang ${formatMoney(response.data.data.refundedAmount)} sa iyong default wallet.`
            : `Broken! Refunded ${formatMoney(response.data.data.refundedAmount)} to your account.`
        );
        fetchJarsAndAccounts();
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to break jar.');
    }
  };

  const totalSavedAllJars = jars.reduce((acc, curr) => acc + curr.currentAmount, 0);

  return (
    <div className="space-y-6 animate-slide-up">
      {/* Header Banner */}
      <div className="bg-bg-card border border-zinc-900 rounded-2xl p-6 shadow-neon flex flex-col md:flex-row md:items-center md:justify-between gap-4 bg-grid-white">
        <div>
          <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">
            {isTaglish ? 'IPON AT ALKANSYA' : 'MICRO SAVINGS'}
          </span>
          <h1 className="text-3xl font-extrabold text-white mt-1">
            {isTaglish ? 'Virtual Alkansya' : 'Piggy Bank Jars'}
          </h1>
          <p className="text-xs text-text-secondary mt-1">
            {isTaglish ? 'Hulugan ng barya o i-link ang automatic roundup sa iyong bawat gastos.' : 'Drop loose change manually or enable automated spare-change roundup triggers.'}
          </p>
        </div>
        <div className="flex flex-col items-start md:items-end gap-1">
          <span className="text-xs text-zinc-500 font-semibold uppercase">{isTaglish ? 'Kabuuhang Naipon:' : 'Total Micro-Savings:'}</span>
          <span className="text-4xl font-extrabold text-primary tracking-tight">{formatMoney(totalSavedAllJars)}</span>
        </div>
      </div>

      {/* Action Header bar */}
      <div className="flex justify-between items-center">
        <h3 className="text-xs font-bold text-white uppercase tracking-wider">
          {isTaglish ? 'Iyong mga Alkansya' : 'Active Savings Jars'}
        </h3>
        <button
          onClick={() => setShowAddModal(true)}
          className="flex items-center justify-center gap-2 bg-primary hover:bg-primary-hover text-bg-dark text-xs font-extrabold px-4 py-2.5 rounded-lg shadow-neon hover:shadow-neon-glow hover:scale-[1.01] transition-all cursor-pointer"
        >
          <Plus size={16} />
          <span>{isTaglish ? 'Bagong Alkansya' : 'Create Jar'}</span>
        </button>
      </div>

      {success && (
        <div className="p-3 rounded-lg bg-green-950/20 border border-green-900/30 text-xs text-primary font-medium flex items-center gap-2">
          <CheckCircle size={14} />
          <span>{success}</span>
        </div>
      )}

      {/* Jars Grid Shelf */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-pulse">
          {[...Array(2)].map((_, i) => (
            <div key={i} className="h-64 bg-zinc-900 border border-zinc-800 rounded-xl" />
          ))}
        </div>
      ) : jars.length === 0 ? (
        <div className="bg-bg-card border border-zinc-900 rounded-2xl p-12 text-center text-text-secondary bg-grid-white shadow-neon">
          <span className="text-4xl">🍯</span>
          <h4 className="text-sm font-bold text-white mt-2">{isTaglish ? 'Wala ka pang Alkansya!' : 'No active savings jars!'}</h4>
          <p className="text-xs mt-1">{isTaglish ? 'Gumawa ng unang jar para ihulog ang mga spare change.' : 'Create a virtual jar to start saving loose coins.'}</p>
          <button
            onClick={() => setShowAddModal(true)}
            className="mt-4 inline-flex items-center gap-2 bg-primary hover:bg-primary-hover text-bg-dark text-xs font-extrabold px-5 py-2 rounded-lg shadow-neon transition-all"
          >
            <Plus size={14} />
            <span>{isTaglish ? 'Simulan ang Pagiipon' : 'Start Saving Now'}</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {jars.map((jar) => {
            const progress = jar.targetAmount > 0 ? (jar.currentAmount / jar.targetAmount) * 100 : 0;
            const progressHeight = Math.min(progress, 100);
            return (
              <div
                key={jar._id}
                className="bg-bg-card border border-zinc-900 rounded-2xl p-6 shadow-neon relative overflow-hidden flex flex-col justify-between min-h-[300px] bg-grid-white"
              >
                {/* Visual Glass Jar Representation */}
                <div className="absolute right-6 top-6 w-16 h-28 border-2 border-zinc-700/40 rounded-xl overflow-hidden bg-zinc-950/20 shadow-inner flex flex-col-reverse">
                  {/* Fluid Progress Fill */}
                  <div
                    className="bg-gradient-to-t from-primary/80 to-primary/45 w-full transition-all duration-500 relative flex items-center justify-center"
                    style={{ height: `${progressHeight || 5}%` }}
                  >
                    {jar.currentAmount > 0 && (
                      <span className="absolute text-[8px] font-extrabold text-bg-dark uppercase tracking-tight">
                        {Math.round(progress)}%
                      </span>
                    )}
                  </div>
                </div>

                {/* Left Side Info */}
                <div className="space-y-2 pr-24">
                  <h4 className="font-bold text-lg text-white">{jar.name}</h4>
                  {jar.roundUpEnabled && (
                    <span className="inline-flex items-center gap-1 text-[8px] font-bold px-1.5 py-0.5 rounded-full bg-green-500/10 text-primary border border-green-500/20 uppercase">
                      <Flame size={8} /> Roundup Linked
                    </span>
                  )}
                  <div className="pt-4">
                    <p className="text-[10px] text-zinc-500 font-bold uppercase">{isTaglish ? 'Laman ng Alkansya:' : 'Current Savings:'}</p>
                    <p className="text-2xl font-extrabold text-white mt-0.5">{formatMoney(jar.currentAmount)}</p>
                  </div>
                  {jar.targetAmount > 0 && (
                    <div>
                      <p className="text-[9px] text-zinc-600 font-bold uppercase">{isTaglish ? 'Target Goal:' : 'Target Goal:'}</p>
                      <p className="text-xs text-text-secondary">{formatMoney(jar.targetAmount)}</p>
                    </div>
                  )}
                </div>

                {/* Action Confirmation Buttons */}
                <div className="grid grid-cols-2 gap-2 pt-6 border-t border-zinc-900 mt-6 relative z-10">
                  <button
                    onClick={() => {
                      setSelectedJar(jar);
                      setShowDropModal(true);
                    }}
                    className="bg-primary hover:bg-primary-hover text-bg-dark text-xs font-bold py-2 rounded-lg flex items-center justify-center gap-1 shadow-neon transition-all cursor-pointer"
                  >
                    <Coins size={14} />
                    <span>{isTaglish ? 'Hulog' : 'Drop'}</span>
                  </button>
                  <button
                    onClick={() => {
                      setSelectedJar(jar);
                      setShowWithdrawModal(true);
                    }}
                    className="border border-zinc-800 hover:border-zinc-700 bg-zinc-950 text-gray-400 hover:text-white text-xs font-bold py-2 rounded-lg flex items-center justify-center gap-1 transition-all cursor-pointer"
                  >
                    <span>{isTaglish ? 'Bawiin' : 'Withdraw'}</span>
                  </button>
                  <button
                    onClick={() => handleBreakJar(jar._id)}
                    className="col-span-2 border border-red-500/20 hover:bg-red-950/20 text-red-400 text-xs font-semibold py-1.5 rounded-lg flex items-center justify-center gap-1 transition-colors cursor-pointer"
                  >
                    <Trash size={12} />
                    <span>{isTaglish ? 'Basagin ang Alkansya (Settle)' : 'Break Jar (Settle)'}</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* CREATE JAR MODAL */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-black/60 backdrop-blur-xs" onClick={() => setShowAddModal(false)} />
          <div className="bg-bg-card rounded-xl border border-zinc-850 shadow-2xl max-w-md w-full relative z-10 text-white overflow-hidden animate-slide-up">
            <div className="flex justify-between items-center px-6 py-4 border-b border-zinc-900">
              <h3 className="font-bold">{isTaglish ? 'Gumawa ng Alkansya Jars' : 'Create Savings Jar'}</h3>
              <button onClick={() => setShowAddModal(false)} className="p-1 rounded-lg text-gray-500 hover:bg-zinc-800">
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleCreateJar} className="p-6 space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-gray-300">{isTaglish ? 'Pangalan ng Alkansya' : 'Jar Name'}</label>
                <input
                  type="text"
                  value={jarName}
                  onChange={(e) => setJarName(e.target.value)}
                  placeholder="Hal. Gala sa Baguio, Emergency Savings"
                  className="w-full bg-zinc-900 text-xs border border-zinc-850 rounded-lg px-3 py-2 outline-hidden focus:border-primary text-white"
                  required
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-gray-300">{isTaglish ? 'Target na halaga (Optional)' : 'Target Amount (Optional)'}</label>
                <input
                  type="number"
                  value={jarTarget}
                  onChange={(e) => setJarTarget(e.target.value)}
                  placeholder="0.00"
                  className="w-full bg-zinc-900 text-xs border border-zinc-850 rounded-lg px-3 py-2 outline-hidden focus:border-primary text-white"
                />
              </div>

              {/* Linked Account select */}
              <div className="space-y-1">
                <label className="text-xs font-semibold text-gray-300">{isTaglish ? 'I-link na Spending Wallet (para sa Roundup)' : 'Linked Roundup Spending Wallet'}</label>
                <select
                  value={linkedAccountId}
                  onChange={(e) => setLinkedAccountId(e.target.value)}
                  className="w-full bg-zinc-900 text-xs border border-zinc-850 rounded-lg px-3 py-2 outline-hidden focus:border-primary text-white focus:bg-zinc-950"
                >
                  <option value="">{isTaglish ? 'Pumili ng Wallet' : 'Select Spending Wallet'}</option>
                  {accounts.map(acc => (
                    <option key={acc._id} value={acc._id}>{acc.accountName} (Balance: {formatMoney(acc.balance)})</option>
                  ))}
                </select>
              </div>

              <div className="flex items-center justify-between bg-zinc-950/45 p-3 rounded-lg border border-zinc-900">
                <div>
                  <h5 className="text-xs font-bold">{isTaglish ? 'I-enable ang Roundups' : 'Auto Roundup Spare Change'}</h5>
                  <p className="text-[9px] text-zinc-500">{isTaglish ? 'Bawat bawas ay may rounded coin drop.' : 'Round to nearest ₱10 on physical expenses.'}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setRoundUpEnabled(!roundUpEnabled)}
                  className={`w-10 h-5 rounded-full relative cursor-pointer ${roundUpEnabled ? 'bg-primary' : 'bg-zinc-800'}`}
                >
                  <span className={`absolute top-0.5 left-0.5 w-4 h-4 rounded-full bg-bg-card transition-all ${roundUpEnabled ? 'translate-x-5' : 'translate-x-0'}`} />
                </button>
              </div>

              <button
                type="submit"
                disabled={actionLoading}
                className="w-full bg-primary hover:bg-primary-hover text-bg-dark text-xs font-extrabold py-2.5 rounded-lg shadow-neon flex items-center justify-center gap-1 mt-4"
              >
                {actionLoading ? <Loader2 size={16} className="animate-spin" /> : (isTaglish ? 'Gumawa na!' : 'Create Jar')}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* DROP COIN MODAL */}
      {showDropModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-black/60 backdrop-blur-xs" onClick={() => setShowDropModal(false)} />
          <div className="bg-bg-card rounded-xl border border-zinc-855 shadow-2xl max-w-md w-full relative z-10 text-white overflow-hidden animate-slide-up">
            <div className="flex justify-between items-center px-6 py-4 border-b border-zinc-900">
              <h3 className="font-bold text-white">{isTaglish ? 'Hulog Barya sa' : 'Drop Coins to'} {selectedJar?.name}</h3>
              <button onClick={() => setShowDropModal(false)} className="p-1 rounded-lg text-gray-500 hover:bg-zinc-800">
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleDropCoin} className="p-6 space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-gray-300">{isTaglish ? 'Magkano ang ihuhulog?' : 'Amount to Drop'}</label>
                <input
                  type="number"
                  value={dropAmount}
                  onChange={(e) => setDropAmount(e.target.value)}
                  placeholder="0.00"
                  className="w-full bg-zinc-900 text-xs border border-zinc-850 rounded-lg px-3 py-2 outline-hidden focus:border-primary text-white"
                  required
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-gray-300">{isTaglish ? 'Kumuha sa Wallet:' : 'Deduct from Wallet:'}</label>
                <select
                  value={dropAccountId}
                  onChange={(e) => setDropAccountId(e.target.value)}
                  className="w-full bg-zinc-900 text-xs border border-zinc-850 rounded-lg px-3 py-2 outline-hidden focus:border-primary text-white focus:bg-zinc-950"
                  required
                >
                  <option value="">{isTaglish ? 'Pumili ng Wallet' : 'Select Wallet'}</option>
                  {accounts.map(acc => (
                    <option key={acc._id} value={acc._id}>{acc.accountName} (Balance: {formatMoney(acc.balance)})</option>
                  ))}
                </select>
              </div>

              <button
                type="submit"
                disabled={actionLoading}
                className="w-full bg-primary hover:bg-primary-hover text-bg-dark text-xs font-extrabold py-2.5 rounded-lg shadow-neon flex items-center justify-center gap-1 mt-4"
              >
                {actionLoading ? <Loader2 size={16} className="animate-spin" /> : (isTaglish ? 'Ihulog na!' : 'Drop Coins')}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* WITHDRAW MODAL */}
      {showWithdrawModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-black/60 backdrop-blur-xs" onClick={() => setShowWithdrawModal(false)} />
          <div className="bg-bg-card rounded-xl border border-zinc-855 shadow-2xl max-w-md w-full relative z-10 text-white overflow-hidden animate-slide-up">
            <div className="flex justify-between items-center px-6 py-4 border-b border-zinc-900">
              <h3 className="font-bold text-white">{isTaglish ? 'Bawiin ang Ipon sa' : 'Withdraw Savings from'} {selectedJar?.name}</h3>
              <button onClick={() => setShowWithdrawModal(false)} className="p-1 rounded-lg text-gray-500 hover:bg-zinc-800">
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleWithdrawCoin} className="p-6 space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-gray-300">{isTaglish ? 'Magkano ang kukunin?' : 'Amount to Withdraw'}</label>
                <input
                  type="number"
                  value={withdrawAmount}
                  onChange={(e) => setWithdrawAmount(e.target.value)}
                  placeholder="0.00"
                  className="w-full bg-zinc-900 text-xs border border-zinc-850 rounded-lg px-3 py-2 outline-hidden focus:border-primary text-white"
                  required
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-gray-300">{isTaglish ? 'Ilipat sa Wallet:' : 'Refund to Wallet:'}</label>
                <select
                  value={withdrawAccountId}
                  onChange={(e) => setWithdrawAccountId(e.target.value)}
                  className="w-full bg-zinc-900 text-xs border border-zinc-850 rounded-lg px-3 py-2 outline-hidden focus:border-primary text-white focus:bg-zinc-950"
                  required
                >
                  <option value="">{isTaglish ? 'Pumili ng Wallet' : 'Select Wallet'}</option>
                  {accounts.map(acc => (
                    <option key={acc._id} value={acc._id}>{acc.accountName} (Balance: {formatMoney(acc.balance)})</option>
                  ))}
                </select>
              </div>

              <button
                type="submit"
                disabled={actionLoading}
                className="w-full bg-primary hover:bg-primary-hover text-bg-dark text-xs font-extrabold py-2.5 rounded-lg shadow-neon flex items-center justify-center gap-1 mt-4"
              >
                {actionLoading ? <Loader2 size={16} className="animate-spin" /> : (isTaglish ? 'Bawiin na!' : 'Withdraw Savings')}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default PiggyBank;
