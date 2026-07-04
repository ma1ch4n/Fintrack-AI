import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import {
  ArrowLeftRight,
  TrendingDown,
  TrendingUp,
  Plus,
  X,
  Loader2,
  Trash2,
  Calendar,
  AlertTriangle,
  CheckCircle,
  MessageSquare,
  DollarSign
} from 'lucide-react';

const Utang = () => {
  const { user } = useAuth();
  const isTaglish = user?.language === 'taglish';

  const [debts, setDebts] = useState([]);
  const [accounts, setAccounts] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Tab states
  const [activeTab, setActiveTab] = useState('payable'); // 'payable' or 'receivable'

  // Modals state
  const [showAddModal, setShowAddModal] = useState(false);
  const [showPayModal, setShowPayModal] = useState(false);
  const [selectedDebt, setSelectedDebt] = useState(null);

  // Form states
  const [personName, setPersonName] = useState('');
  const [amount, setAmount] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [type, setType] = useState('payable');
  const [note, setNote] = useState('');
  
  const [payAmount, setPayAmount] = useState('');
  const [payAccountId, setPayAccountId] = useState('');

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

  const fetchDebtsAndAccounts = async () => {
    try {
      setLoading(true);
      const debtResponse = await api.get('/debts');
      if (debtResponse.data.status === 'success') {
        setDebts(debtResponse.data.data.debts);
      }
      const accResponse = await api.get('/accounts');
      if (accResponse.data.status === 'success') {
        setAccounts(accResponse.data.data.accounts);
      }
    } catch (err) {
      console.warn('API debts offline, loading mock ledger.');
      setDebts([
        { _id: 'd1', type: 'payable', personName: 'Juan Dela Cruz', amount: 1500, remainingAmount: 1000, status: 'partial', dueDate: '2026-07-10', note: 'Dinner share' },
        { _id: 'd2', type: 'receivable', personName: 'Maria Santos', amount: 500, remainingAmount: 500, status: 'unpaid', dueDate: '2026-07-15', note: 'Borrowed money' }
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
    fetchDebtsAndAccounts();
  }, []);

  const handleCreateDebt = async (e) => {
    e.preventDefault();
    if (!personName || !amount) return;

    setError('');
    setActionLoading(true);

    try {
      const response = await api.post('/debts', {
        personName,
        amount: parseFloat(amount),
        type,
        dueDate: dueDate || undefined,
        note
      });

      if (response.data.status === 'success') {
        setShowAddModal(false);
        setPersonName('');
        setAmount('');
        setDueDate('');
        setNote('');
        fetchDebtsAndAccounts();
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to record debt.');
    } finally {
      setActionLoading(false);
    }
  };

  const handleRecordPayment = async (e) => {
    e.preventDefault();
    if (!payAmount || !payAccountId || !selectedDebt) return;

    setError('');
    setActionLoading(true);

    try {
      const response = await api.post(`/debts/${selectedDebt._id}/payment`, {
        amount: parseFloat(payAmount),
        accountId: payAccountId
      });

      if (response.data.status === 'success') {
        setSuccess(isTaglish ? 'Salamat sa pagbayad! Bawas na ang utang.' : 'Payment successfully recorded.');
        setShowPayModal(false);
        setPayAmount('');
        setPayAccountId('');
        fetchDebtsAndAccounts();
        setTimeout(() => setSuccess(''), 3000);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Payment recording failed.');
    } finally {
      setActionLoading(false);
    }
  };

  const handleDeleteDebt = async (debtId) => {
    const isConfirmed = window.confirm(
      isTaglish ? 'Bura na ba ang utang na ito sa listahan?' : 'Delete this debt record?'
    );
    if (!isConfirmed) return;

    try {
      const response = await api.delete(`/debts/${debtId}`);
      if (response.data.status === 'success') {
        fetchDebtsAndAccounts();
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Deletion failed.');
    }
  };

  const handleSendReminder = (debt) => {
    const formattedAmt = formatMoney(debt.remainingAmount);
    const dateStr = debt.dueDate ? new Date(debt.dueDate).toLocaleDateString() : 'soon';
    
    let text = '';
    if (debt.type === 'receivable') {
      text = isTaglish
        ? `Hi ${debt.personName}! Paalala lang po sana tungkol sa sisingilin na ${formattedAmt} na due noong ${dateStr}. Maraming salamat!`
        : `Hi ${debt.personName}! Just a friendly reminder regarding the lent amount of ${formattedAmt} due on ${dateStr}. Thank you!`;
    } else {
      text = isTaglish
        ? `Hi ${debt.personName}! Paalala sa sarili ko na may babayaran akong ${formattedAmt} sa iyo. Pwede ko ba ipadala via GCash/Bank? Salamat!`
        : `Hi ${debt.personName}! Settle ko sana yung payable ko na ${formattedAmt}. Where can I send the money? Thanks!`;
    }
    
    // Copy to clipboard
    navigator.clipboard.writeText(text);
    alert(
      isTaglish 
        ? `Reminder template copied to clipboard! Pwede mo na i-paste sa Messenger/SMS:\n\n"${text}"`
        : `Reminder template copied! Paste it into Messenger/SMS:\n\n"${text}"`
    );
  };

  // Filter lists based on tab
  const tabDebts = debts.filter(d => d.type === activeTab);
  
  // Settle summaries
  const totalPayables = debts.filter(d => d.type === 'payable' && d.status !== 'paid').reduce((acc, curr) => acc + curr.remainingAmount, 0);
  const totalReceivables = debts.filter(d => d.type === 'receivable' && d.status !== 'paid').reduce((acc, curr) => acc + curr.remainingAmount, 0);

  return (
    <div className="space-y-6 animate-slide-up">
      {/* Overview stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        {/* Payable total */}
        <div className="bg-bg-card border border-zinc-900 rounded-2xl p-6 shadow-neon flex items-center justify-between bg-grid-white">
          <div>
            <span className="text-[10px] font-bold text-red-400 uppercase tracking-wider">{isTaglish ? 'AKING BABAYARAN (PAYABLE)' : 'OWED TO OTHERS'}</span>
            <h2 className="text-3xl font-extrabold text-white mt-1">{formatMoney(totalPayables)}</h2>
          </div>
          <div className="p-3 bg-red-500/10 text-red-400 border border-red-500/20 rounded-xl">
            <TrendingDown size={24} />
          </div>
        </div>

        {/* Receivable total */}
        <div className="bg-bg-card border border-zinc-900 rounded-2xl p-6 shadow-neon flex items-center justify-between bg-grid-white">
          <div>
            <span className="text-[10px] font-bold text-primary uppercase tracking-wider">{isTaglish ? 'SISINGILIN KO (RECEIVABLE)' : 'OWED TO ME'}</span>
            <h2 className="text-3xl font-extrabold text-white mt-1">{formatMoney(totalReceivables)}</h2>
          </div>
          <div className="p-3 bg-green-500/10 text-primary border border-green-500/20 rounded-xl">
            <TrendingUp size={24} />
          </div>
        </div>
      </div>

      {/* Tabs list and Add button */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-zinc-900 pb-2">
        <div className="flex gap-2">
          <button
            onClick={() => setActiveTab('payable')}
            className={`px-4 py-2 text-xs font-bold rounded-lg border cursor-pointer transition-all ${
              activeTab === 'payable'
                ? 'border-primary bg-primary/10 text-white shadow-neon'
                : 'border-transparent text-zinc-400 hover:text-white'
            }`}
          >
            {isTaglish ? 'Babayaran Ko (Payables)' : 'Babayaran Ko (Payables)'}
          </button>
          <button
            onClick={() => setActiveTab('receivable')}
            className={`px-4 py-2 text-xs font-bold rounded-lg border cursor-pointer transition-all ${
              activeTab === 'receivable'
                ? 'border-primary bg-primary/10 text-white shadow-neon'
                : 'border-transparent text-zinc-400 hover:text-white'
            }`}
          >
            {isTaglish ? 'Sisingilin Ko (Receivables)' : 'Sisingilin Ko (Receivables)'}
          </button>
        </div>

        <button
          onClick={() => setShowAddModal(true)}
          className="flex items-center justify-center gap-2 bg-primary hover:bg-primary-hover text-bg-dark text-xs font-extrabold px-4 py-2.5 rounded-lg shadow-neon hover:shadow-neon-glow hover:scale-[1.01] transition-all cursor-pointer"
        >
          <Plus size={16} />
          <span>{isTaglish ? 'Maglista ng Utang' : 'Record Debt'}</span>
        </button>
      </div>

      {success && (
        <div className="p-3 rounded-lg bg-green-950/20 border border-green-900/30 text-xs text-primary font-medium flex items-center gap-2">
          <CheckCircle size={14} />
          <span>{success}</span>
        </div>
      )}

      {/* Debts list */}
      {loading ? (
        <div className="space-y-4">
          {[...Array(2)].map((_, i) => (
            <div key={i} className="h-20 bg-zinc-900 border border-zinc-800 rounded-xl animate-pulse" />
          ))}
        </div>
      ) : tabDebts.length === 0 ? (
        <div className="bg-bg-card border border-zinc-900 rounded-2xl p-12 text-center text-text-secondary bg-grid-white shadow-neon">
          <span className="text-4xl">👍</span>
          <h4 className="text-sm font-bold text-white mt-2">
            {isTaglish ? 'Malinis ang record mo!' : 'Record is clear!'}
          </h4>
          <p className="text-xs mt-1">
            {activeTab === 'payable' 
              ? (isTaglish ? 'Wala kang utang na kailangang bayaran.' : 'No payables logged.')
              : (isTaglish ? 'Wala kang sisingiling utang sa iba.' : 'No receivables logged.')}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {tabDebts.map((debt) => (
            <div
              key={debt._id}
              className={`bg-bg-card border border-zinc-900 rounded-2xl p-5 shadow-neon relative bg-grid-white flex flex-col justify-between min-h-[160px] ${
                debt.status === 'paid' ? 'opacity-60 border-zinc-950' : ''
              }`}
            >
              <div className="space-y-2">
                <div className="flex justify-between items-start">
                  <div>
                    <h4 className="font-bold text-white text-base">{debt.personName}</h4>
                    <p className="text-[10px] text-zinc-500 font-medium">
                      {isTaglish ? 'Pangalan / Entidad' : 'Contact Person'}
                    </p>
                  </div>
                  {/* Status Badge */}
                  <span
                    className={`text-[9px] font-bold px-2 py-0.5 rounded-full border uppercase tracking-wider ${
                      debt.status === 'paid'
                        ? 'bg-zinc-900 text-zinc-500 border-zinc-850'
                        : debt.status === 'partial'
                          ? 'bg-amber-500/10 text-amber-400 border-amber-500/20'
                          : 'bg-red-500/10 text-red-400 border-red-500/20'
                    }`}
                  >
                    {debt.status === 'paid' ? 'Paid' : debt.status === 'partial' ? 'Partially Paid' : 'Unpaid'}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2 pt-2">
                  <div>
                    <p className="text-[9px] text-zinc-500 font-bold uppercase">{isTaglish ? 'Utang na natitira:' : 'Remaining Debt:'}</p>
                    <p className="text-lg font-extrabold text-white">{formatMoney(debt.remainingAmount)}</p>
                  </div>
                  <div>
                    <p className="text-[9px] text-zinc-600 font-bold uppercase">{isTaglish ? 'Kabuuhang Halaga:' : 'Original Total:'}</p>
                    <p className="text-xs text-text-secondary">{formatMoney(debt.amount)}</p>
                  </div>
                </div>

                {debt.dueDate && (
                  <p className="text-[10px] text-zinc-500 flex items-center gap-1">
                    <Calendar size={12} />
                    <span>Due: {new Date(debt.dueDate).toLocaleDateString()}</span>
                  </p>
                )}
              </div>

              {/* Action confirming panel */}
              <div className="flex items-center justify-between border-t border-zinc-900 pt-4 mt-4">
                <div className="flex gap-2">
                  <button
                    onClick={() => handleSendReminder(debt)}
                    className="p-2 text-zinc-400 hover:text-white rounded-lg hover:bg-zinc-800 transition-all cursor-pointer"
                    title="Send friendly copy reminder"
                  >
                    <MessageSquare size={16} />
                  </button>
                  <button
                    onClick={() => handleDeleteDebt(debt._id)}
                    className="p-2 text-zinc-600 hover:text-red-400 rounded-lg hover:bg-red-500/10 transition-all cursor-pointer"
                    title="Delete debt log"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>

                {debt.status !== 'paid' && (
                  <button
                    onClick={() => {
                      setSelectedDebt(debt);
                      setShowPayModal(true);
                    }}
                    className="bg-primary hover:bg-primary-hover text-bg-dark text-xs font-bold px-3 py-1.5 rounded-lg shadow-neon hover:scale-[1.01] transition-all cursor-pointer"
                  >
                    {activeTab === 'payable' 
                      ? (isTaglish ? 'Magbayad' : 'Record Pay') 
                      : (isTaglish ? 'Kolektahin' : 'Record Collect')}
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ADD UTANG MODAL */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-black/60 backdrop-blur-xs" onClick={() => setShowAddModal(false)} />
          <div className="bg-bg-card rounded-xl border border-zinc-850 shadow-2xl max-w-md w-full relative z-10 text-white overflow-hidden animate-slide-up">
            <div className="flex justify-between items-center px-6 py-4 border-b border-zinc-900">
              <h3 className="font-bold">{isTaglish ? 'Maglista ng Utang' : 'Log New Debt'}</h3>
              <button onClick={() => setShowAddModal(false)} className="p-1 rounded-lg text-gray-500 hover:bg-zinc-800">
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleCreateDebt} className="p-6 space-y-4">
              {/* Type Switcher */}
              <div className="grid grid-cols-2 gap-2 p-1 bg-zinc-950 border border-zinc-900 rounded-lg">
                <button
                  type="button"
                  onClick={() => setType('payable')}
                  className={`py-1.5 text-xs font-semibold rounded-md transition-all ${
                    type === 'payable'
                      ? 'bg-zinc-900 text-white shadow-neon border border-zinc-800'
                      : 'text-gray-400 hover:text-white'
                  }`}
                >
                  {isTaglish ? 'Utang ko (Payable)' : 'I owe them'}
                </button>
                <button
                  type="button"
                  onClick={() => setType('receivable')}
                  className={`py-1.5 text-xs font-semibold rounded-md transition-all ${
                    type === 'receivable'
                      ? 'bg-zinc-900 text-white shadow-neon border border-zinc-800'
                      : 'text-gray-400 hover:text-white'
                  }`}
                >
                  {isTaglish ? 'Pautang ko (Receivable)' : 'They owe me'}
                </button>
              </div>

              {/* Person Name */}
              <div className="space-y-1">
                <label className="text-xs font-semibold text-gray-300">Name of Contact</label>
                <input
                  type="text"
                  value={personName}
                  onChange={(e) => setPersonName(e.target.value)}
                  placeholder="e.g. Juan, Maria, BDO Bank"
                  className="w-full bg-zinc-900 text-xs border border-zinc-850 rounded-lg px-3 py-2 outline-hidden focus:border-primary text-white"
                  required
                />
              </div>

              {/* Amount */}
              <div className="space-y-1">
                <label className="text-xs font-semibold text-gray-300">Amount</label>
                <input
                  type="number"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="0.00"
                  className="w-full bg-zinc-900 text-xs border border-zinc-850 rounded-lg px-3 py-2 outline-hidden focus:border-primary text-white"
                  required
                />
              </div>

              {/* Due Date */}
              <div className="space-y-1">
                <label className="text-xs font-semibold text-gray-300">Due Date (Optional)</label>
                <input
                  type="date"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  className="w-full bg-zinc-900 text-xs border border-zinc-850 rounded-lg px-3 py-2 outline-hidden focus:border-primary text-white"
                />
              </div>

              {/* Note */}
              <div className="space-y-1">
                <label className="text-xs font-semibold text-gray-300">Short description / Note</label>
                <input
                  type="text"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Hal. ambag sa pananghalian, pambayad sa upa"
                  className="w-full bg-zinc-900 text-xs border border-zinc-850 rounded-lg px-3 py-2 outline-hidden focus:border-primary text-white"
                />
              </div>

              <button
                type="submit"
                disabled={actionLoading}
                className="w-full bg-primary hover:bg-primary-hover text-bg-dark text-xs font-extrabold py-2.5 rounded-lg shadow-neon flex items-center justify-center gap-1 mt-4"
              >
                {actionLoading ? <Loader2 size={16} className="animate-spin" /> : (isTaglish ? 'I-list na!' : 'Record Debt')}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* RECORD PAYMENT MODAL */}
      {showPayModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-black/60 backdrop-blur-xs" onClick={() => setShowPayModal(false)} />
          <div className="bg-bg-card rounded-xl border border-zinc-855 shadow-2xl max-w-md w-full relative z-10 text-white overflow-hidden animate-slide-up">
            <div className="flex justify-between items-center px-6 py-4 border-b border-zinc-900">
              <h3 className="font-bold text-white">
                {selectedDebt?.type === 'payable' ? (isTaglish ? 'Magbayad kay' : 'Record Payment to') : (isTaglish ? 'Maningil kay' : 'Record Collection from')} {selectedDebt?.personName}
              </h3>
              <button onClick={() => setShowPayModal(false)} className="p-1 rounded-lg text-gray-500 hover:bg-zinc-800">
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleRecordPayment} className="p-6 space-y-4">
              {error && (
                <div className="p-3 rounded-lg bg-red-950/20 border border-red-900/30 text-xs text-red-400 font-medium">
                  {error}
                </div>
              )}

              <div className="space-y-1">
                <label className="text-xs font-semibold text-gray-300">Amount (₱ / $)</label>
                <input
                  type="number"
                  value={payAmount}
                  onChange={(e) => setPayAmount(e.target.value)}
                  placeholder={`Max: ${selectedDebt?.remainingAmount}`}
                  max={selectedDebt?.remainingAmount}
                  className="w-full bg-zinc-900 text-xs border border-zinc-850 rounded-lg px-3 py-2 outline-hidden focus:border-primary text-white"
                  required
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-gray-300">Wallet used</label>
                <select
                  value={payAccountId}
                  onChange={(e) => setPayAccountId(e.target.value)}
                  className="w-full bg-zinc-900 text-xs border border-zinc-850 rounded-lg px-3 py-2 outline-hidden focus:border-primary text-white focus:bg-zinc-950"
                  required
                >
                  <option value="">Select Wallet</option>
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
                {actionLoading ? <Loader2 size={16} className="animate-spin" /> : (isTaglish ? 'I-list ang Bayad' : 'Record Settle')}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Utang;
