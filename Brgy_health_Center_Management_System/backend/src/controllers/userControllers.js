import user_models from "../models/userModels.js";
import validators from "../validators/validators.js";
import notification_models from "../models/notificationModels.js";
import session_models from "../models/sessionModels.js";
import bcrypt from "bcrypt";
import { generateToken } from "../middleware/auth.js";
import { resetAttempts } from "../middleware/rateLimiter.js";

// OBJECT FUNCTION LITERAL
const user_controllers = {
    login: async (request, response) => {
        try {
            const { username, password } = request.body;

            if (!username || !password) {
                return response.status(400).json({ success: false, message: "Email and password are required." });
            }

            const user = await user_models.getByUsername(username);
            if (!user) {
                return response.status(401).json({ success: false, message: "Account not found. Please check your email or sign up." });
            }

            const isMatch = await bcrypt.compare(password, user.password);
            if (!isMatch) {
                return response.status(401).json({ success: false, message: "Incorrect password. Please try again." });
            }

            // Generate JWT token
            const token = generateToken({ id: user.id, username: user.username, role: "user" });

            // Reset rate limiter on success
            resetAttempts(request);

            response.status(200).json({
                success: true,
                message: "Login successful!",
                token,
                data: {
                    id: user.id,
                    fullname: user.fullname,
                    username: user.username,
                },
            });
        } catch (error) {
            response.status(500).json({ success: false, message: `Error: ${error.message}` });
        }
    },

    insert: async (request, response) => {
        try {
            const { fullname, username, password } = request.body;

            if (!password || password.length < 6) {
                return response.status(400).json({ message: "Password must be at least 6 characters long." });
            }

            const usernameExist = await validators.usernameExist(username);

            if (usernameExist.length > 0) {
                response.status(409).json({ message: "Username already exist!" });
                return;
            }

            const result = await user_models.addUser(fullname, username, password);

            if (result || result.length > 0) {
                response.status(201).json({ message: "Account created!" });   
                return;
            }
            throw Error(error);
        } 
        catch (error) {
            response.status(500).json({ message: `Error: ${error.message}` });    
        }
    },

    get: async (_request, response) => {
        try {
            const result = await user_models.getUser();

             if (result || result.length > 0) {
                response.status(201).json({ data: result });   
                return;
            }
        } 
        catch (error) {
            response.status(500).json({ message: `Error: ${error.message}` });    
        }
    },

    edit: async (request, response) => {
        try {
            const id = request.params.id;
            const { fullname, username, password, adminName } = request.body;

            const passwordChanged = password && password !== "KEEP_EXISTING";

            let result;
            if (!passwordChanged) {
                result = await user_models.editUserInfo(fullname, username, id);
            } else {
                result = await user_models.editUser(fullname, username, password, id);
            }

            if (result.affectedRows === 1) {
                // Notify user if password was changed by admin
                if (passwordChanged && username) {
                    try {
                        await notification_models.add(
                            "user",
                            username,
                            "Password Changed",
                            `Your password was changed by ${adminName || "Admin"}. If you did not request this, please contact the admin immediately.`,
                            "/profile"
                        );
                    } catch (_) {}
                }
                response.status(201).json({ message: "Update successfully" });
            }
            else {
                response.status(409).json({ message: "User does not exist" });
            }
        } 
        catch (error) {
            response.status(500).json({ message: `Error: ${error.message}` });    
        }
    },

    changePassword: async (request, response) => {
        try {
            const { username, currentPassword, newPassword } = request.body;

            if (!username || !currentPassword || !newPassword) {
                return response.status(400).json({ message: "All fields are required." });
            }

            if (newPassword.length < 6) {
                return response.status(400).json({ message: "New password must be at least 6 characters." });
            }

            const user = await user_models.getByUsername(username);
            if (!user) {
                return response.status(404).json({ message: "User not found." });
            }

            const isMatch = await bcrypt.compare(currentPassword, user.password);
            if (!isMatch) {
                return response.status(401).json({ message: "Current password is incorrect." });
            }

            await user_models.changePassword(username, newPassword);
            response.status(200).json({ message: "Password changed successfully!" });
        } catch (error) {
            response.status(500).json({ message: `Error: ${error.message}` });
        }
    },

    delete: async (request, response) => {
        try {
            const id = request.params.id;

            // Look up user before deleting to clean up their session
            const allUsers = await user_models.getUser();
            const userToDelete = allUsers.find((u) => u.id === Number(id));

            const result = await user_models.deleteUser(id);

            if (result.affectedRows === 1) {
                // Remove online session if user was logged in
                if (userToDelete?.username) {
                    try { await session_models.logout(userToDelete.username); } catch (_) {}
                }
                response.status(201).json({ message: "Delete successfully" });
            }
            else {
                response.status(409).json({ message: "User does not exist" });
            }
        } 
        catch (error) {
            response.status(500).json({ message: `Error: ${error.message}` });    
        }
    }
};

export default user_controllers;