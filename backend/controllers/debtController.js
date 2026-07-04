const debtService = require('../services/debtService');
const catchAsync = require('../utils/catchAsync');

exports.createDebt = catchAsync(async (req, res, next) => {
  const debt = await debtService.createDebt(req.user.id, req.body);
  res.status(201).json({
    status: 'success',
    data: { debt }
  });
});

exports.getUserDebts = catchAsync(async (req, res, next) => {
  const debts = await debtService.getUserDebts(req.user.id);
  res.status(200).json({
    status: 'success',
    results: debts.length,
    data: { debts }
  });
});

exports.recordPayment = catchAsync(async (req, res, next) => {
  const { amount, accountId } = req.body;
  const result = await debtService.recordPayment(req.user.id, req.params.id, { amount, accountId });
  res.status(200).json({
    status: 'success',
    message: 'Nailista na ang bayad sa utang!',
    data: result
  });
});

exports.deleteDebt = catchAsync(async (req, res, next) => {
  await debtService.deleteDebt(req.user.id, req.params.id);
  res.status(200).json({
    status: 'success',
    message: 'Nabura na ang utang sa listahan.'
  });
});
