const authService = require('../services/authService');
const catchAsync = require('../utils/catchAsync');

/**
 * Register a user
 */
exports.register = catchAsync(async (req, res, next) => {
  const { user, token } = await authService.registerUser(req.body);

  res.status(201).json({
    status: 'success',
    token,
    data: {
      user
    }
  });
});

/**
 * Login a user
 */
exports.login = catchAsync(async (req, res, next) => {
  const { email, password } = req.body;
  const { user, token } = await authService.loginUser(email, password);

  res.status(200).json({
    status: 'success',
    token,
    data: {
      user
    }
  });
});

/**
 * Logout user
 */
exports.logout = catchAsync(async (req, res, next) => {
  // Since JWT is stateless, the client simply discards the token.
  // We send a success message.
  res.status(200).json({
    status: 'success',
    message: 'Logged out successfully'
  });
});

/**
 * Trigger forgot password email link
 */
exports.forgotPassword = catchAsync(async (req, res, next) => {
  await authService.forgotPassword(
    req.body.email,
    req.protocol,
    req.get('host')
  );

  res.status(200).json({
    status: 'success',
    message: 'Token sent to email!'
  });
});

/**
 * Reset password using token
 */
exports.resetPassword = catchAsync(async (req, res, next) => {
  const { user, token } = await authService.resetPassword(
    req.params.token,
    req.body.password
  );

  res.status(200).json({
    status: 'success',
    token,
    data: {
      user
    }
  });
});

/**
 * Get authenticated user profile
 */
exports.getMe = catchAsync(async (req, res, next) => {
  res.status(200).json({
    status: 'success',
    data: {
      user: req.user
    }
  });
});

/**
 * Complete onboarding wizard
 */
exports.completeOnboarding = catchAsync(async (req, res, next) => {
  const user = await authService.completeOnboarding(req.user.id, req.body);
  res.status(200).json({
    status: 'success',
    message: 'Onboarding completed successfully',
    data: { user }
  });
});
