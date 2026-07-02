import mongoose, { Schema } from "mongoose";

const cartItemSchema = new Schema({
    medicineId: {
        type: Schema.Types.ObjectId,
        ref: "Medicine",
        required: true,
    },
    batchId: {
        type: Schema.Types.ObjectId,
        ref: "MedicineBatch",
        default: null,
    },
    medicineName: { type: String, required: true },
    quantity: {
        type: Number,
        required: true,
        min: 1,
    },
    unitPrice: {
        type: Number,
        required: true,
    },
    distributorId: {
        type: Schema.Types.ObjectId,
        ref: "Distributor",
        required: true,
    },
});

const cartSchema = new Schema(
    {
        pharmacyId: {
            type: Schema.Types.ObjectId,
            ref: "Pharmacy",
            required: true,
            unique: true,
        },
        items: [cartItemSchema],
    },
    {
        timestamps: true,
    }
);

// Virtual for total amount
cartSchema.virtual("totalAmount").get(function () {
    return this.items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
});

export const Cart = mongoose.model("Cart", cartSchema);
