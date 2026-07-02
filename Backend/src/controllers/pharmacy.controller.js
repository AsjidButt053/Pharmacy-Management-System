import { Pharmacy } from "../models/pharmacy.model.js";

const getAllPharmacies = async (req, res) => {
    try {
        const pharmacies = await Pharmacy.find().populate("userId", "-password");
        res.status(200).json({ pharmacies });
    } catch (error) {
        res.status(500).json({
            message: "Internal Server Error",
            error: error.message
        });
    }
}

const getPharmacy = async (req, res) => {
    try {
        const pharmacy = await Pharmacy.findById(req.params.id).populate("userId", "-password");
        if(!pharmacy)
            return res.status(404).json({message: "Pharmacy not found"});

        res.status(200).json({pharmacy});
    } catch (error) {
        res.status(500).json({ 
            message: "Internal server error", 
            error: error.message 
        });
    }
}

const updatePharmacy = async (req, res) => {
    try {
        const { pharmacyName, drugLicenseNumber, ownerName, address, creditLimit } = req.body;

        const pharmacy = await Pharmacy.findByIdAndUpdate(
            req.params.id,
            { pharmacyName, drugLicenseNumber, ownerName, address, creditLimit },
            { returnDocument: 'after' }
        );

        if (!pharmacy) return res.status(404).json({ message: "Pharmacy not found" });

        res.status(200).json({ message: "Pharmacy updated successfully", pharmacy });
    
    } catch (error) {
        res.status(500).json({ 
            message: "Internal server error", 
            error: error.message 
        });
    }
}

export {
    getAllPharmacies,
    getPharmacy,
    updatePharmacy
};