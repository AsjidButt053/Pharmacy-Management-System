import express from "express";
import cors from "cors";
import helmet from "helmet";
import mongoSanitize from "express-mongo-sanitize";
import cookieParser from "cookie-parser";
import passport from "./config/passport.config.js";

import { apiLimiter } from "./middlewares/rateLimiter.middleware.js";

import userRouter from "./routes/user.route.js";
import adminRouter from "./routes/admin.route.js";
import distributorRouter from "./routes/distributor.route.js";
import pharmacyRouter from "./routes/pharmacy.route.js";
import medicineRouter from "./routes/medicine.route.js";
import medicineBatchRouter from "./routes/medicineBatch.route.js";
import inventoryRouter from "./routes/inventory.route.js";
import orderRouter from "./routes/order.route.js";
import employeeRouter from "./routes/employee.route.js";
import invoiceRouter from "./routes/invoice.route.js";
import cartRouter from "./routes/cart.route.js";
import analyticsRouter from "./routes/analytics.route.js";

const app = express();

// Security: HTTP headers
app.use(helmet());

// Trust proxy (for Render/Railway deployment)
app.set("trust proxy", 1);

// CORS - Improved for development and production
const allowedOrigins = [
    process.env.CLIENT_URL || "http://localhost:3000",
    "http://localhost:3000",
    "http://127.0.0.1:3000",
];

app.use(
    cors({
        origin: (origin, callback) => {
            if (!origin) return callback(null, true);
            if (allowedOrigins.includes(origin) || process.env.NODE_ENV === "development") {
                callback(null, true);
            } else {
                callback(new Error("Not allowed by CORS"));
            }
        },
        credentials: true,
        methods: ["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"],
        allowedHeaders: ["Content-Type", "Authorization", "X-Requested-With", "Accept"],
    })
);

// Body parsing
app.use(express.json({ limit: "10kb" }));
app.use(express.urlencoded({ extended: true, limit: "10kb" }));

// Cookie parsing
app.use(cookieParser(process.env.COOKIE_SECRET));

// NoSQL injection sanitization
app.use((req, res, next) => {
    if (req.body) mongoSanitize.sanitize(req.body, { replaceWith: '_' });
    if (req.params) mongoSanitize.sanitize(req.params, { replaceWith: '_' });
    if (req.query) mongoSanitize.sanitize(req.query, { replaceWith: '_' });
    next();
});

// Passport (Google OAuth)
app.use(passport.initialize());

// General API rate limiter
app.use("/api/", apiLimiter);

// Routes
app.use("/api/v1/users", userRouter);
app.use("/api/v1/admin", adminRouter);
app.use("/api/v1/distributors", distributorRouter);
app.use("/api/v1/pharmacies", pharmacyRouter);
app.use("/api/v1/medicines", medicineRouter);
app.use("/api/v1/batches", medicineBatchRouter);
app.use("/api/v1/inventory", inventoryRouter);
app.use("/api/v1/orders", orderRouter);
app.use("/api/v1/employees", employeeRouter);
app.use("/api/v1/invoices", invoiceRouter);
app.use("/api/v1/cart", cartRouter);
app.use("/api/v1/analytics", analyticsRouter);

// Health check
app.get("/health", (req, res) => {
    res.status(200).json({ status: "OK", message: "Medistro API is running" });
});

// 404 handler
app.use((req, res, next) => {
    res.status(404).json({ message: "Route not found" });
});

// Global error handler
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(err.status || 500).json({
        message: err.message || "Internal Server Error",
    });
});

export default app;