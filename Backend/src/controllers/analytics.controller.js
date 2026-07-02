import { User } from "../models/user.model.js";
import { Order } from "../models/order.model.js";
import { Medicine } from "../models/medicine.model.js";
import { Distributor } from "../models/distributor.model.js";
import { Pharmacy } from "../models/pharmacy.model.js";

/** Get overall system analytics (Admin only) */
const getSystemStats = async (req, res) => {
    try {
        const [totalUsers, totalOrders, totalMedicines, totalDistributors, totalPharmacies] =
            await Promise.all([
                User.countDocuments(),
                Order.countDocuments(),
                Medicine.countDocuments({ isActive: true }),
                Distributor.countDocuments(),
                Pharmacy.countDocuments(),
            ]);

        // Orders by status
        const ordersByStatus = await Order.aggregate([
            { $group: { _id: "$status", count: { $sum: 1 } } },
        ]);

        // Users by role
        const usersByRole = await User.aggregate([
            { $group: { _id: "$role", count: { $sum: 1 } } },
        ]);

        // Monthly orders for last 6 months
        const sixMonthsAgo = new Date();
        sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

        const monthlyOrders = await Order.aggregate([
            { $match: { createdAt: { $gte: sixMonthsAgo } } },
            {
                $group: {
                    _id: {
                        year: { $year: "$createdAt" },
                        month: { $month: "$createdAt" },
                    },
                    count: { $sum: 1 },
                    revenue: { $sum: "$totalAmount" },
                },
            },
            { $sort: { "_id.year": 1, "_id.month": 1 } },
        ]);

        // Total revenue
        const revenueData = await Order.aggregate([
            { $match: { status: { $in: ["delivered", "confirmed"] } } },
            { $group: { _id: null, total: { $sum: "$totalAmount" } } },
        ]);
        const totalRevenue = revenueData[0]?.total || 0;

        // Recent orders (last 10)
        const recentOrders = await Order.find()
            .sort({ createdAt: -1 })
            .limit(10)
            .populate("pharmacyId", "pharmacyName")
            .populate("distributorId", "companyName");

        res.status(200).json({
            stats: {
                totalUsers,
                totalOrders,
                totalMedicines,
                totalDistributors,
                totalPharmacies,
                totalRevenue,
            },
            ordersByStatus,
            usersByRole,
            monthlyOrders,
            recentOrders,
        });
    } catch (error) {
        res.status(500).json({ message: "Internal server error", error: error.message });
    }
};

/** Get top medicines by order frequency */
const getTopMedicines = async (req, res) => {
    try {
        const topMedicines = await Order.aggregate([
            { $unwind: "$items" },
            {
                $group: {
                    _id: "$items.medicineId",
                    medicineName: { $first: "$items.medicineName" },
                    totalOrdered: { $sum: "$items.quantity" },
                    orderCount: { $sum: 1 },
                },
            },
            { $sort: { totalOrdered: -1 } },
            { $limit: 10 },
        ]);

        res.status(200).json({ topMedicines });
    } catch (error) {
        res.status(500).json({ message: "Internal server error", error: error.message });
    }
};

export { getSystemStats, getTopMedicines };
