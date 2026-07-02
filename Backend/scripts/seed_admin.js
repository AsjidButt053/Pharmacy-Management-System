import mongoose from "mongoose";
import dotenv from "dotenv";
import { User } from "../src/models/user.model.js";

dotenv.config({
    path: './.env'
});

const seedAdmin = async () => {
    try {
        console.log("Connecting to MongoDB...");
        await mongoose.connect(process.env.MONGODB_URI);
        console.log("Connected successfully!");

        const adminEmail = "admin@medistro.com";
        const adminPassword = "admin123";

        let admin = await User.findOne({ email: adminEmail });

        if (admin) {
            console.log("Admin user already exists. Updating password...");
            admin.password = adminPassword;
            admin.role = "admin";
            admin.status = "active";
            await admin.save();
            console.log("Admin password updated successfully.");
        } else {
            console.log("Creating new Admin user...");
            await User.create({
                username: "admin",
                email: adminEmail,
                password: adminPassword,
                role: "admin",
                status: "active"
            });
            console.log("Admin user created successfully.");
        }

        process.exit(0);
    } catch (error) {
        console.error("Seeding failed:", error);
        process.exit(1);
    }
};

seedAdmin();
