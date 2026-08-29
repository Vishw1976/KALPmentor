import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import jwt from 'jsonwebtoken';
import { User } from '../users/user.model.js';
import { Vendor } from '../vendors/vendor.model.js';
import { ApiError } from '../../utils/ApiError.js';
import { env } from '../../config/env.js';
import { sendEmail } from '../../config/mailer.js';
import { recordActivity } from '../activityLog/activityLog.service.js';
import { createNotification } from '../notification/notification.service.js';

export const generateTokens = (user) => {
  const payload = {
    id: user._id,
    email: user.email,
    role: user.role,
    vendorProfileRef: user.vendorProfileRef,
  };

  const accessToken = jwt.sign(payload, env.JWT_ACCESS_SECRET, {
    expiresIn: env.JWT_ACCESS_EXPIRES_IN,
  });

  const refreshToken = jwt.sign({ id: user._id }, env.JWT_REFRESH_SECRET, {
    expiresIn: env.JWT_REFRESH_EXPIRES_IN,
  });

  return { accessToken, refreshToken };
};

export const registerUser = async (data) => {
  const existingUser = await User.findOne({ email: data.email });
  if (existingUser) {
    throw ApiError.conflict('An account with this email already exists');
  }

  const salt = await bcrypt.genSalt(10);
  const passwordHash = await bcrypt.hash(data.password, salt);

  const user = new User({
    name: data.name,
    email: data.email,
    passwordHash,
    role: data.role || 'vendor',
  });

  if (data.role === 'vendor') {
    const vendor = await Vendor.create({
      userRef: user._id,
      companyName: data.companyName || `${data.name} Enterprises`,
      category: data.category || ['General'],
      gstNumber: data.gstNumber || '27AAAAA0000A1Z5',
      contactPerson: data.contactPerson || data.name,
      phone: data.phone || '9999999999',
      email: data.email,
      address: data.address || 'Vendor Address',
      status: 'pending', // Awaits Admin approval as per PRD
    });

    user.vendorProfileRef = vendor._id;
  }

  await user.save();

  // Audit activity
  await recordActivity({
    entityType: 'User',
    entityId: user._id,
    action: 'USER_REGISTERED',
    performedByRef: user._id,
    metadata: { role: user.role },
  });

  if (user.role === 'vendor') {
    await createNotification({
      type: 'VENDOR_REGISTRATION',
      message: `New vendor ${data.companyName || user.name} registered and is awaiting admin approval.`,
      relatedEntity: { type: 'Vendor', id: user.vendorProfileRef },
      targetRole: 'admin',
    });
  }

  const tokens = generateTokens(user);
  user.refreshToken = tokens.refreshToken;
  await user.save();

  return { user, ...tokens };
};

export const loginUser = async ({ email, password }) => {
  const user = await User.findOne({ email }).populate('vendorProfileRef');
  if (!user) {
    throw ApiError.unauthorized('Invalid email or password');
  }

  if (user.isLocked()) {
    const minutesLeft = Math.ceil((user.lockUntil - Date.now()) / 60000);
    throw ApiError.forbidden(
      `Account locked due to too many failed attempts. Try again in ${minutesLeft} minute(s).`
    );
  }

  if (!user.isActive) {
    throw ApiError.forbidden('Account has been suspended or deactivated');
  }

  const isMatch = await user.comparePassword(password);
  if (!isMatch) {
    user.failedLoginAttempts += 1;
    if (user.failedLoginAttempts >= 5) {
      user.lockUntil = new Date(Date.now() + 15 * 60 * 1000); // 15 min lock
      await user.save();
      throw ApiError.forbidden('Account locked for 15 minutes due to 5 failed login attempts');
    }
    await user.save();
    throw ApiError.unauthorized('Invalid email or password');
  }

  // Reset failed attempts on success
  user.failedLoginAttempts = 0;
  user.lockUntil = null;
  user.lastLoginAt = new Date();

  const tokens = generateTokens(user);
  user.refreshToken = tokens.refreshToken;
  await user.save();

  return { user, ...tokens };
};

export const refreshAccessToken = async (token) => {
  if (!token) {
    throw ApiError.unauthorized('Refresh token is required');
  }

  let decoded;
  try {
    decoded = jwt.verify(token, env.JWT_REFRESH_SECRET);
  } catch (err) {
    throw ApiError.unauthorized('Invalid or expired refresh token');
  }

  const user = await User.findById(decoded.id).populate('vendorProfileRef');
  if (!user || user.refreshToken !== token) {
    throw ApiError.unauthorized('Refresh token is invalid or has been revoked');
  }

  const tokens = generateTokens(user);
  user.refreshToken = tokens.refreshToken;
  await user.save();

  return { user, ...tokens };
};

export const logoutUser = async (userId) => {
  await User.findByIdAndUpdate(userId, { refreshToken: null });
  return true;
};

export const requestPasswordReset = async (email) => {
  const user = await User.findOne({ email });
  if (!user) {
    // Return true silently to prevent email enumeration
    return true;
  }

  const resetToken = crypto.randomBytes(32).toString('hex');
  user.resetPasswordToken = crypto.createHash('sha256').update(resetToken).digest('hex');
  user.resetPasswordExpires = new Date(Date.now() + 30 * 60 * 1000); // 30 mins
  await user.save();

  const resetUrl = `${env.CLIENT_URL}/reset-password?token=${resetToken}`;
  await sendEmail({
    to: user.email,
    subject: 'VendorBridge - Password Reset Request',
    text: `You requested a password reset. Click the link below to set a new password:\n\n${resetUrl}\n\nLink expires in 30 minutes.`,
  });

  return true;
};

export const resetPassword = async (rawToken, newPassword) => {
  const hashedToken = crypto.createHash('sha256').update(rawToken).digest('hex');

  const user = await User.findOne({
    resetPasswordToken: hashedToken,
    resetPasswordExpires: { $gt: Date.now() },
  });

  if (!user) {
    throw ApiError.badRequest('Password reset token is invalid or has expired');
  }

  const salt = await bcrypt.genSalt(10);
  user.passwordHash = await bcrypt.hash(newPassword, salt);
  user.resetPasswordToken = null;
  user.resetPasswordExpires = null;
  user.failedLoginAttempts = 0;
  user.lockUntil = null;
  await user.save();

  return true;
};
