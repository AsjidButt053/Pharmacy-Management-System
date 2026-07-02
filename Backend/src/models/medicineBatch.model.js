import mongoose, { Schema } from "mongoose";

const medicineBatchSchema = new Schema(
    {
        medicineId: {
            type: Schema.Types.ObjectId,
            ref: "Medicine",
            required: true,
        },
        distributorId: {
            type: Schema.Types.ObjectId,
            ref: "Distributor",
            required: true,
        },
        batchNumber: {
            type: String,
            required: true,
            trim: true,
            unique: true,
        },
        purchasePrice: {
            type: Number,
            required: true,
        },
        salePrice: {
            type: Number,
            required: true,
        },
        expiryDate: {
            type: Date,
            required: true,
        },
        quantity: {
            type: Number,
            required: true,
            default: 0,
        },
        isActive: {
            type: Boolean,
            default: true,
        },
    },
    { timestamps: true }
);

export const MedicineBatch = mongoose.model("MedicineBatch", medicineBatchSchema);