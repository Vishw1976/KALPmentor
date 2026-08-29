import { asyncHandler } from '../../utils/asyncHandler.js';
import { ApiResponse } from '../../utils/ApiResponse.js';
import * as usersService from './users.service.js';

export const getUsers = asyncHandler(async (req, res) => {
  const result = await usersService.listUsers(req.query);
  return res.status(200).json(ApiResponse.success(result.users, 'Users retrieved', 200, result.pagination));
});

export const updateRole = asyncHandler(async (req, res) => {
  const updatedUser = await usersService.updateUserRoleAndStatus(req.params.id, req.body, req.user);
  return res.status(200).json(ApiResponse.success(updatedUser, 'User updated successfully'));
});
