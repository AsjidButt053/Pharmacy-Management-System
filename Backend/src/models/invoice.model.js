import mongoose, { Schema } from "mongoose";

const invoiceSchema = new Schema(
    {
        orderId: {
            type: Schema.Types.ObjectId,
            ref: "Order",
            required: true,
            unique: true,
        },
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
        invoiceNumber: {
            type: String,
            required: true,
            unique: true,
        },
        totalAmount: {
            type: Number,
            required: true,
        },
        amountPaid: {
            type: Number,
            default: 0,
        },
        paymentStatus: {
            type: String,
            enum: ["unpaid", "partial", "paid"],
            default: "unpaid",
        },
        dueDate: {
            type: Date,
        },
    },
    { timestamps: true }
);

export const Invoice = mongoose.model("Invoice", invoiceSchema);