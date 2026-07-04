const crypto = require('crypto');
const User = require('../models/User');
const Account = require('../models/Account');
const PiggyJar = require('../models/PiggyJar');
const Debt = require('../models/Debt');
const Category = require('../models/Category');
const Transaction = require('../models/Transaction');
const AppError = require('../utils/AppError');
const sendEmail = require('../utils/sendEmail');

/**
 * Register a new user
 * @param {Object} userData
 * @returns {Promise<Object>}
 */
exports.registerUser = async userData => {
  const { fullname, email, password, monthlyIncome, currency, timezone } = userData;

  // Check if user already exists
  const existingUser = await User.findOne({ email });
  if (existingUser) {
    throw new AppError('Email is already registered. Please log in.', 400);
  }

  // Create new user
  const newUser = await User.create({
    fullname,
    email,
    password,
    monthlyIncome,
    currency,
    timezone
  });

  // Generate JWT token
  const token = newUser.generateJWT();

  // Hide password in response
  newUser.password = undefined;

  return { user: newUser, token };
};

/**
 * Authenticate login credentials
 * @param {String} email
 * @param {String} password
 * @returns {Promise<Object>}
 */
exports.loginUser = async (email, password) => {
  // Check if user exists and select password explicitly
  const user = await User.findOne({ email }).select('+password');
  if (!user || !(await user.comparePassword(password))) {
    throw new AppError('Incorrect email or password', 401);
  }

  // Update last login
  user.lastLogin = new Date();
  await user.save({ validateBeforeSave: false });

  // Generate token
  const token = user.generateJWT();

  // Hide password in response
  user.password = undefined;

  return { user, token };
};

/**
 * Handle password reset request email dispatch
 * @param {String} email
 * @param {String} protocol - HTTP or HTTPS
 * @param {String} host - req.get('host')
 * @returns {Promise<void>}
 */
exports.forgotPassword = async (email, protocol, host) => {
  // 1) Find user by email
  const user = await User.findOne({ email });
  if (!user) {
    throw new AppError('There is no user with that email address.', 404);
  }

  // 2) Generate the random reset token
  const resetToken = crypto.randomBytes(32).toString('hex');

  // 3) Store hashed token and expiration in database
  user.passwordResetToken = crypto
    .createHash('sha256')
    .update(resetToken)
    .digest('hex');

  user.passwordResetExpires = Date.now() + 10 * 60 * 1000; // 10 minutes from now

  await user.save({ validateBeforeSave: false });

  // 4) Send it to user's email
  const resetURL = `${protocol}://${host}/api/auth/reset-password/${resetToken}`;
  const message = `Forgot your password? Submit a PATCH request with your new password to: ${resetURL}.\nIf you didn't forget your password, please ignore this email!`;

  try {
    await sendEmail({
      email: user.email,
      subject: 'Your password reset token (valid for 10 min)',
      message
    });
  } catch (err) {
    user.passwordResetToken = undefined;
    user.passwordResetExpires = undefined;
    await user.save({ validateBeforeSave: false });

    console.error('Email failed to send:', err);
    throw new AppError('There was an error sending the email. Try again later.', 500);
  }
};

/**
 * Reset password using token
 * @param {String} token
 * @param {String} newPassword
 * @returns {Promise<Object>}
 */
exports.resetPassword = async (token, newPassword) => {
  // 1) Get user based on the hashed token
  const hashedToken = crypto
    .createHash('sha256')
    .update(token)
    .digest('hex');

  const user = await User.findOne({
    passwordResetToken: hashedToken,
    passwordResetExpires: { $gt: Date.now() }
  });

  // 2) If token has not expired, and there is user, set the new password
  if (!user) {
    throw new AppError('Token is invalid or has expired', 400);
  }

  user.password = newPassword;
  user.passwordResetToken = undefined;
  user.passwordResetExpires = undefined;
  await user.save(); // pre('save') hook will trigger and hash this new password

  // 3) Generate new JWT
  const jwtToken = user.generateJWT();

  // Hide password in response
  user.password = undefined;

  return { user, token: jwtToken };
};

/**
 * Complete onboarding wizard
 * @param {String} userId
 * @param {Object} data
 * @returns {Promise<Object>}
 */
exports.completeOnboarding = async (userId, data) => {
  const { language, accounts, dailyLimit, firstJar, firstDebt } = data;

  const user = await User.findById(userId);
  if (!user) throw new AppError('User not found', 404);

  user.language = language || 'english';
  user.dailyLimit = dailyLimit || 0;
  user.onboardingCompleted = true;
  await user.save();

  // 1) Initialize Accounts & transaction histories
  let defaultAccountObj = null;
  if (accounts && accounts.length > 0) {
    let initCategory = await Category.findOne({ name: 'Initial Balance', userId: null });
    if (!initCategory) {
      initCategory = await Category.create({
        name: 'Initial Balance',
        type: 'Income',
        userId: null,
        icon: 'Wallet',
        color: '#22C55E'
      });
    }

    for (let acc of accounts) {
      const createdAcc = await Account.create({
        userId,
        accountName: acc.name,
        accountType: acc.type || 'Cash',
        balance: acc.balance || 0,
        isDefault: acc.isDefault || false
      });

      if (acc.isDefault) {
        defaultAccountObj = createdAcc;
      }

      // Log Initial Balance Transaction
      if (acc.balance > 0) {
        await Transaction.create({
          userId,
          accountId: createdAcc._id,
          categoryId: initCategory._id,
          transactionType: 'income',
          amount: acc.balance,
          merchant: 'Initial Starting Balance',
          notes: `Starting funds logged on onboarding.`
        });
      }
    }
  }

  // 2) Initialize Alkansya if provided
  if (firstJar && firstJar.name) {
    await PiggyJar.create({
      userId,
      name: firstJar.name,
      targetAmount: firstJar.targetAmount || 0,
      roundUpEnabled: firstJar.roundUpEnabled || false,
      roundUpTo: firstJar.roundUpTo || 10,
      linkedAccount: defaultAccountObj ? defaultAccountObj._id : null
    });
  }

  // 3) Initialize first Utang if provided
  if (firstDebt && firstDebt.personName && firstDebt.amount > 0) {
    await Debt.create({
      userId,
      type: firstDebt.type,
      personName: firstDebt.personName,
      amount: firstDebt.amount,
      remainingAmount: firstDebt.amount,
      dueDate: firstDebt.dueDate || null,
      accountId: defaultAccountObj ? defaultAccountObj._id : null
    });
  }

  return user;
};
