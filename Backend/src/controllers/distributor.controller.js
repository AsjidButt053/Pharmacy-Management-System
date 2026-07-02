import { Distributor } from "../models/distributor.model.js";

const getAllDistributors = async (req, res) => {
    try {
        const distributors = await Distributor.find().populate("userId", "-password");
        res.status(200).json(distributors);
    } catch (error) {
        res.status(500).json({ message: "Internal Server Error", error: error.message });
    }
}

const getDistributor = async (req, res) => {
    try {
        const distributor = await Distributor.findById(req.params.id).populate("userId", "-password");
        if (!distributor)
            return res.status(404).json({ message: "Distributor not found" });

        res.status(200).json({ distributor });
    } catch (error) {
        res.status(500).json({ message: "Internal Server Error", error: error.message });
    }
}

const updateDistributor = async (req, res) => {
    try {
        const { companyName, licenseNumber, NTN, address, contactNumber } = req.body;
        const distributor = await Distributor.findByIdAndUpdate(
            req.params.id,
            { companyName, licenseNumber, NTN, address, contactNumber },
            { returnDocument: 'after' }
        );

        if (!distributor) return res.status(404).json({ message: "Distributor not found" });

        res.status(200).json({ message: "Distributor updated successfully", distributor });
    } catch (error) {
        res.status(500).json({ message: "Internal Server Error", error: error.message });
    }
}

export { getAllDistributors, getDistributor, updateDistributor };