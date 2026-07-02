import mongoose, { Schema } from "mongoose";

const pharmacySchema = new Schema(
    {
        userId: {
            type: Schema.Types.ObjectId,
            ref: "User",
            required: true,
            unique: true,
        },
        pharmacyName: {
            type: String,
            required: true,
            trim: true,
        },
        drugLicenseNumber: {
            type: String,
            required: true,
            unique: true,
            trim: true,
        },
        ownerName: {
            type: String,
            required: true,
            trim: true,
        },
        address: {
            type: String,
            required: true,
            trim: true,
        },
        creditLimit: {
            type: Number,
            default: 0,
        },
        rating: {
            type: Number,
            default: 0,
        },
        numReviews: {
            type: Number,
            default: 0,
        },
    },
    { timestamps: true }
);

export const Pharmacy = mongoose.model("Pharmacy", pharmacySchema);