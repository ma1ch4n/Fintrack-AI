const PiggyJar = require('../models/PiggyJar');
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
      icon: type === 'Income' ? 'TrendingUp' : 'PiggyBank',
      color: '#22C55E'
    });
  }
  return category;
};

exports.createJar = async (userId, data) => {
  return await PiggyJar.create({
    ...data,
    userId
  });
};

exports.getUserJars = async (userId) => {
  return await PiggyJar.find({ userId, isActive: true }).populate('linkedAccount');
};

exports.dropCoin = async (userId, { jarId, accountId, amount }) => {
  const jar = await PiggyJar.findOne({ _id: jarId, userId, isActive: true });
  if (!jar) throw new AppError('Savings jar not found or inactive', 404);

  const account = await Account.findOne({ _id: accountId, userId });
  if (!account) throw new AppError('Source wallet account not found', 404);

  if (account.balance < amount) {
    throw new AppError('Kulang ang laman ng iyong wallet para makapaghulog.', 400);
  }

  // Deduct from account, add to jar
  account.balance -= amount;
  jar.currentAmount += amount;

  await account.save();
  await jar.save();

  // Create Transaction
  const sysCategory = await getOrCreateSystemCategory('Piggy Drop', 'Expense');
  const transaction = await Transaction.create({
    userId,
    accountId,
    categoryId: sysCategory._id,
    transactionType: 'expense',
    amount,
    merchant: `Hulog sa Alkansya: ${jar.name}`,
    paymentMethod: account.accountName,
    notes: `Manually dropped coins to Alkansya: ${jar.name}`,
    jarId: jar._id
  });

  return { jar, account, transaction };
};

exports.withdrawCoin = async (userId, { jarId, accountId, amount }) => {
  const jar = await PiggyJar.findOne({ _id: jarId, userId, isActive: true });
  if (!jar) throw new AppError('Savings jar not found or inactive', 404);

  if (jar.currentAmount < amount) {
    throw new AppError('Kulang ang laman ng iyong alkansya para rito.', 400);
  }

  const account = await Account.findOne({ _id: accountId, userId });
  if (!account) throw new AppError('Destination wallet account not found', 404);

  // Add to account, deduct from jar
  account.balance += amount;
  jar.currentAmount -= amount;

  await account.save();
  await jar.save();

  // Create Transaction
  const sysCategory = await getOrCreateSystemCategory('Piggy Withdrawal', 'Income');
  const transaction = await Transaction.create({
    userId,
    accountId,
    categoryId: sysCategory._id,
    transactionType: 'income',
    amount,
    merchant: `Bawi sa Alkansya: ${jar.name}`,
    paymentMethod: account.accountName,
    notes: `Withdrew savings from Alkansya: ${jar.name}`,
    jarId: jar._id
  });

  return { jar, account, transaction };
};

exports.breakJar = async (userId, jarId) => {
  const jar = await PiggyJar.findOne({ _id: jarId, userId, isActive: true });
  if (!jar) throw new AppError('Savings jar not found or inactive', 404);

  const accountId = jar.linkedAccount;
  if (!accountId) {
    throw new AppError('No linked account configured to withdraw savings', 400);
  }

  const account = await Account.findOne({ _id: accountId, userId });
  if (!account) throw new AppError('Linked wallet account not found', 404);

  const totalAmount = jar.currentAmount;

  if (totalAmount > 0) {
    account.balance += totalAmount;
    await account.save();

    // Create Transaction
    const sysCategory = await getOrCreateSystemCategory('Alkansya Basag', 'Income');
    await Transaction.create({
      userId,
      accountId,
      categoryId: sysCategory._id,
      transactionType: 'income',
      amount: totalAmount,
      merchant: `Basag Alkansya: ${jar.name}`,
      paymentMethod: account.accountName,
      notes: `Binasag ang Alkansya: ${jar.name}. Total refund: ${totalAmount}`,
      jarId: jar._id
    });
  }

  jar.currentAmount = 0;
  jar.isActive = false;
  await jar.save();

  return { jar, account, refundedAmount: totalAmount };
};
