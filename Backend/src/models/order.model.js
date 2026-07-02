import mongoose, { Schema } from "mongoose";

const orderItemSchema = new Schema({
    medicineId: {
        type: Schema.Types.ObjectId,
        ref: "Medicine",
        required: true,
    },
    batchId: {
        type: Schema.Types.ObjectId,
        ref: "MedicineBatch",
        required: true,
    },
    quantity: {
        type: Number,
        required: true,
    },
    salePrice: {
        type: Number,
        required: true,
    },
    subtotal: {
        type: Number,
        required: true,
    },
});

const orderSchema = new Schema(
    {
        pharmacyId: {
            type: Schema.Types.ObjectId,
            ref: "Pharmacy",
            required: true,
        },
        distributorId: {
            type: Schema.Types.ObjectId,
            ref: "Distributor",
            required: true,
        },
        items: [orderItemSchema],
        totalAmount: {
            type: Number,
            required: true,
        },
        status: {
            type: String,
            enum: ["pending", "approved", "rejected", "dispatched", "delivered"],
            default: "pending",
        },
        rejectionReason: {
            type: String,
            trim: true,
        },
        note: {
            type: String,
            trim: true,
        },
    },
    { timestamps: true }
);

export const Order = mongoose.model("Order", orderSchema);