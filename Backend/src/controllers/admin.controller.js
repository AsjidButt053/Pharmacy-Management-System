import { User } from "../models/user.model.js";
import { Order } from "../models/order.model.js";
import { Invoice } from "../models/invoice.model.js";
import { Distributor } from "../models/distributor.model.js";
import { Pharmacy } from "../models/pharmacy.model.js";

const blockUser = async (req, res) => {
    try {
        const user = await User.findByIdAndUpdate(
            req.params.id,
            { status: "blocked" },
            { returnDocument: 'after' }
        ).select("-password");

        if (!user) return res.status(404).json({ message: "User not found" });

        res.status(200).json({ message: "User blocked successfully", user });
    } catch (error) {
        res.status(500).json({ message: "Internal server error", error: error.message });
    }
}

const getReports = async (req, res) => {
    try {
        const [orders, invoices, distributors, pharmacies] = await Promise.all([
            Order.find().populate("pharmacyId", "pharmacyName").populate("distributorId", "companyName"),
            Invoice.find(),
            Distributor.find().populate("userId", "email status"),
            Pharmacy.find().populate("userId", "email status")
        ]);

        const stats = {
            totalOrders: orders.length,
            totalRevenue: invoices.reduce((sum, inv) => sum + (inv.totalAmount || 0), 0),
            distributorCount: distributors.length,
            pharmacyCount: pharmacies.length,
            pendingOrders: orders.filter(o => o.status === 'pending').length,
            completedOrders: orders.filter(o => o.status === 'delivered').length
        };

        res.status(200).json({ stats, distributors, pharmacies, orders: orders.slice(-10).reverse() });
    } catch (error) {
        res.status(500).json({ message: "Internal server error", error: error.message });
    }
}

export { blockUser, getReports }