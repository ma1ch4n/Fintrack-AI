const Account = require('../models/Account');
const catchAsync = require('../utils/catchAsync');
const AppError = require('../utils/AppError');

exports.getAccounts = catchAsync(async (req, res, next) => {
  const accounts = await Account.find({ userId: req.user.id });
  res.status(200).json({
    status: 'success',
    results: accounts.length,
    data: { accounts }
  });
});

exports.createAccount = catchAsync(async (req, res, next) => {
  const account = await Account.create({
    ...req.body,
    userId: req.user.id
  });
  res.status(201).json({
    status: 'success',
    data: { account }
  });
});
