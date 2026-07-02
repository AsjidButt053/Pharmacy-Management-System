import { User } from "../models/user.model.js";
import { Distributor } from "../models/distributor.model.js";
import { Pharmacy } from "../models/pharmacy.model.js";
import { sendEmail, emailTemplates } from "../config/email.config.js";
import crypto from "crypto";

const generateOTP = () => crypto.randomInt(100000, 999999).toString();

const registerUser = async (req, res) => {
    try {
        const {
            username, email, password, role,
            companyName, licenseNumber, NTN, address, contactNumber,
            pharmacyName, drugLicenseNumber, ownerName, creditLimit,
        } = req.body;

        if (!username || !email || !password || !role) {
            return res.status(400).json({ message: "All fields are required" });
        }

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            return res.status(400).json({ message: "Invalid email format" });
        }

        if (password.length < 6) {
            return res.status(400).json({ message: "Password must be at least 6 characters" });
        }

        if (role === "distributor") {
            if (!companyName || !licenseNumber || !NTN || !address || !contactNumber) {
                return res.status(400).json({ message: "All distributor fields are required" });
            }
        }
        if (role === "pharmacy") {
            if (!pharmacyName || !drugLicenseNumber || !ownerName || !address) {
                return res.status(400).json({ message: "All pharmacy fields are required" });
            }
        }

        const emailLower = email.toLowerCase();
        const existingEmail = await User.findOne({ email: emailLower });
        if (existingEmail) {
            return res.status(400).json({
                message: `Email already registered as ${existingEmail.role}`,
            });
        }

        const existingUsername = await User.findOne({ username: username.toLowerCase() });
        if (existingUsername) {
            return res.status(400).json({ message: "Username already taken" });
        }

        if (role === "distributor") {
            const existingLicense = await Distributor.findOne({ licenseNumber });
            if (existingLicense) {
                return res.status(400).json({ message: "License Number already registered" });
            }
        }

        if (role === "pharmacy") {
            const existingDrugLicense = await Pharmacy.findOne({ drugLicenseNumber });
            if (existingDrugLicense) {
                return res.status(400).json({ message: "Drug License Number already registered" });
            }
        }

        const otp = generateOTP();
        const otpExpiry = new Date(Date.now() + 10 * 60 * 1000);

        const user = await User.create({
            username,
            email: emailLower,
            password,
            role,
            status: "active",
            isEmailVerified: false,
            emailVerificationOTP: otp,
            emailVerificationExpiry: otpExpiry,
        });

        if (role === "distributor") {
            await Distributor.create({
                userId: user._id,
                companyName,
                licenseNumber,
                NTN,
                address,
                contactNumber,
            });
        }

        if (role === "pharmacy") {
            await Pharmacy.create({
                userId: user._id,
                pharmacyName,
                drugLicenseNumber,
                ownerName,
                address,
                creditLimit: creditLimit || 0,
            });
        }

        try {
            await sendEmail({
                to: user.email,
                subject: "Verify Your Medistro Account",
                html: emailTemplates.verificationOTP(user.username, otp),
            });
        } catch (emailErr) {
            console.error("Failed to send verification email:", emailErr.message);
        }

        res.status(201).json({
            message: "Registration successful! Please verify your email.",
            requiresVerification: true,
            dev_otp: otp,
            user: {
                id: user._id,
                email: user.email,
                username: user.username,
                role: user.role,
                status: user.status,
                isEmailVerified: false,
            },
        });
    } catch (error) {
        res.status(500).json({ message: "Internal server error", error: error.message });
    }
};

const loginUser = async (req, res) => {
    try {
        const { email, password, role } = req.body;

        if (!email || !password) {
            return res.status(400).json({ message: "Email and password are required" });
        }

        const user = await User.findOne({ email: email.toLowerCase() });

        if (!user) return res.status(400).json({ message: "User not found" });

        if (role && user.role !== role) {
            return res.status(400).json({
                message: `This account is not registered as a ${role}`,
            });
        }

        if (!user.isEmailVerified) {
            const otp = generateOTP();
            const otpExpiry = new Date(Date.now() + 10 * 60 * 1000);

            user.emailVerificationOTP = otp;
            user.emailVerificationExpiry = otpExpiry;
            await user.save({ validateBeforeSave: false });

            try {
                await sendEmail({
                    to: user.email,
                    subject: "Verify Your Medistro Account",
                    html: emailTemplates.verificationOTP(user.username, otp),
                });
            } catch (emailErr) {
                console.error("Failed to send verification email:", emailErr.message);
            }

            return res.status(403).json({
                message: "Please verify your email before logging in. A new verification code has been sent.",
                requiresVerification: true,
                email: user.email,
                dev_otp: otp,
            });
        }

        const isMatch = await user.comparePassword(password);
        if (!isMatch) return res.status(400).json({ message: "Invalid credentials" });

        if (user.status === "pending") {
            return res.status(403).json({ message: "Account pending approval" });
        }

        if (user.status === "blocked") {
            return res.status(403).json({ message: "Account has been blocked" });
        }

        const token = await user.generateToken();

        res.status(200).json({
            message: "User Logged In",
            token,
            user: {
                id: user._id,
                email: user.email,
                username: user.username,
                role: user.role,
                status: user.status,
                isEmailVerified: user.isEmailVerified,
                avatar: user.avatar,
            },
        });
    } catch (error) {
        res.status(500).json({ message: "Internal Server Error", error: error.message });
    }
};

const logoutUser = async (req, res) => {
    try {
        res.status(200).json({ message: "Logout successful" });
    } catch (error) {
        res.status(500).json({ message: "Internal server error", error });
    }
};

const getAllUsers = async (req, res) => {
    try {
        const users = await User.find().select("-password -emailVerificationOTP -passwordResetOTP");
        res.status(200).json({ users });
    } catch (error) {
        res.status(500).json({ message: "Internal server error", error: error.message });
    }
};

const getMe = async (req, res) => {
    try {
        res.status(200).json({ user: req.user });
    } catch (error) {
        res.status(500).json({ message: "Internal server error", error: error.message });
    }
};

const getProfileDetails = async (req, res) => {
    try {
        const user = req.user;
        let profile = null;

        if (user.role === "distributor") {
            profile = await Distributor.findOne({ userId: user._id });
        } else if (user.role === "pharmacy") {
            profile = await Pharmacy.findOne({ userId: user._id });
        }

        res.status(200).json({ user, profile });
    } catch (error) {
        res.status(500).json({ message: "Internal server error", error: error.message });
    }
};

const changePassword = async (req, res) => {
    try {
        const { oldPassword, newPassword } = req.body;

        if (!oldPassword || !newPassword) {
            return res.status(400).json({ message: "Both old and new passwords are required" });
        }

        if (newPassword.length < 6) {
            return res.status(400).json({ message: "New password must be at least 6 characters" });
        }

        const user = await User.findById(req.user._id);
        const isMatch = await user.comparePassword(oldPassword);
        if (!isMatch) return res.status(400).json({ message: "Old password is incorrect" });

        user.password = newPassword;
        await user.save();

        res.status(200).json({ message: "Password changed successfully" });
    } catch (error) {
        res.status(500).json({ message: "Internal server error", error: error.message });
    }
};

const deleteUser = async (req, res) => {
    try {
        const user = await User.findByIdAndDelete(req.params.id);
        if (!user) return res.status(404).json({ message: "User not found" });

        res.status(200).json({ message: "User deleted successfully" });
    } catch (error) {
        res.status(500).json({ message: "Internal server error", error: error.message });
    }
};

const googleCallback = async (req, res) => {
    try {
        const user = req.user;
        const token = user.generateToken();
        res.redirect(
            `${process.env.CLIENT_URL}/auth/google/callback?token=${token}&role=${user.role}`
        );
    } catch (error) {
        res.redirect(`${process.env.CLIENT_URL}/login?error=oauth_failed`);
    }
};

export {
    registerUser,
    loginUser,
    logoutUser,
    getAllUsers,
    getMe,
    getProfileDetails,
    changePassword,
    deleteUser,
    googleCallback,
};