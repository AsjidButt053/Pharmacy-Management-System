import { Router } from "express";
import {
    registerUser, loginUser, logoutUser, getAllUsers,
    getMe, getProfileDetails, changePassword, deleteUser, googleCallback,
} from "../controllers/user.controller.js";
import {
    sendVerificationOTP, verifyEmail, sendPasswordResetOTP, resetPassword,
} from "../controllers/email.controller.js";
import { verifyToken, authorizeRoles } from "../middlewares/auth.middleware.js";
import { authLimiter, otpLimiter } from "../middlewares/rateLimiter.middleware.js";
import passport from "../config/passport.config.js";

const router = Router();

router.route("/register").post(authLimiter, registerUser);
router.route("/login").post(authLimiter, loginUser);
router.route("/logout").post(verifyToken, logoutUser);

router.route("/send-verification-otp").post(otpLimiter, sendVerificationOTP);
router.route("/verify-email").post(verifyEmail);

router.route("/forgot-password").post(otpLimiter, sendPasswordResetOTP);
router.route("/reset-password").post(resetPassword);

router.get("/auth/google", passport.authenticate("google", { scope: ["profile", "email"], session: false }));
router.get("/auth/google/callback",
    passport.authenticate("google", { session: false, failureRedirect: `${process.env.CLIENT_URL}/login?error=google_failed` }),
    googleCallback
);

router.route("/all-users").get(verifyToken, authorizeRoles("admin"), getAllUsers);
router.route("/me").get(verifyToken, getMe);
router.route("/profile").get(verifyToken, getProfileDetails);
router.route("/change-password").post(verifyToken, changePassword);
router.route("/:id").delete(verifyToken, authorizeRoles("admin"), deleteUser);

export default router;