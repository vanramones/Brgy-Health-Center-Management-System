import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import * as fs from "node:fs";
import database from "./src/configs/database.js";

import user_models from "./src/models/userModels.js";
import appointment_models from "./src/models/appointmentModels.js";
import resident_models from "./src/models/residentModels.js";
import medicine_models from "./src/models/medicineModels.js";
import notification_models from "./src/models/notificationModels.js";
import service_models from "./src/models/serviceModels.js";
import health_record_models from "./src/models/healthRecordModels.js";
import admin_models from "./src/models/adminModels.js";
import session_models from "./src/models/sessionModels.js";
import logger from "./src/utils/logger.js";
import requestLogger from "./src/middleware/requestLogger.js";
import { notFoundHandler, globalErrorHandler } from "./src/middleware/errorHandler.js";
import router from "./src/routes/routes.js";

dotenv.config();

process.on("unhandledRejection", (reason) => {
    logger.error("Unhandled Promise Rejection", {
        reason: reason instanceof Error ? reason.message : String(reason),
        stack: reason instanceof Error ? reason.stack : undefined,
    });
});

process.on("uncaughtException", (error) => {
    logger.error("Uncaught Exception", { message: error.message, stack: error.stack });
    process.exit(1);
});

process.on("warning", (warning) => {
    logger.warn("Node Process Warning", {
        name: warning.name,
        message: warning.message,
        stack: warning.stack,
    });
});

const app = express();

try {
    fs.mkdirSync("uploads/medicines", { recursive: true });
} catch (error) {
    logger.error("Failed to create uploads directories", { message: error.message });
}

app.use(cors({
    origin: "*",
    methods: ["POST", "GET", "PUT", "PATCH", "DELETE", "OPTIONS"]
}));
app.use(express.json());
app.use("/uploads", express.static("uploads"));

app.use(requestLogger);

app.use("/api", router);

app.use(notFoundHandler);
app.use(globalErrorHandler);

const SERVER_PORT = process.env.SERVER_PORT ?? 3000;
const server = app.listen(SERVER_PORT, () => {
    database;
    user_models.createTable();
    appointment_models.createTable();
    resident_models.createTable();
    medicine_models.createTable();
    notification_models.createTable();
    service_models.createTable();
    health_record_models.createTable();
    admin_models.createTable();
    session_models.createTable();
    logger.info(`Server listening on PORT ${SERVER_PORT}`);
});

server.on("error", (error) => {
    logger.error("Server Error", { message: error.message, stack: error.stack });
});