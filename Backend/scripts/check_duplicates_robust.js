import mongoose from "mongoose";
import dotenv from "dotenv";
import { User } from "../src/models/user.model.js";

dotenv.config({
    path: './.env'
});

const checkDuplicatesRobust = async () => {
    try {
        console.log("Connecting to MongoDB...");
        await mongoose.connect(process.env.MONGODB_URI);
        console.log("Connected successfully!");

        const duplicates = await User.aggregate([
            {
                $project: {
                    emailLower: { $toLower: "$email" },
                    originalDoc: "$$ROOT"
                }
            },
            {
                $group: {
                    _id: "$emailLower",
                    count: { $sum: 1 },
                    ids: { $push: "$originalDoc._id" },
                    emails: { $push: "$originalDoc.email" },
                    roles: { $push: "$originalDoc.role" }
                }
            },
            {
                $match: {
                    count: { $gt: 1 }
                }
            }
        ]);

        if (duplicates.length > 0) {
            console.log("Found case-insensitive duplicate emails:");
            console.log(JSON.stringify(duplicates, null, 2));
        } else {
            console.log("No duplicate emails found (case-insensitive check).");
        }

        process.exit(0);
    } catch (error) {
        console.error("Check failed:", error);
        process.exit(1);
    }
};

checkDuplicatesRobust();
