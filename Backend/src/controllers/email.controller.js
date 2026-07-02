import crypto from "crypto";
import { User } from "../models/user.model.js";
import { sendEmail, emailTemplates } from "../config/email.config.js";

/** Generate a secure 6-digit OTP */
const generateOTP = () => {
    return crypto.randomInt(100000, 999999).toString();
};

/** Send / Resend email verification OTP */
export const sendVerificationOTP = async (req, res) => {
    try {
        const { email } = req.body;
        if (!email) return res.status(400).json({ message: "Email is required" });

        const user = await User.findOne({ email: email.toLowerCase() });
        if (!user) return res.status(404).json({ message: "User not found" });
        if (user.isEmailVerified) return res.status(400).json({ message: "Email is already verified" });

        const otp = generateOTP();
        user.emailVerificationOTP = otp;
        user.emailVerificationExpiry = new Date(Date.now() + 10 * 60 * 1000); // 10 min
        await user.save({ validateBeforeSave: false });

        await sendEmail({
            to: user.email,
            subject: "Verify Your Medistro Account",
            html: emailTemplates.verificationOTP(user.username, otp),
        });

        res.status(200).json({ 
            message: "Verification OTP sent to your email",
            dev_otp: otp // Added for easier local testing without terminal access
        });
    } catch (error) {
        console.error("sendVerificationOTP error:", error);
        res.status(500).json({ message: "Failed to send OTP", error: error.message });
    }
};

/** Verify email with OTP */
export const verifyEmail = async (req, res) => {
    try {
        const { email, otp } = req.body;
        if (!email || !otp) return res.status(400).json({ message: "Email and OTP are required" });

        const user = await User.findOne({ email: email.toLowerCase() });
        if (!user) return res.status(404).json({ message: "User not found" });
        if (user.isEmailVerified) return res.status(400).json({ message: "Email already verified" });

        if (!user.emailVerificationOTP || !user.emailVerificationExpiry) {
            return res.status(400).json({ message: "No OTP found. Please request a new one." });
        }

        if (new Date() > user.emailVerificationExpiry) {
            return res.status(400).json({ message: "OTP has expired. Please request a new one." });
        }

        if (user.emailVerificationOTP !== otp.toString()) {
            return res.status(400).json({ message: "Invalid OTP" });
        }

        user.isEmailVerified = true;
        user.emailVerificationOTP = null;
        user.emailVerificationExpiry = null;
        await user.save({ validateBeforeSave: false });

        const token = user.generateToken();

        res.status(200).json({
            message: "Email verified successfully!",
            token,
            user: {
                id: user._id,
                email: user.email,
                username: user.username,
                role: user.role,
                status: user.status,
                isEmailVerified: true,
            },
        });
    } catch (error) {
        res.status(500).json({ message: "Internal server error", error: error.message });
    }
};

/** Send password reset OTP */
export const sendPasswordResetOTP = async (req, res) => {
    try {
        const { email } = req.body;
        if (!email) return res.status(400).json({ message: "Email is required" });

        const user = await User.findOne({ email: email.toLowerCase() });
        if (!user) return res.status(404).json({ message: "No account found with this email" });

        const otp = generateOTP();
        user.passwordResetOTP = otp;
        user.passwordResetExpiry = new Date(Date.now() + 15 * 60 * 1000); // 15 min
        await user.save({ validateBeforeSave: false });

        await sendEmail({
            to: user.email,
            subject: "Reset Your Medistro Password",
            html: emailTemplates.passwordResetOTP(user.username, otp),
        });

        res.status(200).json({ 
            message: "Password reset OTP sent to your email",
            dev_otp: otp // Added for easier local testing without terminal access
        });
    } catch (error) {
        res.status(500).json({ message: "Failed to send OTP", error: error.message });
    }
};

/** Reset password with OTP */
export const resetPassword = async (req, res) => {
    try {
        const { email, otp, newPassword } = req.body;
        if (!email || !otp || !newPassword) {
            return res.status(400).json({ message: "Email, OTP, and new password are required" });
        }

        if (newPassword.length < 6) {
            return res.status(400).json({ message: "Password must be at least 6 characters" });
        }

        const user = await User.findOne({ email: email.toLowerCase() });
        if (!user) return res.status(404).json({ message: "User not found" });

        if (!user.passwordResetOTP || !user.passwordResetExpiry) {
            return res.status(400).json({ message: "No OTP found. Please request a new one." });
        }

        if (new Date() > user.passwordResetExpiry) {
            return res.status(400).json({ message: "OTP has expired. Please request a new one." });
        }

        if (user.passwordResetOTP !== otp.toString()) {
            return res.status(400).json({ message: "Invalid OTP" });
        }

        user.password = newPassword;
        user.passwordResetOTP = null;
        user.passwordResetExpiry = null;
        await user.save();

        res.status(200).json({ message: "Password reset successfully! Please login." });
    } catch (error) {
        res.status(500).json({ message: "Internal server error", error: error.message });
    }
};
