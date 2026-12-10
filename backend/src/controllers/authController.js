const crypto = require('crypto');
const mongoose = require('mongoose');
const User = require('../models/User');
const Provider = require('../models/Provider');
const { generateToken } = require('../utils/generateToken');
const { sendEmail, emailTemplates } = require('../utils/email');

exports.register = async (req, res, next) => {
  try {
    if (mongoose.connection.readyState !== 1)
      return res.status(503).json({ success: false, message: 'Database is temporarily unavailable. Please try again shortly.' });

    const { name, password, confirmPassword, phone, role, businessName, gstin, qualification, regNumber, displayName } = req.body;
    const emailAddress = req.body.email?.trim().toLowerCase();
    if (!emailAddress) return res.status(400).json({ success: false, message: 'Email is required' });
    if (!password || password.length < 6) return res.status(400).json({ success: false, message: 'Password must be at least 6 characters' });
    if (password !== confirmPassword) return res.status(400).json({ success: false, message: 'Passwords do not match' });

    if (await User.findOne({ email: emailAddress })) return res.status(400).json({ success: false, message: 'Email already registered' });

    const user = await User.create({ name, email: emailAddress, passwordHash: password, phone, role: role || 'user', businessName, gstin });

    if (role === 'provider') {
      await Provider.create({ userId: user._id, displayName: displayName || name, qualification, regNumber });
    }

    await sendEmail({ to: emailAddress, subject: 'Welcome to VyaparSetu!', html: emailTemplates.welcome(name) }).catch(() => {});

    res.status(201).json({ success: true, token: generateToken(user._id), user });
  } catch (err) { next(err); }
};

exports.login = async (req, res, next) => {
  try {
    if (mongoose.connection.readyState !== 1)
      return res.status(503).json({ success: false, message: 'Database is temporarily unavailable. Please try again shortly.' });

    const emailAddress = req.body.email?.trim().toLowerCase();
    const { password } = req.body;
    const user = await User.findOne({ email: emailAddress }).select('+passwordHash');
    if (!user || !(await user.matchPassword(password))) {
      return res.status(401).json({ success: false, message: 'Invalid email or password' });
    }
    if (!user.isActive) return res.status(403).json({ success: false, message: 'Account deactivated. Contact support.' });

    let providerProfile = null;
    if (user.role === 'provider') providerProfile = await Provider.findOne({ userId: user._id });

    res.json({ success: true, token: generateToken(user._id), user, providerProfile });
  } catch (err) { next(err); }
};

exports.logout = async (req, res) => {
  res.json({ success: true, message: 'Logged out successfully' });
};

exports.getMe = async (req, res) => {
  let providerProfile = null;
  if (req.user.role === 'provider') providerProfile = await Provider.findOne({ userId: req.user._id });
  res.json({ success: true, user: req.user, providerProfile });
};

exports.updateProfile = async (req, res, next) => {
  try {
    const { name, phone, businessName, gstin, udyamNumber, businessType, billingAddress } = req.body;
    const user = await User.findByIdAndUpdate(req.user._id, { name, phone, businessName, gstin, udyamNumber, businessType, billingAddress }, { new: true, runValidators: true });
    res.json({ success: true, user });
  } catch (err) { next(err); }
};

exports.forgotPassword = async (req, res, next) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      return res.status(503).json({ success: false, message: 'Database is temporarily unavailable. Please try again shortly.' });
    }

    const emailAddress = req.body.email?.trim().toLowerCase();
    const user = await User.findOne({ email: emailAddress });
    if (!user) return res.status(404).json({ success: false, message: 'No account with that email' });

    const resetToken = crypto.randomBytes(20).toString('hex');
    user.resetPasswordToken = crypto.createHash('sha256').update(resetToken).digest('hex');
    user.resetPasswordExpire = Date.now() + 10 * 60 * 1000;
    await user.save({ validateBeforeSave: false });

    const resetUrl = `${process.env.CLIENT_URL}/reset-password/${resetToken}`;
    let sent = false;
    try {
      sent = await sendEmail({ to: user.email, subject: 'Password Reset - VyaparSetu', html: emailTemplates.passwordReset(resetUrl) });
    } catch (emailError) {
      user.resetPasswordToken = undefined;
      user.resetPasswordExpire = undefined;
      await user.save({ validateBeforeSave: false });
      throw emailError;
    }
    if (!sent) return res.status(503).json({ success: false, message: 'Password reset email is not configured yet' });

    res.json({ success: true, message: 'Password reset email sent' });
  } catch (err) { next(err); }
};

exports.resetPassword = async (req, res, next) => {
  try {
    const resetPasswordToken = crypto.createHash('sha256').update(req.params.token).digest('hex');
    const user = await User.findOne({ resetPasswordToken, resetPasswordExpire: { $gt: Date.now() } });
    if (!user) return res.status(400).json({ success: false, message: 'Invalid or expired reset token' });

    user.passwordHash = req.body.password;
    user.resetPasswordToken = undefined;
    user.resetPasswordExpire = undefined;
    await user.save();

    res.json({ success: true, token: generateToken(user._id), message: 'Password reset successful' });
  } catch (err) { next(err); }
};

exports.changePassword = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id).select('+passwordHash');
    if (!(await user.matchPassword(req.body.currentPassword))) {
      return res.status(400).json({ success: false, message: 'Current password is incorrect' });
    }
    user.passwordHash = req.body.newPassword;
    await user.save();
    res.json({ success: true, message: 'Password changed successfully' });
  } catch (err) { next(err); }
};
