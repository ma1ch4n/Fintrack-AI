const Debt = require('../models/Debt');
const Account = require('../models/Account');
const Transaction = require('../models/Transaction');
const Category = require('../models/Category');
const AppError = require('../utils/AppError');

// Helper to get or create system categories
const getOrCreateSystemCategory = async (name, type) => {
  let category = await Category.findOne({ name, type, userId: null });
  if (!category) {
    category = await Category.create({
      name,
      type,
      userId: null,
      icon: type === 'Income' ? 'TrendingUp' : 'Tags',
      color: type === 'Income' ? '#22C55E' : '#EF4444'
    });
  }
  return category;
};

exports.createDebt = async (userId, data) => {
  return await Debt.create({
    ...data,
    userId,
    remainingAmount: data.amount // explicitly set initially
  });
};

exports.getUserDebts = async (userId) => {
  return await Debt.find({ userId }).populate('accountId');
};

exports.recordPayment = async (userId, debtId, { amount, accountId }) => {
  const debt = await Debt.findOne({ _id: debtId, userId });
  if (!debt) throw new AppError('Debt record not found', 404);

  if (debt.status === 'paid' || debt.remainingAmount === 0) {
    throw new AppError('Fully paid na ang utang na ito.', 400);
  }

  if (amount > debt.remainingAmount) {
    throw new AppError('Hindi pwede lumampas ang bayad sa natitirang utang.', 400);
  }

  const account = await Account.findOne({ _id: accountId, userId });
  if (!account) throw new AppError('Wallet account not found', 404);

  let transType;
  let categoryName;

  if (debt.type === 'payable') {
    // User paying someone back -> This is an EXPENSE
    if (account.balance < amount) {
      throw new AppError('Ay, parang kulang ang laman ng iyong wallet para rito.', 400);
    }
    account.balance -= amount;
    transType = 'expense';
    categoryName = 'Utang Bayad';
  } else {
    // User getting paid back -> This is an INCOME
    account.balance += amount;
    transType = 'income';
    categoryName = 'Utang Received';
  }

  debt.remainingAmount -= amount;
  
  if (debt.remainingAmount === 0) {
    debt.status = 'paid';
  } else {
    debt.status = 'partial';
  }

  await account.save();
  await debt.save();

  // Log Transaction
  const sysCategory = await getOrCreateSystemCategory(categoryName, transType === 'expense' ? 'Expense' : 'Income');
  const transaction = await Transaction.create({
    userId,
    accountId,
    categoryId: sysCategory._id,
    transactionType: transType,
    amount,
    merchant: debt.type === 'payable' 
      ? `Bayad Utang kay ${debt.personName}` 
      : `Kolekta Utang kay ${debt.personName}`,
    paymentMethod: account.accountName,
    notes: `Bayad para sa utang na may kabuuang halaga na ${debt.amount}`,
    debtId: debt._id
  });

  return { debt, account, transaction };
};

exports.deleteDebt = async (userId, debtId) => {
  const debt = await Debt.findOneAndDelete({ _id: debtId, userId });
  if (!debt) throw new AppError('Debt record not found', 404);
  return debt;
};
