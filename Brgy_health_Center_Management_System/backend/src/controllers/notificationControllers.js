import notification_models from "../models/notificationModels.js";

/**
 * Notification Controllers
 * Layunin: Huminggil sa lahat ng HTTP request para sa pamamahalaan ng notifications
 * Mga Route: /api/notifications/*
 */
const notification_controllers = {
    /**
     * Kumuha ng admin notifications
     * Layunin: Kunin ang lahat ng notifications para sa admin dashboard
     * Route: GET /api/notifications/admin
     * Returns: { data: notifications[], unread: count }
     */
    getAdmin: async (_req, res) => {
        try {
            const data = await notification_models.getAdminNotifications(30);
            const unread = await notification_models.getUnreadCount("admin");
            res.json({ success: true, data, unread });
        } catch (error) {
            res.status(500).json({ success: false, message: error.message });
        }
    },

    /**
     * Kumuha ng user notifications
     * Layunin: Kunin ang notifications para sa partikular na user/pasiente
     * Route: GET /api/notifications/user?email=...
     * Query Params: email - Email address ng user
     * Returns: { data: notifications[], unread: count }
     */
    getUser: async (req, res) => {
        try {
            const { email } = req.query;
            if (!email) return res.status(400).json({ success: false, message: "Email is required." });
            const data = await notification_models.getByRecipient(email, 30);
            const unread = await notification_models.getUnreadCount("user", email);
            res.json({ success: true, data, unread });
        } catch (error) {
            res.status(500).json({ success: false, message: error.message });
        }
    },

    /**
     * Markahan ang notification bilang nabasa
     * Layunin: I-update ang read status ng isang notification
     * Route: PUT /api/notifications/:id/read
     * Params: id - ID ng notification
     * Returns: Success message
     */
    markAsRead: async (req, res) => {
        try {
            await notification_models.markAsRead(req.params.id);
            res.json({ success: true, message: "Marked as read." });
        } catch (error) {
            res.status(500).json({ success: false, message: error.message });
        }
    },

    /**
     * Markahan ang lahat ng notifications bilang nabasa
     * Layunin: Bulk update ng read status para sa user type o partikular na user
     * Route: PUT /api/notifications/mark-all-read
     * Request Body: { type, email }
     * Params: type - 'admin' or 'user', email - Email ng user (optional)
     * Returns: Success message
     */
    markAllRead: async (req, res) => {
        try {
            const { type, email } = req.body;
            await notification_models.markAllRead(type || "admin", email);
            res.json({ success: true, message: "All marked as read." });
        } catch (error) {
            res.status(500).json({ success: false, message: error.message });
        }
    },

    /**
     * Burahin ang notification
     * Layunin: Alisin ang notification permanently
     * Route: DELETE /api/notifications/:id
     * Params: id - ID ng notification
     * Returns: Success message
     */
    delete: async (req, res) => {
        try {
            await notification_models.remove(req.params.id);
            res.json({ success: true, message: "Notification deleted." });
        } catch (error) {
            res.status(500).json({ success: false, message: error.message });
        }
    }
};

export default notification_controllers;
