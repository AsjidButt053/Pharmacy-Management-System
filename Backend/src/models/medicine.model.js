import mongoose, { Schema } from "mongoose";

const medicineSchema = new Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true,
        },
        genericName: {
            type: String,
            required: true,
            trim: true,
        },
        company: {
            type: String,
            required: true,
            trim: true,
        },
        category: {
            type: String,
            required: true,
            trim: true,
        },
        unitType: {
            type: String,
            required: true,
            trim: true, // e.g. tablet, syrup, injection
        },
        distributorId: {
            type: Schema.Types.ObjectId,
            ref: "Distributor",
            required: true,
        },
        isActive: {
            type: Boolean,
            default: true,
        },
    },
    { timestamps: true }
);

export const Medicine = mongoose.model("Medicine", medicineSchema);