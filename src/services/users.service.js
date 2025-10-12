import { db } from "#config/database.js";
import logger from "#config/logger.js";
import { users } from "#models/user.model.js";
import { eq } from "drizzle-orm";

export const getAllUsers = async () => {
    try {
        return await db
            .select({
                id: users.id,
                name: users.name,
                email: users.email,
                role: users.role,
                created_at: users.created_at,
                updated_at: users.updated_at,
            })
            .from(users);
    } catch (error) {
        logger.error("Error getting users", error);
        throw error;
    }
};

export const getUserById = async id => {
    try {
        const [user] = await db
            .select({
                id: users.id,
                name: users.name,
                email: users.email,
                role: users.role,
                created_at: users.created_at,
                updated_at: users.updated_at,
            })
            .from(users)
            .where(eq(users.id, id))
            .limit(1);

        if (!user) {
            throw new Error("User not found");
        }

        return user;
    } catch (error) {
        logger.error("Error getting user by ID", error);
        throw error;
    }
};

export const updateUser = async (id, updates) => {
    try {
        // Prepare update object with timestamp
        const updateData = {
            ...updates,
            updated_at: new Date(),
        };

        const [updatedUser] = await db
            .update(users)
            .set(updateData)
            .where(eq(users.id, id))
            .returning({
                id: users.id,
                name: users.name,
                email: users.email,
                role: users.role,
                created_at: users.created_at,
                updated_at: users.updated_at,
            });

        logger.info(`User ${id} updated successfully`);
        return updatedUser;
    } catch (error) {
        logger.error("Error updating user", error);
        throw error;
    }
};

export const deleteUser = async id => {
    try {
        // Check if user exists

        const [deletedUser] = await db
            .delete(users)
            .where(eq(users.id, id))
            .returning({
                id: users.id,
                name: users.name,
                email: users.email,
                role: users.role,
            });

        logger.info(`User ${id} deleted successfully`);
        return deletedUser;
    } catch (error) {
        logger.error("Error deleting user", error);
        throw error;
    }
};
