import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import {
  Globe,
  Wallet,
  Compass,
  PiggyBank,
  ArrowRight,
  ArrowLeft,
  Loader2,
  CheckCircle,
  HelpCircle
} from 'lucide-react';
import logo from '../assets/fintracklogo.png';

const Onboarding = () => {
  const { setUser } = useAuth();
  const navigate = useNavigate();

  // Wizard state
  const [currentStep, setCurrentStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Form states
  const [language, setLanguage] = useState('taglish');
  const [cashBalance, setCashBalance] = useState('1000');
  const [gcashBalance, setGcashBalance] = useState('2500');
  const [mayaBalance, setMayaBalance] = useState('0');
  const [dailyLimit, setDailyLimit] = useState('500');
  
  const [jarName, setJarName] = useState('Emergency Fund');
  const [jarTarget, setJarTarget] = useState('10000');
  const [roundUpEnabled, setRoundUpEnabled] = useState(true);

  const [debtName, setDebtName] = useState('');
  const [debtAmount, setDebtAmount] = useState('');
  const [debtType, setDebtType] = useState('payable');
  const [debtDueDate, setDebtDueDate] = useState('');

  const nextStep = () => setCurrentStep((prev) => Math.min(prev + 1, 5));
  const prevStep = () => setCurrentStep((prev) => Math.max(prev - 1, 1));

  const handleFinish = async () => {
    setError('');
    setLoading(true);

    const onboardingData = {
      language,
      dailyLimit: dailyLimit ? parseFloat(dailyLimit) : 0,
      accounts: [
        { name: 'Cash Wallet', type: 'Cash', balance: cashBalance ? parseFloat(cashBalance) : 0, isDefault: true },
        { name: 'GCash e-Wallet', type: 'E-Wallet', balance: gcashBalance ? parseFloat(gcashBalance) : 0, isDefault: false },
        { name: 'Maya e-Wallet', type: 'E-Wallet', balance: mayaBalance ? parseFloat(mayaBalance) : 0, isDefault: false }
      ],
      firstJar: jarName ? {
        name: jarName,
        targetAmount: jarTarget ? parseFloat(jarTarget) : 0,
        roundUpEnabled: roundUpEnabled,
        roundUpTo: 10
      } : null,
      firstDebt: debtName && debtAmount ? {
        personName: debtName,
        amount: parseFloat(debtAmount),
        type: debtType,
        dueDate: debtDueDate || null
      } : null
    };

    try {
      const response = await api.post('/auth/onboarding', onboardingData);
      if (response.data.status === 'success') {
        setUser(response.data.data.user);
        navigate('/dashboard');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Onboarding failed. Try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-bg-dark text-text-primary flex items-center justify-center p-4 selection:bg-primary selection:text-white">
      {/* Background neon elements */}
      <div className="absolute top-1/4 left-1/4 w-[350px] h-[350px] bg-primary/5 rounded-full blur-[100px] pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-[350px] h-[350px] bg-green-500/5 rounded-full blur-[100px] pointer-events-none" />

      <div className="bg-bg-card rounded-2xl shadow-neon border border-zinc-900 max-w-xl w-full p-8 md:p-10 relative z-10 flex flex-col justify-between min-h-[500px]">
        {/* Stepper Progress Indicator */}
        <div className="flex items-center justify-between mb-8 border-b border-zinc-900 pb-4">
          <div className="flex items-center gap-2">
            <img src={logo} alt="FinTrack AI" className="h-6 w-auto object-contain" />
            <span className="font-bold text-sm tracking-tight">FinTrack <span className="text-primary">AI</span></span>
          </div>
          <div className="flex gap-1.5">
            {[1, 2, 3, 4, 5].map((step) => (
              <span
                key={step}
                className={`h-1.5 rounded-full transition-all ${
                  step === currentStep 
                    ? 'w-6 bg-primary' 
                    : step < currentStep 
                      ? 'w-2 bg-primary/55' 
                      : 'w-2 bg-zinc-800'
                }`}
              />
            ))}
          </div>
        </div>

        {/* Error notification */}
        {error && (
          <div className="mb-4 p-3 rounded-lg bg-red-950/20 border border-red-900/30 text-xs text-red-400 font-medium">
            {error}
          </div>
        )}

        {/* Step Contents */}
        <div className="flex-1 my-auto py-4">
          {/* STEP 1: LANGUAGE */}
          {currentStep === 1 && (
            <div className="space-y-6 animate-slide-up">
              <div className="space-y-2">
                <h2 className="text-xl font-bold text-white flex items-center gap-2">
                  <Globe className="text-primary" size={20} />
                  <span>Language Preference / Wika</span>
                </h2>
                <p className="text-xs text-text-secondary">
                  Choose your language theme. You can toggle "Taglish" for easy-mode finance terms.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <button
                  type="button"
                  onClick={() => setLanguage('taglish')}
                  className={`p-6 rounded-xl border flex flex-col items-center gap-3 transition-all cursor-pointer bg-grid-white ${
                    language === 'taglish'
                      ? 'border-primary bg-primary/5 shadow-neon text-white'
                      : 'border-zinc-900 bg-zinc-950/40 text-gray-400 hover:border-zinc-800'
                  }`}
                >
                  <span className="text-2xl font-bold">Taglish</span>
                  <span className="text-[10px] text-center text-text-secondary">
                    "Gastos ngayon", "Alkansya", and friendly Tagalog financial hints.
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setLanguage('english')}
                  className={`p-6 rounded-xl border flex flex-col items-center gap-3 transition-all cursor-pointer bg-grid-white ${
                    language === 'english'
                      ? 'border-primary bg-primary/5 shadow-neon text-white'
                      : 'border-zinc-900 bg-zinc-950/40 text-gray-400 hover:border-zinc-800'
                  }`}
                >
                  <span className="text-2xl font-bold">English</span>
                  <span className="text-[10px] text-center text-text-secondary">
                    Standard layouts, balances, and corporate asset terms.
                  </span>
                </button>
              </div>
            </div>
          )}

          {/* STEP 2: WALLETS */}
          {currentStep === 2 && (
            <div className="space-y-4 animate-slide-up">
              <div className="space-y-2 mb-4">
                <h2 className="text-xl font-bold text-white flex items-center gap-2">
                  <Wallet className="text-primary" size={20} />
                  <span>Wallet Starting Balances</span>
                </h2>
                <p className="text-xs text-text-secondary">
                  Setup your physical funds and e-wallets.
                </p>
              </div>

              <div className="space-y-3">
                {/* Cash */}
                <div className="flex items-center gap-4 bg-zinc-950/40 border border-zinc-900 p-3 rounded-xl">
                  <div className="text-xs font-bold text-gray-300 w-24">💵 Cash Wallet</div>
                  <input
                    type="number"
                    value={cashBalance}
                    onChange={(e) => setCashBalance(e.target.value)}
                    placeholder="e.g. 1000"
                    className="flex-1 bg-zinc-900 text-xs border border-zinc-850 rounded-lg px-3 py-2 outline-hidden text-white focus:border-primary focus:bg-zinc-950"
                  />
                </div>
                {/* GCash */}
                <div className="flex items-center gap-4 bg-zinc-950/40 border border-zinc-900 p-3 rounded-xl">
                  <div className="text-xs font-bold text-gray-300 w-24">📱 GCash App</div>
                  <input
                    type="number"
                    value={gcashBalance}
                    onChange={(e) => setGcashBalance(e.target.value)}
                    placeholder="e.g. 2500"
                    className="flex-1 bg-zinc-900 text-xs border border-zinc-850 rounded-lg px-3 py-2 outline-hidden text-white focus:border-primary focus:bg-zinc-950"
                  />
                </div>
                {/* Maya */}
                <div className="flex items-center gap-4 bg-zinc-950/40 border border-zinc-900 p-3 rounded-xl">
                  <div className="text-xs font-bold text-gray-300 w-24">🟢 Maya e-Wallet</div>
                  <input
                    type="number"
                    value={mayaBalance}
                    onChange={(e) => setMayaBalance(e.target.value)}
                    placeholder="e.g. 0"
                    className="flex-1 bg-zinc-900 text-xs border border-zinc-850 rounded-lg px-3 py-2 outline-hidden text-white focus:border-primary focus:bg-zinc-950"
                  />
                </div>
              </div>
            </div>
          )}

          {/* STEP 3: LIMITS */}
          {currentStep === 3 && (
            <div className="space-y-6 animate-slide-up">
              <div className="space-y-2">
                <h2 className="text-xl font-bold text-white flex items-center gap-2">
                  <Compass className="text-primary" size={20} />
                  <span>Daily Spending Limit</span>
                </h2>
                <p className="text-xs text-text-secondary">
                  Configure an optional daily spending limit. We will alert you if your daily list logs exceed this limit.
                </p>
              </div>

              <div className="space-y-4">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-gray-300">Daily limit (₱ / $)</label>
                  <input
                    type="number"
                    value={dailyLimit}
                    onChange={(e) => setDailyLimit(e.target.value)}
                    placeholder="e.g. 500 (Set to 0 to disable)"
                    className="w-full bg-zinc-900 text-xs border border-zinc-850 rounded-lg px-3 py-2.5 outline-hidden text-white focus:border-primary focus:bg-zinc-950"
                  />
                </div>
                <p className="text-[10px] text-zinc-500 italic">
                  Tip: A daily limit of ₱500 prevents lifestyle inflation and triggers alert notes instantly.
                </p>
              </div>
            </div>
          )}

          {/* STEP 4: PIGGY BANK */}
          {currentStep === 4 && (
            <div className="space-y-6 animate-slide-up">
              <div className="space-y-2">
                <h2 className="text-xl font-bold text-white flex items-center gap-2">
                  <PiggyBank className="text-primary" size={20} />
                  <span>Configure Spare Change Jars</span>
                </h2>
                <p className="text-xs text-text-secondary">
                  Create a virtual savings jar (Alkansya) to accumulate rounded spare change.
                </p>
              </div>

              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-gray-300">Jar Name</label>
                    <input
                      type="text"
                      value={jarName}
                      onChange={(e) => setJarName(e.target.value)}
                      placeholder="e.g. Emergency Fund"
                      className="w-full bg-zinc-900 text-xs border border-zinc-850 rounded-lg px-3 py-2 outline-hidden text-white focus:border-primary focus:bg-zinc-950"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-gray-300">Target Savings Goal</label>
                    <input
                      type="number"
                      value={jarTarget}
                      onChange={(e) => setJarTarget(e.target.value)}
                      placeholder="e.g. 10000"
                      className="w-full bg-zinc-900 text-xs border border-zinc-850 rounded-lg px-3 py-2 outline-hidden text-white focus:border-primary focus:bg-zinc-950"
                    />
                  </div>
                </div>

                {/* Roundup toggle card */}
                <div className="bg-zinc-950/40 border border-zinc-900 rounded-xl p-4 flex items-center justify-between">
                  <div>
                    <h4 className="text-xs font-bold text-white">Enable Auto Roundups</h4>
                    <p className="text-[10px] text-text-secondary mt-0.5 max-w-[280px]">
                      Deduct spare change to nearest ₱10 on expenses and drop them to this Alkansya.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setRoundUpEnabled(!roundUpEnabled)}
                    className={`w-11 h-6 rounded-full transition-all relative cursor-pointer ${
                      roundUpEnabled ? 'bg-primary' : 'bg-zinc-800'
                    }`}
                  >
                    <span
                      className={`absolute top-1 left-1 w-4 h-4 rounded-full bg-bg-card transition-all ${
                        roundUpEnabled ? 'translate-x-5' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* STEP 5: INITIAL UTANG */}
          {currentStep === 5 && (
            <div className="space-y-6 animate-slide-up">
              <div className="space-y-2">
                <h2 className="text-xl font-bold text-white flex items-center gap-2">
                  <CheckCircle className="text-primary" size={20} />
                  <span>Track Outstanding Debts (Utang)</span>
                </h2>
                <p className="text-xs text-text-secondary">
                  Log any current active debts you owe to others or are owed. You can skip this step.
                </p>
              </div>

              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1 col-span-2">
                    <label className="text-xs font-semibold text-gray-300">Name of Person / Entity</label>
                    <input
                      type="text"
                      value={debtName}
                      onChange={(e) => setDebtName(e.target.value)}
                      placeholder="e.g. Juan, BDO Bank"
                      className="w-full bg-zinc-900 text-xs border border-zinc-850 rounded-lg px-3 py-2 outline-hidden text-white focus:border-primary focus:bg-zinc-950"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-gray-300">Owed Amount</label>
                    <input
                      type="number"
                      value={debtAmount}
                      onChange={(e) => setDebtAmount(e.target.value)}
                      placeholder="e.g. 500"
                      className="w-full bg-zinc-900 text-xs border border-zinc-850 rounded-lg px-3 py-2 outline-hidden text-white focus:border-primary focus:bg-zinc-950"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-gray-300">Utang Direction</label>
                    <select
                      value={debtType}
                      onChange={(e) => setDebtType(e.target.value)}
                      className="w-full bg-zinc-900 text-xs border border-zinc-850 rounded-lg px-3 py-2 outline-hidden focus:border-primary text-white focus:bg-zinc-950"
                    >
                      <option value="payable">I owe them (Babayaran ko)</option>
                      <option value="receivable">They owe me (Padala sa akin)</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-gray-300">Due Date (Optional)</label>
                  <input
                    type="date"
                    value={debtDueDate}
                    onChange={(e) => setDebtDueDate(e.target.value)}
                    className="w-full bg-zinc-900 text-xs border border-zinc-850 rounded-lg px-3 py-2 outline-hidden focus:border-primary text-white focus:bg-zinc-950"
                  />
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Wizard Navigation Footer */}
        <div className="flex gap-4 border-t border-zinc-900 pt-6 mt-8">
          {currentStep > 1 && (
            <button
              type="button"
              onClick={prevStep}
              className="flex items-center justify-center gap-2 border border-zinc-800 text-gray-400 hover:bg-zinc-900 text-xs font-semibold px-4 py-2.5 rounded-lg cursor-pointer transition-colors"
            >
              <ArrowLeft size={16} />
              <span>Back</span>
            </button>
          )}

          {currentStep < 5 ? (
            <button
              type="button"
              onClick={nextStep}
              className="flex-1 flex items-center justify-center gap-2 bg-primary hover:bg-primary-hover text-bg-dark text-xs font-extrabold px-4 py-2.5 rounded-lg shadow-neon cursor-pointer transition-all"
            >
              <span>Next Step</span>
              <ArrowRight size={16} />
            </button>
          ) : (
            <button
              type="button"
              onClick={handleFinish}
              disabled={loading}
              className="flex-1 flex items-center justify-center gap-2 bg-primary hover:bg-primary-hover text-bg-dark text-xs font-extrabold px-4 py-2.5 rounded-lg shadow-neon-glow cursor-pointer transition-all disabled:opacity-50"
            >
              {loading ? (
                <>
                  <Loader2 size={16} className="animate-spin" />
                  <span>Configuring...</span>
                </>
              ) : (
                <>
                  <span>Simulan ang FinTrack!</span>
                  <CheckCircle size={16} />
                </>
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default Onboarding;
