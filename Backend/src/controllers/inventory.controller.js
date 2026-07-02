import { Inventory } from "../models/inventory.model.js";
import { Distributor } from "../models/distributor.model.js";
import { Employee } from "../models/employee.model.js";
import { MedicineBatch } from "../models/medicineBatch.model.js";

const getInventory = async (req, res) => {
    try {
        let distributorId;

        if (req.user.role === "distributor") {
            const distributor = await Distributor.findOne({ userId: req.user._id });
            if (!distributor) return res.status(404).json({ message: "Distributor not found" });
            distributorId = distributor._id;
        } else if (req.user.role === "employee") {
            const employee = await Employee.findOne({ userId: req.user._id });
            if (!employee) return res.status(404).json({ message: "Employee profile not found" });
            distributorId = employee.distributorId;
        } else if (req.user.role === "pharmacy") {
            distributorId = req.query.distributorId;
            if (!distributorId) return res.status(400).json({ message: "Distributor ID is required for pharmacy to view inventory" });
        } else if (req.user.role === "admin") {
            distributorId = req.query.distributorId;
        }

        const query = distributorId ? { distributorId } : {};

        const inventory = await Inventory.find(query)
            .populate("medicineId", "name genericName category unitType");

        const enhancedInventory = await Promise.all(inventory.map(async (item) => {
            const latestBatch = await MedicineBatch.findOne({
                medicineId: item.medicineId,
                distributorId: item.distributorId,
            }).sort({ createdAt: -1 });

            return {
                ...item.toObject(),
                latestBatch: latestBatch ? {
                    _id: latestBatch._id,
                    batchNumber: latestBatch.batchNumber,
                    salePrice: latestBatch.salePrice,
                    purchasePrice: latestBatch.purchasePrice,
                    expiryDate: latestBatch.expiryDate,
                } : null,
            };
        }));

        res.status(200).json({ inventory: enhancedInventory });
    } catch (error) {
        res.status(500).json({ message: "Internal server error", error: error.message });
    }
}

const getInventoryByMedicine = async (req, res) => {
    try {
        let distributorId;

        if (req.user.role === "distributor") {
            const distributor = await Distributor.findOne({ userId: req.user._id });
            if (distributor) distributorId = distributor._id;
        } else if (req.user.role === "employee") {
            const employee = await Employee.findOne({ userId: req.user._id });
            if (employee) distributorId = employee.distributorId;
        }

        if (!distributorId) return res.status(404).json({ message: "Distributor/Employee profile not found" });

        const inventory = await Inventory.findOne({
            distributorId,
            medicineId: req.params.medicineId,
        }).populate("medicineId", "name genericName category unitType");

        if (!inventory) return res.status(404).json({ message: "Inventory not found" });

        res.status(200).json({ inventory });
    } catch (error) {
        res.status(500).json({ message: "Internal server error", error: error.message });
    }
}

const getLowStockInventory = async (req, res) => {
    try {
        let distributorId;

        if (req.user.role === "distributor") {
            const distributor = await Distributor.findOne({ userId: req.user._id });
            if (distributor) distributorId = distributor._id;
        } else if (req.user.role === "employee") {
            const employee = await Employee.findOne({ userId: req.user._id });
            if (employee) distributorId = employee.distributorId;
        }

        if (!distributorId) return res.status(404).json({ message: "Distributor/Employee profile not found" });

        const inventory = await Inventory.find({ distributorId })
            .populate("medicineId", "name genericName category unitType");

        const lowStock = inventory.filter(item => item.isLowStock);

        res.status(200).json({ lowStock });
    } catch (error) {
        res.status(500).json({ message: "Internal server error", error: error.message });
    }
}

const updateThreshold = async (req, res) => {
    try {
        const { lowStockThreshold } = req.body;

        const inventory = await Inventory.findByIdAndUpdate(
            req.params.id,
            { lowStockThreshold },
            { returnDocument: 'after' }
        );

        if (!inventory) return res.status(404).json({ message: "Inventory not found" });

        res.status(200).json({ message: "Threshold updated successfully", inventory });
    } catch (error) {
        res.status(500).json({ message: "Internal server error", error: error.message });
    }
}

export { getInventory, getInventoryByMedicine, getLowStockInventory, updateThreshold };