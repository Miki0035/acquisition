import {
    fetchAllUsers,
    fetchUserById,
    editUser,
    removeUser,
} from "#controllers/users.controller.js";
import {
    authenticateToken,
    requireAdmin,
} from "#middleware/auth.middleware.js";
import express from "express";

const router = express.Router();

// Get all users - requires authentication
router.get("/", authenticateToken, fetchAllUsers);

// Get user by ID - requires authentication
router.get("/:id", authenticateToken, fetchUserById);

// Update user - requires authentication, users can only edit themselves unless admin
router.put("/:id", authenticateToken, editUser);

// Delete user - requires admin privileges
router.delete("/:id", authenticateToken, requireAdmin, removeUser);

export default router;
