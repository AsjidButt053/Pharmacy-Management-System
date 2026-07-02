import mongoose from "mongoose";
import dotenv from "dotenv";

dotenv.config({
    path: './.env'
});

const checkIndexes = async () => {
    try {
        console.log("Connecting to MongoDB...");
        await mongoose.connect(process.env.MONGODB_URI);
        console.log("Connected successfully!");

        const db = mongoose.connection.db;
        const collection = db.collection("users");
        const indexes = await collection.indexes();

        console.log("Indexes on 'users' collection:");
        console.log(JSON.stringify(indexes, null, 2));

        process.exit(0);
    } catch (error) {
        console.error("Check failed:", error);
        process.exit(1);
    }
};

checkIndexes();
