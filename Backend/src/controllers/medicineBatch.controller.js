import { MedicineBatch } from "../models/medicineBatch.model.js";
import { Medicine } from "../models/medicine.model.js";
import { Distributor } from "../models/distributor.model.js";
import { Inventory } from "../models/inventory.model.js";

const addBatch = async (req, res) => {
    try {
        const { medicineId, batchNumber, purchasePrice, salePrice, expiryDate, quantity } = req.body;

        const medicine = await Medicine.findById(medicineId);
        if (!medicine) return res.status(404).json({ message: "Medicine not found" });

        const distributor = await Distributor.findOne({ userId: req.user._id });
        if (!distributor) return res.status(404).json({ message: "Distributor profile not found" });

        const batch = await MedicineBatch.create({
            medicineId,
            distributorId: distributor._id,
            batchNumber,
            purchasePrice,
            salePrice,
            expiryDate,
            quantity,
        });

        const inventory = await Inventory.findOne({
            distributorId: distributor._id,
            medicineId,
        });

        if (inventory) {
            inventory.totalStock += quantity;
            inventory.availableStock += quantity;
            await inventory.save();
        } else {
            await Inventory.create({
                distributorId: distributor._id,
                medicineId,
                totalStock: quantity,
                reservedStock: 0,
                availableStock: quantity,
            });
        }

        res.status(201).json({ message: "Batch added successfully", batch });
    } catch (error) {
        res.status(500).json({ message: "Internal server error", error: error.message });
    }
}

const getBatchesByMedicine = async (req, res) => {
    try {
        let distributorId;

        if (req.user.role === "distributor") {
            const distributor = await Distributor.findOne({ userId: req.user._id });
            if (!distributor) return res.status(404).json({ message: "Distributor not found" });
            distributorId = distributor._id;
        } else if (req.user.role === "pharmacy") {
            distributorId = req.query.distributorId;
            if (!distributorId) return res.status(400).json({ message: "Distributor ID is required" });
        }

        const query = distributorId
            ? { distributorId, medicineId: req.params.medicineId }
            : { medicineId: req.params.medicineId };

        const batches = await MedicineBatch.find(query);
        res.status(200).json({ batches });
    } catch (error) {
        res.status(500).json({ message: "Internal server error", error: error.message });
    }
}

const getBatch = async (req, res) => {
    try {
        const batch = await MedicineBatch.findById(req.params.id)
            .populate("medicineId", "name genericName")
            .populate("distributorId", "companyName");

        if (!batch) return res.status(404).json({ message: "Batch not found" });

        res.status(200).json({ batch });
    } catch (error) {
        res.status(500).json({ message: "Internal server error", error: error.message });
    }
}

const updateBatch = async (req, res) => {
    try {
        const { purchasePrice, salePrice, expiryDate, quantity } = req.body;

        const batch = await MedicineBatch.findByIdAndUpdate(
            req.params.id,
            { purchasePrice, salePrice, expiryDate, quantity },
            { returnDocument: 'after' }
        );

        if (!batch) return res.status(404).json({ message: "Batch not found" });

        res.status(200).json({ message: "Batch updated successfully", batch });
    } catch (error) {
        res.status(500).json({ message: "Internal server error", error: error.message });
    }
}

const deactivateBatch = async (req, res) => {
    try {
        const batch = await MedicineBatch.findByIdAndUpdate(
            req.params.id,
            { isActive: false },
            { returnDocument: 'after' }
        );

        if (!batch) return res.status(404).json({ message: "Batch not found" });

        res.status(200).json({ message: "Batch deactivated successfully", batch });
    } catch (error) {
        res.status(500).json({ message: "Internal server error", error: error.message });
    }
}

export { addBatch, getBatchesByMedicine, getBatch, updateBatch, deactivateBatch };