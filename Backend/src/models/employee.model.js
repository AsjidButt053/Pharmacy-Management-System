import mongoose, { Schema } from "mongoose";

const taskSchema = new Schema({
    title: { type: String, required: true },
    status: { type: String, enum: ["pending", "in-progress", "completed"], default: "pending" },
    dueDate: { type: Date, required: true }
});

const employeeSchema = new Schema(
    {
        distributorId: {
            type: Schema.Types.ObjectId,
            ref: "Distributor",
            required: true,
        },
        userId: {
            type: Schema.Types.ObjectId,
            ref: "User",
            required: true, // They can login
        },
        name: {
            type: String,
            required: true,
        },
        phone: {
            type: String,
            required: true,
        },
        position: {
            type: String,
            required: true,
        },
        joinDate: {
            type: Date,
            default: Date.now,
        },
        tasks: [taskSchema],
    },
    { timestamps: true }
);

export const Employee = mongoose.model("Employee", employeeSchema);
