import mongoose from "mongoose";
import dotenv from "dotenv";
import { User } from "../src/models/user.model.js";

dotenv.config({
    path: './.env'
});

const activateAllUsers = async () => {
    try {
        console.log("Connecting to MongoDB...");
        await mongoose.connect(process.env.MONGODB_URI);
        console.log("Connected successfully!");

        const pendingUsers = await User.find({ status: "pending" });
        console.log(`Found ${pendingUsers.length} user(s) with "pending" status.`);

        if (pendingUsers.length > 0) {
            const result = await User.updateMany(
                { status: "pending" },
                { $set: { status: "active" } }
            );
            console.log(`Successfully activated ${result.modifiedCount} user(s).`);
        } else {
            console.log("No pending users found to activate.");
        }

        process.exit(0);
    } catch (error) {
        console.error("Migration failed:", error);
        process.exit(1);
    }
};

activateAllUsers();
