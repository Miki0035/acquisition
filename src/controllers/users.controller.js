import logger from "#config/logger.js";
import { getAllUsers, getUserById, updateUser, deleteUser } from "#services/users.service.js";
import { userIdSchema, updateUserSchema } from "#validations/users.validation.js";
import { formatValidation } from "#utils/format.js";

export const fetchAllUsers = async (req, res, next) => {
    try {
        logger.info("Getting users...");

        const allUsers = await getAllUsers();
        
        return res.json({
            message: "Successfully retrieved users",
            users: allUsers,
            count: allUsers.length
        });
    } catch (error) {
        logger.error(error);
        next(error);
    }
};

export const fetchUserById = async (req, res, next) => {
    try {
        const validationResult = userIdSchema.safeParse(req.params);
        if (!validationResult.success) {
            return res.status(400).json({
                error: "Validation failed",
                details: formatValidation(validationResult.error)
            });
        }

        const { id } = validationResult.data;
        logger.info(`Getting user by ID: ${id}`);

        const user = await getUserById(id);
        
        return res.json({
            message: "Successfully retrieved user",
            user
        });
    } catch (error) {
        logger.error("Get user by ID", error);
        if (error.message === "User not found") {
            return res.status(404).json({ error: "User not found" });
        }
        next(error);
    }
};

export const editUser = async (req, res, next) => {
    try {
        // Validate user ID from params
        const idValidationResult = userIdSchema.safeParse(req.params);
        if (!idValidationResult.success) {
            return res.status(400).json({
                error: "Validation failed",
                details: formatValidation(idValidationResult.error)
            });
        }

        // Validate update data from body
        const updateValidationResult = updateUserSchema.safeParse(req.body);
        if (!updateValidationResult.success) {
            return res.status(400).json({
                error: "Validation failed",
                details: formatValidation(updateValidationResult.error)
            });
        }

        const { id } = idValidationResult.data;
        const updates = updateValidationResult.data;

        // Authorization checks
        const currentUser = req.user;
        if (!currentUser) {
            return res.status(401).json({ error: "Authentication required" });
        }

        // Users can only edit their own information unless they're admin
        if (currentUser.role !== "admin" && currentUser.id !== id) {
            return res.status(403).json({
                error: "Forbidden",
                message: "You can only edit your own information"
            });
        }

        // Only admins can change roles
        if (updates.role && currentUser.role !== "admin") {
            return res.status(403).json({
                error: "Forbidden",
                message: "Only administrators can change user roles"
            });
        }

        logger.info(`Updating user ${id}`);

        const updatedUser = await updateUser(id, updates);
        
        return res.json({
            message: "User updated successfully",
            user: updatedUser
        });
    } catch (error) {
        logger.error("Update user", error);
        if (error.message === "User not found") {
            return res.status(404).json({ error: "User not found" });
        }
        next(error);
    }
};

export const removeUser = async (req, res, next) => {
    try {
        const validationResult = userIdSchema.safeParse(req.params);
        if (!validationResult.success) {
            return res.status(400).json({
                error: "Validation failed",
                details: formatValidation(validationResult.error)
            });
        }

        const { id } = validationResult.data;
        const currentUser = req.user;
        
        if (!currentUser) {
            return res.status(401).json({ error: "Authentication required" });
        }

        // Only admins can delete users, and they cannot delete themselves
        if (currentUser.role !== "admin") {
            return res.status(403).json({
                error: "Admin access required",
                message: "Only administrators can delete users"
            });
        }

        if (currentUser.id === id) {
            return res.status(400).json({
                error: "Cannot delete yourself",
                message: "Administrators cannot delete their own account"
            });
        }

        logger.info(`Deleting user ${id}`);

        const deletedUser = await deleteUser(id);
        
        return res.json({
            message: "User deleted successfully",
            user: deletedUser
        });
    } catch (error) {
        logger.error("Delete user", error);
        if (error.message === "User not found") {
            return res.status(404).json({ error: "User not found" });
        }
        next(error);
    }
};
