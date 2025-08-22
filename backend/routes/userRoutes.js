import express from 'express';
import {authenticateToken, authorizeUserSelf} from '../middleware/authMiddleware.js';
import {getUserBySlug, deleteUser, updateUser} from "../controllers/userController.js";

const router = express.Router();

router.get("/:userSlug", authenticateToken, getUserBySlug); // All events

router.put("/:userSlug/edit-account", authenticateToken, authorizeUserSelf, updateUser); // update user account

router.delete("/delete/:userSlug", authenticateToken, authorizeUserSelf, deleteUser); // Delete user account

export default router;