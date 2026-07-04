const piggyService = require('../services/piggyService');
const catchAsync = require('../utils/catchAsync');

exports.createJar = catchAsync(async (req, res, next) => {
  const jar = await piggyService.createJar(req.user.id, req.body);
  res.status(201).json({
    status: 'success',
    data: { jar }
  });
});

exports.getUserJars = catchAsync(async (req, res, next) => {
  const jars = await piggyService.getUserJars(req.user.id);
  res.status(200).json({
    status: 'success',
    results: jars.length,
    data: { jars }
  });
});

exports.dropCoin = catchAsync(async (req, res, next) => {
  const { jarId, accountId, amount } = req.body;
  const result = await piggyService.dropCoin(req.user.id, { jarId, accountId, amount });
  res.status(200).json({
    status: 'success',
    message: 'Kling! Nahulog na ang barya sa iyong alkansya.',
    data: result
  });
});

exports.withdrawCoin = catchAsync(async (req, res, next) => {
  const { jarId, accountId, amount } = req.body;
  const result = await piggyService.withdrawCoin(req.user.id, { jarId, accountId, amount });
  res.status(200).json({
    status: 'success',
    message: 'Nakuha na ang barya sa iyong alkansya.',
    data: result
  });
});

exports.breakJar = catchAsync(async (req, res, next) => {
  const result = await piggyService.breakJar(req.user.id, req.params.id);
  res.status(200).json({
    status: 'success',
    message: 'Binasag na ang iyong Alkansya! Naibalik na ang ipon sa iyong default wallet.',
    data: result
  });
});
