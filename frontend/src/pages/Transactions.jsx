import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import {
  Search,
  Plus,
  ArrowUpRight,
  ArrowDownRight,
  Calendar,
  X,
  Loader2
} from 'lucide-react';

const Transactions = () => {
  const { user } = useAuth();
  
  // List states
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Filter states
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedType, setSelectedType] = useState('all');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedAccount, setSelectedAccount] = useState('all');

  // Modal & Form states
  const [showAddModal, setShowAddModal] = useState(false);
  const [submitLoading, setSubmitLoading] = useState(false);
  const [error, setError] = useState('');
  const [formData, setFormData] = useState({
    amount: '',
    transactionType: 'expense',
    categoryId: '',
    accountId: '',
    merchant: '',
    paymentMethod: 'Cash',
    notes: '',
    transactionDate: new Date().toISOString().split('T')[0]
  });

  // Mock Categories and Accounts for form select lists
  const [categories, setCategories] = useState([
    { _id: 'c1', name: 'Food & Dining', type: 'Expense' },
    { _id: 'c2', name: 'Rent & Housing', type: 'Expense' },
    { _id: 'c3', name: 'Utilities', type: 'Expense' },
    { _id: 'c4', name: 'Entertainment', type: 'Expense' },
    { _id: 'c5', name: 'Transportation', type: 'Expense' },
    { _id: 'c6', name: 'Salary Payroll', type: 'Income' }
  ]);

  const [accounts, setAccounts] = useState([
    { _id: 'a1', accountName: 'Cash', balance: 1500 },
    { _id: 'a2', accountName: 'BDO Savings', balance: 8500 },
    { _id: 'a3', accountName: 'GCash', balance: 2450.80 }
  ]);

  const formatMoney = (amount) => {
    const symbol = user?.currency === 'PHP' ? '₱' : '$';
    return `${symbol}${parseFloat(amount).toLocaleString('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    })}`;
  };

  const fetchTransactions = async () => {
    try {
      setLoading(true);
      const response = await api.get('/transactions');
      if (response.data.status === 'success') {
        setTransactions(response.data.data.transactions);
      }
    } catch (err) {
      console.warn('Backend API transactions offline, loading mock records.');
      setTransactions([
        { _id: 't1', merchant: 'Netflix', categoryId: { name: 'Entertainment' }, accountId: { accountName: 'GCash' }, amount: 15.99, transactionType: 'expense', transactionDate: '2026-07-03' },
        { _id: 't2', merchant: 'Starbucks', categoryId: { name: 'Food & Dining' }, accountId: { accountName: 'Cash' }, amount: 6.50, transactionType: 'expense', transactionDate: '2026-07-02' },
        { _id: 't3', merchant: 'Salary Payroll', categoryId: { name: 'Salary Payroll' }, accountId: { accountName: 'BDO Savings' }, amount: 3250.00, transactionType: 'income', transactionDate: '2026-06-30' },
        { _id: 't4', merchant: 'Apartment Rent', categoryId: { name: 'Rent & Housing' }, accountId: { accountName: 'BDO Savings' }, amount: 1200.00, transactionType: 'expense', transactionDate: '2026-06-28' },
        { _id: 't5', merchant: 'Chevron Gas', categoryId: { name: 'Transportation' }, accountId: { accountName: 'GCash' }, amount: 45.00, transactionType: 'expense', transactionDate: '2026-06-25' }
      ]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTransactions();
  }, []);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value
    }));
  };

  const handleAddTransactionSubmit = async (e) => {
    e.preventDefault();
    const { amount, categoryId, accountId, merchant } = formData;
    if (!amount || !categoryId || !accountId || !merchant) {
      setError('Please fill in all required fields');
      return;
    }

    try {
      setError('');
      setSubmitLoading(true);
      const response = await api.post('/transactions', {
        ...formData,
        amount: parseFloat(amount)
      });

      if (response.data.status === 'success') {
        setShowAddModal(false);
        setFormData({
          amount: '',
          transactionType: 'expense',
          categoryId: '',
          accountId: '',
          merchant: '',
          paymentMethod: 'Cash',
          notes: '',
          transactionDate: new Date().toISOString().split('T')[0]
        });
        fetchTransactions();
      }
    } catch (err) {
      console.warn('API submission failed. Mocking successful submission.');
      const mockCategory = categories.find((c) => c._id === categoryId)?.name || 'General';
      const mockAccount = accounts.find((a) => a._id === accountId)?.accountName || 'Cash';

      const newMockTx = {
        _id: `mock_${Date.now()}`,
        merchant: formData.merchant,
        categoryId: { name: mockCategory },
        accountId: { accountName: mockAccount },
        amount: parseFloat(formData.amount),
        transactionType: formData.transactionType,
        transactionDate: formData.transactionDate
      };

      setTransactions((prev) => [newMockTx, ...prev]);
      setShowAddModal(false);
      setError('');
    } finally {
      setSubmitLoading(false);
    }
  };

  const filteredTransactions = transactions.filter((tx) => {
    const matchesSearch = tx.merchant.toLowerCase().includes(searchTerm.toLowerCase()) || 
      (tx.categoryId?.name || '').toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesType = selectedType === 'all' ? true : tx.transactionType === selectedType;
    const matchesCategory = selectedCategory === 'all' ? true : tx.categoryId?.name === selectedCategory;
    const matchesAccount = selectedAccount === 'all' ? true : tx.accountId?.accountName === selectedAccount;

    return matchesSearch && matchesType && matchesCategory && matchesAccount;
  });

  return (
    <div className="space-y-6">
      {/* Title Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">Transactions</h1>
          <p className="text-sm text-text-secondary mt-1">Track and filter your income and spending logs</p>
        </div>
        <button
          onClick={() => setShowAddModal(true)}
          className="flex items-center justify-center gap-2 bg-primary hover:bg-primary-hover text-bg-dark text-xs font-extrabold px-4 py-2.5 rounded-lg shadow-neon hover:shadow-neon-glow hover:scale-[1.01] cursor-pointer transition-all self-start sm:self-center"
        >
          <Plus size={16} />
          <span>Add Transaction</span>
        </button>
      </div>

      {/* Filter Options */}
      <div className="bg-bg-card border border-zinc-900 rounded-xl p-4 shadow-neon grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 bg-grid-white">
        {/* Search */}
        <div className="relative">
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500">
            <Search size={16} />
          </span>
          <input
            type="text"
            placeholder="Search merchant..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-zinc-900 text-xs border border-zinc-850 rounded-lg pl-10 pr-4 py-2.5 outline-hidden focus:border-primary focus:bg-zinc-950 text-white transition-all"
          />
        </div>

        {/* Type Filter */}
        <select
          value={selectedType}
          onChange={(e) => setSelectedType(e.target.value)}
          className="bg-zinc-900 text-xs border border-zinc-850 rounded-lg px-3 py-2.5 outline-hidden focus:border-primary focus:bg-zinc-950 text-gray-300 transition-all"
        >
          <option value="all">All Types</option>
          <option value="expense">Expenses</option>
          <option value="income">Income</option>
        </select>

        {/* Category Filter */}
        <select
          value={selectedCategory}
          onChange={(e) => setSelectedCategory(e.target.value)}
          className="bg-zinc-900 text-xs border border-zinc-850 rounded-lg px-3 py-2.5 outline-hidden focus:border-primary focus:bg-zinc-950 text-gray-300 transition-all"
        >
          <option value="all">All Categories</option>
          {Array.from(new Set(transactions.map((t) => t.categoryId?.name))).filter(Boolean).map((catName) => (
            <option key={catName} value={catName}>
              {catName}
            </option>
          ))}
        </select>

        {/* Account Filter */}
        <select
          value={selectedAccount}
          onChange={(e) => setSelectedAccount(e.target.value)}
          className="bg-zinc-900 text-xs border border-zinc-850 rounded-lg px-3 py-2.5 outline-hidden focus:border-primary focus:bg-zinc-950 text-gray-300 transition-all"
        >
          <option value="all">All Accounts</option>
          {Array.from(new Set(transactions.map((t) => t.accountId?.accountName))).filter(Boolean).map((accName) => (
            <option key={accName} value={accName}>
              {accName}
            </option>
          ))}
        </select>
      </div>

      {/* Main Transactions Log */}
      {loading ? (
        <div className="bg-bg-card border border-zinc-900 rounded-xl p-8 text-center text-text-secondary animate-pulse">
          Loading transaction logs...
        </div>
      ) : filteredTransactions.length === 0 ? (
        <div className="bg-bg-card border border-zinc-900 rounded-xl p-12 text-center text-text-secondary">
          <p className="text-sm font-semibold">No transactions found</p>
          <p className="text-xs mt-1">Try adjusting your filters or adding a new record</p>
        </div>
      ) : (
        <>
          {/* Desktop Table View */}
          <div className="hidden md:block bg-bg-card border border-zinc-900 rounded-xl overflow-hidden shadow-neon bg-grid-white">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-zinc-950 border-b border-zinc-900 text-xs font-semibold text-text-secondary uppercase tracking-wider">
                  <th className="px-6 py-4">Merchant</th>
                  <th className="px-6 py-4">Category</th>
                  <th className="px-6 py-4">Account</th>
                  <th className="px-6 py-4">Date</th>
                  <th className="px-6 py-4 text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-900 text-sm">
                {filteredTransactions.map((tx) => (
                  <tr key={tx._id} className="hover:bg-zinc-900/20 transition-colors">
                    <td className="px-6 py-4 font-semibold text-white">{tx.merchant}</td>
                    <td className="px-6 py-4 text-text-secondary text-xs">
                      <span className="bg-zinc-900 border border-zinc-850 text-primary px-2 py-1 rounded-md">
                        {tx.categoryId?.name}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-gray-400 text-xs">{tx.accountId?.accountName}</td>
                    <td className="px-6 py-4 text-gray-400 text-xs">{tx.transactionDate}</td>
                    <td
                      className={`px-6 py-4 font-bold text-right ${
                        tx.transactionType === 'income' ? 'text-green-400' : 'text-white'
                      }`}
                    >
                      {tx.transactionType === 'income' ? '+' : '-'}{formatMoney(tx.amount)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile Card List View */}
          <div className="md:hidden space-y-4">
            {filteredTransactions.map((tx) => (
              <div key={tx._id} className="bg-bg-card border border-zinc-900 rounded-xl p-4 shadow-neon flex items-center justify-between">
                <div className="space-y-1">
                  <p className="text-sm font-semibold text-white">{tx.merchant}</p>
                  <div className="flex gap-2 text-[10px] text-zinc-400 font-semibold uppercase">
                    <span>{tx.categoryId?.name}</span>
                    <span>•</span>
                    <span>{tx.accountId?.accountName}</span>
                  </div>
                  <span className="block text-[10px] text-zinc-500">{tx.transactionDate}</span>
                </div>
                <span
                  className={`text-sm font-bold ${
                    tx.transactionType === 'income' ? 'text-green-400' : 'text-white'
                  }`}
                >
                  {tx.transactionType === 'income' ? '+' : '-'}{formatMoney(tx.amount)}
                </span>
              </div>
            ))}
          </div>
        </>
      )}

      {/* Add Transaction Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-black/60 backdrop-blur-xs" onClick={() => setShowAddModal(false)} />
          <div className="bg-bg-card rounded-xl shadow-2xl border border-zinc-850 max-w-md w-full overflow-hidden relative z-10 animate-slide-up text-white">
            <div className="flex justify-between items-center px-6 py-4 border-b border-zinc-900">
              <h3 className="font-bold text-white">Add Transaction</h3>
              <button
                onClick={() => setShowAddModal(false)}
                className="p-1 rounded-lg text-gray-500 hover:bg-zinc-800"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleAddTransactionSubmit} className="p-6 space-y-4 max-h-[75vh] overflow-y-auto">
              {error && (
                <div className="p-3 rounded-lg bg-red-950/20 border border-red-900/30 text-xs text-red-400 font-medium">
                  {error}
                </div>
              )}

              {/* Type Switcher */}
              <div className="grid grid-cols-2 gap-2 p-1 bg-zinc-950 border border-zinc-900 rounded-lg">
                <button
                  type="button"
                  onClick={() => setFormData((p) => ({ ...p, transactionType: 'expense' }))}
                  className={`py-1.5 text-xs font-semibold rounded-md transition-all ${
                    formData.transactionType === 'expense'
                      ? 'bg-zinc-900 text-white shadow-neon border border-zinc-800'
                      : 'text-gray-400 hover:text-white'
                  }`}
                >
                  Expense
                </button>
                <button
                  type="button"
                  onClick={() => setFormData((p) => ({ ...p, transactionType: 'income' }))}
                  className={`py-1.5 text-xs font-semibold rounded-md transition-all ${
                    formData.transactionType === 'income'
                      ? 'bg-zinc-900 text-white shadow-neon border border-zinc-800'
                      : 'text-gray-400 hover:text-white'
                  }`}
                >
                  Income
                </button>
              </div>

              {/* Merchant / Description */}
              <div className="space-y-1">
                <label className="text-xs font-semibold text-gray-300">Merchant / Title</label>
                <input
                  type="text"
                  name="merchant"
                  value={formData.merchant}
                  onChange={handleInputChange}
                  placeholder="e.g. Netflix, Starbucks, Salary"
                  className="w-full text-xs border border-zinc-850 rounded-lg px-3 py-2 outline-hidden focus:border-primary text-white transition-all bg-zinc-900 focus:bg-zinc-950"
                  required
                />
              </div>

              {/* Amount */}
              <div className="space-y-1">
                <label className="text-xs font-semibold text-gray-300">Amount</label>
                <input
                  type="number"
                  name="amount"
                  step="0.01"
                  value={formData.amount}
                  onChange={handleInputChange}
                  placeholder="0.00"
                  className="w-full text-xs border border-zinc-850 rounded-lg px-3 py-2 outline-hidden focus:border-primary text-white transition-all bg-zinc-900 focus:bg-zinc-950"
                  required
                />
              </div>

              {/* Account Dropdown */}
              <div className="space-y-1">
                <label className="text-xs font-semibold text-gray-300">Payment Account</label>
                <select
                  name="accountId"
                  value={formData.accountId}
                  onChange={handleInputChange}
                  className="w-full text-xs border border-zinc-850 rounded-lg px-3 py-2 outline-hidden focus:border-primary text-white transition-all bg-zinc-900 focus:bg-zinc-950"
                  required
                >
                  <option value="">Select Account</option>
                  {accounts.map((acc) => (
                    <option key={acc._id} value={acc._id}>
                      {acc.accountName}
                    </option>
                  ))}
                </select>
              </div>

              {/* Category Dropdown */}
              <div className="space-y-1">
                <label className="text-xs font-semibold text-gray-300">Category</label>
                <select
                  name="categoryId"
                  value={formData.categoryId}
                  onChange={handleInputChange}
                  className="w-full text-xs border border-zinc-850 rounded-lg px-3 py-2 outline-hidden focus:border-primary text-white transition-all bg-zinc-900 focus:bg-zinc-950"
                  required
                >
                  <option value="">Select Category</option>
                  {categories
                    .filter(
                      (c) =>
                        c.type.toLowerCase() ===
                        formData.transactionType.toLowerCase()
                    )
                    .map((cat) => (
                      <option key={cat._id} value={cat._id}>
                        {cat.name}
                      </option>
                    ))}
                </select>
              </div>

              {/* Date */}
              <div className="space-y-1">
                <label className="text-xs font-semibold text-gray-300">Transaction Date</label>
                <input
                  type="date"
                  name="transactionDate"
                  value={formData.transactionDate}
                  onChange={handleInputChange}
                  className="w-full text-xs border border-zinc-850 rounded-lg px-3 py-2 outline-hidden focus:border-primary text-white transition-all bg-zinc-900 focus:bg-zinc-950"
                  required
                />
              </div>

              {/* Action buttons */}
              <div className="flex gap-3 pt-4 border-t border-zinc-900">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="flex-1 border border-zinc-800 text-gray-400 hover:bg-zinc-900 text-xs font-semibold py-2 rounded-lg cursor-pointer transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitLoading}
                  className="flex-1 bg-primary hover:bg-primary-hover text-bg-dark text-xs font-extrabold py-2 rounded-lg cursor-pointer flex items-center justify-center gap-1 transition-all shadow-neon"
                >
                  {submitLoading ? (
                    <>
                      <Loader2 size={14} className="animate-spin" />
                      <span>Saving...</span>
                    </>
                  ) : (
                    'Save Transaction'
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Transactions;
