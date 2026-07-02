import mongoose, { Schema } from "mongoose";

const inventorySchema = new Schema(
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
        totalStock: {
            type: Number,
            required: true,
            default: 0,
        },
        reservedStock: {
            type: Number,
            required: true,
            default: 0,
        },
        availableStock: {
            type: Number,
            required: true,
            default: 0,
        },
        lowStockThreshold: {
            type: Number,
            default: 10,
        },
    },
    { timestamps: true, toJSON: { virtuals: true }, toObject: { virtuals: true } }
);

// virtual: true when availableStock is at or below threshold
inventorySchema.virtual("isLowStock").get(function () {
    return this.availableStock <= this.lowStockThreshold;
});

// compound index for fast lookup by distributor + medicine
inventorySchema.index({ distributorId: 1, medicineId: 1 }, { unique: true });

export const Inventory = mongoose.model("Inventory", inventorySchema);