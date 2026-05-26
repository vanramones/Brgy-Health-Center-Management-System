import express from "express";
import multer from "multer";
import path from "path";
import user_controllers from "../controllers/userControllers.js";
import appointment_controllers from "../controllers/appointmentControllers.js";
import resident_controllers from "../controllers/residentControllers.js";
import medicine_controllers from "../controllers/medicineControllers.js";
import notification_controllers from "../controllers/notificationControllers.js";
import service_controllers from "../controllers/serviceControllers.js";
import errorLog_controllers from "../controllers/errorLogControllers.js";
import health_record_controllers from "../controllers/healthRecordControllers.js";
import admin_controllers from "../controllers/adminControllers.js";
import session_controllers from "../controllers/sessionControllers.js";
import { verifyToken, verifyAdmin } from "../middleware/auth.js";
import loginRateLimiter from "../middleware/rateLimiter.js";

const router = express.Router();

/* Error Detector / Health Routes */
router.get("/health", errorLog_controllers.health);
router.get("/errors", errorLog_controllers.getErrors);
router.delete("/errors", errorLog_controllers.clearErrors);

/* Multer config for medicine images */
const medicineStorage = multer.diskStorage({
    destination: (_req, _file, cb) => cb(null, "uploads/medicines"),
    filename: (_req, file, cb) => cb(null, Date.now() + path.extname(file.originalname)),
});
const uploadMedicine = multer({
    storage: medicineStorage,
    limits: { fileSize: 5 * 1024 * 1024 },
    fileFilter: (_req, file, cb) => {
        const allowed = /jpeg|jpg|png|gif|webp/;
        const ext = allowed.test(path.extname(file.originalname).toLowerCase());
        const mime = allowed.test(file.mimetype);
        cb(ext && mime ? null : new Error("Only image files are allowed"), ext && mime);
    },
});

/* User Routes (public) */
router.post("/login-user", loginRateLimiter, user_controllers.login);
router.post("/add-user", user_controllers.insert);

/* User Routes (protected) */
router.get("/users", verifyAdmin, user_controllers.get);
router.put("/edit-user/:id", verifyAdmin, user_controllers.edit);
router.put("/change-password", verifyToken, user_controllers.changePassword);
router.delete("/delete-user/:id", verifyAdmin, user_controllers.delete);

/* Appointment Routes (protected) */
router.post("/appointments", verifyToken, appointment_controllers.create);
router.get("/appointments", verifyToken, appointment_controllers.getAll);
router.get("/appointments/user", verifyToken, appointment_controllers.getByUser);
router.get("/appointments/stats", verifyToken, appointment_controllers.getStats);
router.put("/appointments/:id/status", verifyAdmin, appointment_controllers.updateStatus);
router.delete("/appointments/:id", verifyAdmin, appointment_controllers.delete);

/* Resident Routes (protected - admin) */
router.post("/residents", verifyAdmin, resident_controllers.create);
router.get("/residents", verifyAdmin, resident_controllers.getAll);
router.get("/residents/stats", verifyAdmin, resident_controllers.getStats);
router.get("/residents/:id", verifyAdmin, resident_controllers.getById);
router.put("/residents/:id", verifyAdmin, resident_controllers.update);
router.delete("/residents/:id", verifyAdmin, resident_controllers.delete);

/* Medicine Routes (protected) */
router.post("/medicines", verifyAdmin, uploadMedicine.single("image"), medicine_controllers.create);
router.get("/medicines", verifyToken, medicine_controllers.getAll);
router.get("/medicines/available", verifyToken, medicine_controllers.getAvailable);
router.get("/medicines/stats", verifyToken, medicine_controllers.getStats);
router.get("/medicines/:id", verifyToken, medicine_controllers.getById);
router.put("/medicines/:id", verifyAdmin, uploadMedicine.single("image"), medicine_controllers.update);
router.delete("/medicines/:id", verifyAdmin, medicine_controllers.delete);

/* Service Routes (protected) */
router.get("/services", verifyToken, service_controllers.getAll);
router.get("/services/available", verifyToken, service_controllers.getAvailable);
router.get("/services/:id", verifyToken, service_controllers.getById);
router.post("/services", verifyAdmin, service_controllers.create);
router.put("/services/:id", verifyAdmin, service_controllers.update);
router.put("/services/:id/toggle", verifyAdmin, service_controllers.toggleAvailable);
router.delete("/services/:id", verifyAdmin, service_controllers.delete);

/* Health Record Routes (protected) */
router.post("/health-records", verifyAdmin, health_record_controllers.create);
router.get("/health-records", verifyToken, health_record_controllers.getAll);
router.get("/health-records/user", verifyToken, health_record_controllers.getByUser);
router.get("/health-records/resident/:id", verifyAdmin, health_record_controllers.getByResident);
router.put("/health-records/:id", verifyAdmin, health_record_controllers.update);
router.delete("/health-records/:id", verifyAdmin, health_record_controllers.delete);

/* Admin Management Routes */
router.post("/admins/login", loginRateLimiter, admin_controllers.login);
router.get("/admins", verifyAdmin, admin_controllers.getAll);
router.get("/admins/stats", verifyAdmin, admin_controllers.getStats);
router.get("/admins/:id", verifyAdmin, admin_controllers.getById);
router.post("/admins", verifyAdmin, admin_controllers.create);
router.put("/admins/:id", verifyAdmin, admin_controllers.update);
router.put("/admins/:id/password", verifyAdmin, admin_controllers.updatePassword);
router.delete("/admins/:id", verifyAdmin, admin_controllers.delete);

/* Notification Routes (protected) */
router.get("/notifications/admin", verifyAdmin, notification_controllers.getAdmin);
router.get("/notifications/user", verifyToken, notification_controllers.getUser);
router.put("/notifications/:id/read", verifyToken, notification_controllers.markAsRead);
router.put("/notifications/mark-all-read", verifyToken, notification_controllers.markAllRead);
router.delete("/notifications/:id", verifyToken, notification_controllers.delete);

/* Session / Online Tracking Routes */
router.post("/sessions/heartbeat", verifyToken, session_controllers.heartbeat);
router.post("/sessions/logout", verifyToken, session_controllers.logout);
router.get("/sessions/online", verifyToken, session_controllers.getOnline);

export default router;