const Transaction = require('../models/Transaction');
const Account = require('../models/Account');
const Category = require('../models/Category');
const PiggyJar = require('../models/PiggyJar');
const AppError = require('../utils/AppError');
const catchAsync = require('../utils/catchAsync');

// Helper to trigger roundup spare change drops
const triggerRoundup = async (userId, accountId, amount) => {
  const account = await Account.findById(accountId);
  if (!account) return 0;

  // Find linked active piggy jar
  const linkedJar = await PiggyJar.findOne({
    userId,
    linkedAccount: accountId,
    roundUpEnabled: true,
    isActive: true
  });
  if (!linkedJar) return 0;

  const roundTo = linkedJar.roundUpTo || 10;
  const roundUpAmount = (Math.ceil(amount / roundTo) * roundTo) - amount;

  if (roundUpAmount > 0 && account.balance >= roundUpAmount) {
    // Deduct from account, add to jar
    account.balance -= roundUpAmount;
    linkedJar.currentAmount += roundUpAmount;
    await account.save();
    await linkedJar.save();

    // Find or create Roundup Category
    let roundupCat = await Category.findOne({ name: 'Piggy Drop', type: 'Expense', userId: null });
    if (!roundupCat) {
      roundupCat = await Category.create({
        name: 'Piggy Drop',
        type: 'Expense',
        userId: null,
        icon: 'PiggyBank',
        color: '#22C55E'
      });
    }

    await Transaction.create({
      userId,
      accountId,
      categoryId: roundupCat._id,
      transactionType: 'roundup',
      amount: roundUpAmount,
      merchant: `Auto Roundup Drop: ${linkedJar.name}`,
      notes: `Automated roundup of ₱${roundUpAmount} from transaction of ₱${amount}`,
      jarId: linkedJar._id
    });

    return roundUpAmount;
  }
  return 0;
};

exports.getTransactions = catchAsync(async (req, res, next) => {
  const filter = { userId: req.user.id };
  
  const transactions = await Transaction.find(filter)
    .populate('accountId')
    .populate('categoryId')
    .sort({ transactionDate: -1, createdAt: -1 });

  res.status(200).json({
    status: 'success',
    results: transactions.length,
    data: { transactions }
  });
});

exports.createTransaction = catchAsync(async (req, res, next) => {
  const { accountId, categoryId, transactionType, amount } = req.body;

  const account = await Account.findOne({ _id: accountId, userId: req.user.id });
  if (!account) throw new AppError('Wallet account not found', 404);

  // Update account balance
  if (transactionType === 'income') {
    account.balance += Number(amount);
  } else if (transactionType === 'expense') {
    if (account.balance < amount) {
      throw new AppError('Kulang ang laman ng iyong wallet para rito.', 400);
    }
    account.balance -= Number(amount);
  }
  await account.save();

  const transaction = await Transaction.create({
    ...req.body,
    userId: req.user.id
  });

  // Run roundup trigger if it's an expense
  let roundUpApplied = 0;
  if (transactionType === 'expense') {
    roundUpApplied = await triggerRoundup(req.user.id, accountId, Number(amount));
  }

  res.status(201).json({
    status: 'success',
    data: {
      transaction,
      roundUpApplied
    }
  });
});

exports.quickAddExpense = catchAsync(async (req, res, next) => {
  const { amount, categoryName, note } = req.body;

  if (!amount || !categoryName) {
    throw new AppError('Please provide an amount and category', 400);
  }

  // Find user's default account
  let account = await Account.findOne({ userId: req.user.id, isDefault: true });
  if (!account) {
    // Fallback to first account found
    account = await Account.findOne({ userId: req.user.id });
  }
  if (!account) {
    throw new AppError('No active wallet accounts found. Please add an account first.', 400);
  }

  if (account.balance < amount) {
    throw new AppError('Ay, parang kulang ang laman ng iyong wallet para rito.', 400);
  }

  // Find or create Category
  let category = await Category.findOne({ name: categoryName, type: 'Expense', userId: req.user.id });
  if (!category) {
    category = await Category.findOne({ name: categoryName, type: 'Expense', userId: null });
  }
  if (!category) {
    category = await Category.create({
      name: categoryName,
      type: 'Expense',
      userId: req.user.id,
      icon: 'Tags',
      color: '#4ADE80'
    });
  }

  // Deduct balance
  account.balance -= Number(amount);
  await account.save();

  const transaction = await Transaction.create({
    userId: req.user.id,
    accountId: account._id,
    categoryId: category._id,
    transactionType: 'expense',
    amount: Number(amount),
    merchant: `${categoryName} logging`,
    notes: note || 'Quick daily logger log',
    transactionDate: new Date()
  });

  const roundUpApplied = await triggerRoundup(req.user.id, account._id, Number(amount));

  res.status(201).json({
    status: 'success',
    message: 'Nailista na ang gastos!',
    data: {
      transaction,
      roundUpApplied
    }
  });
});

exports.deleteTransaction = catchAsync(async (req, res, next) => {
  const transaction = await Transaction.findOne({ _id: req.params.id, userId: req.user.id });
  if (!transaction) throw new AppError('Transaction not found', 404);

  const account = await Account.findOne({ _id: transaction.accountId, userId: req.user.id });
  if (account) {
    // Reverse balance
    if (transaction.transactionType === 'income') {
      account.balance -= transaction.amount;
    } else if (transaction.transactionType === 'expense' || transaction.transactionType === 'roundup') {
      account.balance += transaction.amount;
    }
    await account.save();
  }

  // Refund jar if linked
  if (transaction.jarId) {
    const jar = await PiggyJar.findOne({ _id: transaction.jarId, userId: req.user.id });
    if (jar) {
      jar.currentAmount -= transaction.amount;
      await jar.save();
    }
  }

  await Transaction.findByIdAndDelete(req.params.id);

  res.status(200).json({
    status: 'success',
    message: 'Nabura na ang transaksyon.'
  });
});
