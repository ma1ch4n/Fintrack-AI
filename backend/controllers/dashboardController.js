const Account = require('../models/Account');
const Transaction = require('../models/Transaction');
const PiggyJar = require('../models/PiggyJar');
const Debt = require('../models/Debt');
const Category = require('../models/Category');
const catchAsync = require('../utils/catchAsync');

exports.getDashboardStats = catchAsync(async (req, res, next) => {
  const userId = req.user.id;

  // 1) Total Current Balance (Physical Accounts)
  const accounts = await Account.find({ userId, accountType: { $ne: 'PiggyBank' } });
  const currentBalance = accounts.reduce((acc, current) => acc + current.balance, 0);

  // 2) Savings total
  const jars = await PiggyJar.find({ userId, isActive: true });
  const totalSavings = jars.reduce((acc, current) => acc + current.currentAmount, 0);

  // 3) Monthly summary (Income vs Expenses)
  const startOfMonth = new Date();
  startOfMonth.setDate(1);
  startOfMonth.setHours(0, 0, 0, 0);

  const endOfMonth = new Date();
  endOfMonth.setMonth(endOfMonth.getMonth() + 1);
  endOfMonth.setDate(0);
  endOfMonth.setHours(23, 59, 59, 999);

  const currentMonthTransactions = await Transaction.find({
    userId,
    transactionDate: { $gte: startOfMonth, $lte: endOfMonth }
  });

  const monthlyIncome = currentMonthTransactions
    .filter(t => t.transactionType === 'income')
    .reduce((acc, current) => acc + current.amount, 0);

  const monthlyExpenses = currentMonthTransactions
    .filter(t => t.transactionType === 'expense' || t.transactionType === 'roundup')
    .reduce((acc, current) => acc + current.amount, 0);

  // 4) Category-wise Expenses Breakdown
  const expensesWithCategories = await Transaction.find({
    userId,
    transactionType: { $in: ['expense', 'roundup'] },
    transactionDate: { $gte: startOfMonth, $lte: endOfMonth }
  }).populate('categoryId');

  const categoryMap = {};
  expensesWithCategories.forEach(t => {
    const catName = t.categoryId ? t.categoryId.name : 'Others';
    const catColor = t.categoryId ? t.categoryId.color : '#64748B';
    if (!categoryMap[catName]) {
      categoryMap[catName] = { name: catName, value: 0, color: catColor };
    }
    categoryMap[catName].value += t.amount;
  });

  const categories = Object.values(categoryMap);

  // 5) Spending Trend (Last 6 Months)
  // Let's create a robust helper to populate spending trend list
  const spendingTrend = [];
  for (let i = 5; i >= 0; i--) {
    const d = new Date();
    d.setMonth(d.getMonth() - i);
    const monthName = d.toLocaleString('default', { month: 'short' });
    
    const start = new Date(d.getFullYear(), d.getMonth(), 1);
    const end = new Date(d.getFullYear(), d.getMonth() + 1, 0, 23, 59, 59, 999);

    const txs = await Transaction.find({
      userId,
      transactionDate: { $gte: start, $lte: end }
    });

    const inc = txs.filter(t => t.transactionType === 'income').reduce((acc, current) => acc + current.amount, 0);
    const exp = txs.filter(t => t.transactionType === 'expense' || t.transactionType === 'roundup').reduce((acc, current) => acc + current.amount, 0);

    spendingTrend.push({
      month: monthName,
      income: inc,
      expenses: exp
    });
  }

  // 6) Recent Transactions (last 5 records)
  const recentTransactionsRaw = await Transaction.find({ userId })
    .populate('categoryId')
    .sort({ transactionDate: -1, createdAt: -1 })
    .limit(5);

  const recentTransactions = recentTransactionsRaw.map(t => ({
    id: t._id,
    merchant: t.merchant || 'General logging',
    category: t.categoryId ? t.categoryId.name : 'Others',
    amount: t.amount,
    type: t.transactionType === 'income' ? 'income' : 'expense',
    date: t.transactionDate.toISOString().split('T')[0]
  }));

  // 7) Upcoming Bills (Unpaid debts due in the future)
  const upcomingDebts = await Debt.find({
    userId,
    status: { $ne: 'paid' },
    dueDate: { $exists: true }
  }).sort({ dueDate: 1 }).limit(3);

  const upcomingBills = upcomingDebts.map(d => ({
    id: d._id,
    title: d.type === 'payable' ? `Bayad kay ${d.personName}` : `Singil kay ${d.personName}`,
    amount: d.remainingAmount,
    dueDate: d.dueDate.toISOString().split('T')[0],
    paid: false
  }));

  res.status(200).json({
    status: 'success',
    data: {
      currentBalance,
      monthlyIncome,
      monthlyExpenses,
      totalSavings,
      balanceChange: 0,
      incomeChange: 0,
      expenseChange: 0,
      savingsChange: 0,
      spendingTrend,
      categories,
      recentTransactions,
      upcomingBills
    }
  });
});
