import { asyncHandler } from '../../utils/asyncHandler.js';
import { ApiResponse } from '../../utils/ApiResponse.js';
import { env } from '../../config/env.js';
import * as authService from './auth.service.js';

const cookieOptions = {
  httpOnly: true,
  secure: env.NODE_ENV === 'production',
  sameSite: env.NODE_ENV === 'production' ? 'strict' : 'lax',
  maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
};

export const signup = asyncHandler(async (req, res) => {
  const result = await authService.registerUser(req.body);
  res.cookie('refreshToken', result.refreshToken, cookieOptions);
  return res
    .status(201)
    .json(
      ApiResponse.created(
        { user: result.user, accessToken: result.accessToken },
        'User registered successfully'
      )
    );
});

export const login = asyncHandler(async (req, res) => {
  const result = await authService.loginUser(req.body);
  res.cookie('refreshToken', result.refreshToken, cookieOptions);
  return res
    .status(200)
    .json(
      ApiResponse.success(
        { user: result.user, accessToken: result.accessToken },
        'Logged in successfully'
      )
    );
});

export const refreshToken = asyncHandler(async (req, res) => {
  const token = req.cookies?.refreshToken || req.body?.refreshToken;
  const result = await authService.refreshAccessToken(token);
  res.cookie('refreshToken', result.refreshToken, cookieOptions);
  return res
    .status(200)
    .json(
      ApiResponse.success(
        { user: result.user, accessToken: result.accessToken },
        'Token refreshed successfully'
      )
    );
});

export const logout = asyncHandler(async (req, res) => {
  if (req.user?._id) {
    await authService.logoutUser(req.user._id);
  }
  res.clearCookie('refreshToken', cookieOptions);
  res.clearCookie('accessToken');
  return res.status(200).json(ApiResponse.success(null, 'Logged out successfully'));
});

export const forgotPassword = asyncHandler(async (req, res) => {
  await authService.requestPasswordReset(req.body.email);
  return res
    .status(200)
    .json(ApiResponse.success(null, 'If that email is registered, a password reset link has been sent.'));
});

export const resetPassword = asyncHandler(async (req, res) => {
  await authService.resetPassword(req.body.token, req.body.newPassword);
  return res
    .status(200)
    .json(ApiResponse.success(null, 'Password has been reset successfully. You can now log in.'));
});

export const getMe = asyncHandler(async (req, res) => {
  return res.status(200).json(ApiResponse.success(req.user, 'Current user profile retrieved'));
});
