import { Medicine } from "../models/medicine.model.js";
import { Distributor } from "../models/distributor.model.js";
import { Employee } from "../models/employee.model.js";
import { COMMON_MEDICINES } from "../constants/medicines_data.js";

const searchCommonMedicines = async (req, res) => {
    try {
        const { query } = req.query;
        if (!query) return res.status(200).json({ results: [] });

        const results = COMMON_MEDICINES.filter(m =>
            m.name.toLowerCase().includes(query.toLowerCase()) ||
            m.genericName.toLowerCase().includes(query.toLowerCase())
        ).slice(0, 10);

        res.status(200).json({ results });
    } catch (error) {
        res.status(500).json({ message: "Search failed", error: error.message });
    }
};

const getDistributorIdForUser = async (user) => {
    if (user.role === 'distributor') {
        const distributor = await Distributor.findOne({ userId: user._id });
        return distributor ? distributor._id : null;
    }
    if (user.role === 'employee') {
        const employee = await Employee.findOne({ userId: user._id });
        return employee ? employee.distributorId : null;
    }
    return null;
};

const addMedicine = async (req, res) => {
    try {
        const { name, genericName, company, category, unitType } = req.body;

        if (!name || !genericName || !company || !category || !unitType) {
            return res.status(400).json({ message: "All fields are required" });
        }

        let distributorId;

        if (req.user.role === 'admin') {
            distributorId = req.body.distributorId;
            if (!distributorId) return res.status(400).json({ message: "Admin must provide a distributorId" });
        } else {
            distributorId = await getDistributorIdForUser(req.user);
            if (!distributorId) return res.status(404).json({ message: "Distributor profile not found for this user" });
        }

        const medicine = await Medicine.create({
            name, genericName, company, category, unitType, distributorId,
        });

        res.status(201).json({ message: "Medicine added successfully", medicine });
    } catch (error) {
        res.status(500).json({ message: "Internal server error", error: error.message });
    }
}

const getAllMedicines = async (req, res) => {
    try {
        const medicines = await Medicine.find({ isActive: true })
            .populate("distributorId", "companyName contactNumber");
        res.status(200).json({ medicines });
    } catch (error) {
        res.status(500).json({ message: "Internal server error", error: error.message });
    }
}

const getMedicine = async (req, res) => {
    try {
        const medicine = await Medicine.findById(req.params.id)
            .populate("distributorId", "companyName contactNumber");
        if (!medicine) return res.status(404).json({ message: "Medicine not found" });

        res.status(200).json({ medicine });
    } catch (error) {
        res.status(500).json({ message: "Internal server error", error: error.message });
    }
}

const updateMedicine = async (req, res) => {
    try {
        const { name, genericName, company, category, unitType } = req.body;

        let query = { _id: req.params.id };

        if (req.user.role !== 'admin') {
            const distributorId = await getDistributorIdForUser(req.user);
            if (!distributorId) return res.status(404).json({ message: "Distributor profile not found" });
            query.distributorId = distributorId;
        }

        const medicine = await Medicine.findOneAndUpdate(
            query,
            { name, genericName, company, category, unitType },
            { returnDocument: 'after' }
        );

        if (!medicine) return res.status(404).json({ message: "Medicine not found or unauthorized" });

        res.status(200).json({ message: "Medicine updated successfully", medicine });
    } catch (error) {
        res.status(500).json({ message: "Internal server error", error: error.message });
    }
}

const deactivateMedicine = async (req, res) => {
    try {
        let query = { _id: req.params.id };

        if (req.user.role !== 'admin') {
            const distributorId = await getDistributorIdForUser(req.user);
            if (!distributorId) return res.status(404).json({ message: "Distributor profile not found" });
            query.distributorId = distributorId;
        }

        const medicine = await Medicine.findOneAndUpdate(
            query,
            { isActive: false },
            { returnDocument: 'after' }
        );

        if (!medicine) return res.status(404).json({ message: "Medicine not found or unauthorized" });

        res.status(200).json({ message: "Medicine deactivated successfully", medicine });
    } catch (error) {
        res.status(500).json({ message: "Internal server error", error: error.message });
    }
}

export { addMedicine, getAllMedicines, getMedicine, updateMedicine, deactivateMedicine, searchCommonMedicines };