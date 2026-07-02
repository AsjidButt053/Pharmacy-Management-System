import { Order } from "../models/order.model.js";
import { Invoice } from "../models/invoice.model.js";
import { Pharmacy } from "../models/pharmacy.model.js";
import { Inventory } from "../models/inventory.model.js";
import { MedicineBatch } from "../models/medicineBatch.model.js";
import { User } from "../models/user.model.js";
import { sendEmail, emailTemplates } from "../config/email.config.js";

const placeOrder = async (req, res) => {
    try {
        const { distributorId, items, note } = req.body;

        const pharmacy = await Pharmacy.findOne({ userId: req.user._id });
        if (!pharmacy) return res.status(404).json({ message: "Pharmacy not found" });

        let totalAmount = 0;
        const orderItems = [];

        for (const item of items) {
            const batch = await MedicineBatch.findById(item.batchId);
            if (!batch) return res.status(404).json({ message: `Batch not found: ${item.batchId}` });
            if (!batch.isActive) return res.status(400).json({ message: `Batch is inactive: ${item.batchId}` });

            const inventory = await Inventory.findOne({
                distributorId,
                medicineId: batch.medicineId,
            });
            if (!inventory || inventory.availableStock < item.quantity) {
                return res.status(400).json({ message: `Insufficient stock for medicine: ${batch.medicineId}` });
            }

            const subtotal = batch.salePrice * item.quantity;
            totalAmount += subtotal;

            orderItems.push({
                medicineId: batch.medicineId,
                batchId: item.batchId,
                quantity: item.quantity,
                salePrice: batch.salePrice,
                subtotal,
            });
        }

        const order = await Order.create({
            pharmacyId: pharmacy._id,
            distributorId,
            items: orderItems,
            totalAmount,
            note,
        });

        try {
            const user = await User.findById(req.user._id);
            if (user?.email) {
                await sendEmail({
                    to: user.email,
                    subject: "Order Placed Successfully — Medistro",
                    html: emailTemplates.orderConfirmation(user.username, {
                        orderId: order._id.toString().slice(-8).toUpperCase(),
                        totalAmount: order.totalAmount,
                    }),
                });
            }
        } catch (emailErr) {
            console.error("Order email failed:", emailErr.message);
        }

        res.status(201).json({ message: "Order placed successfully", order });
    } catch (error) {
        res.status(500).json({ message: "Internal server error", error: error.message });
    }
}

const getOrders = async (req, res) => {
    try {
        let orders;

        if (req.user.role === "distributor") {
            const { Distributor } = await import("../models/distributor.model.js");
            const distributor = await Distributor.findOne({ userId: req.user._id });
            orders = await Order.find({ distributorId: distributor._id })
                .populate("pharmacyId", "pharmacyName ownerName address contactNumber licenseNumber")
                .populate("items.medicineId", "name genericName");
        } else if (req.user.role === "pharmacy") {
            const pharmacy = await Pharmacy.findOne({ userId: req.user._id });
            orders = await Order.find({ pharmacyId: pharmacy._id })
                .populate("distributorId", "companyName address contactNumber licenseNumber")
                .populate("pharmacyId", "pharmacyName address contactNumber drugLicenseNumber")
                .populate("items.medicineId", "name genericName");
        } else {
            orders = await Order.find()
                .populate("pharmacyId", "pharmacyName")
                .populate("distributorId", "companyName");
        }

        res.status(200).json({ orders });
    } catch (error) {
        res.status(500).json({ message: "Internal server error", error: error.message });
    }
}

const getOrder = async (req, res) => {
    try {
        const order = await Order.findById(req.params.id)
            .populate("pharmacyId", "pharmacyName ownerName address contactNumber licenseNumber")
            .populate("distributorId", "companyName address contactNumber licenseNumber")
            .populate("items.medicineId", "name genericName unitType");

        if (!order) return res.status(404).json({ message: "Order not found" });

        res.status(200).json({ order });
    } catch (error) {
        res.status(500).json({ message: "Internal server error", error: error.message });
    }
}

const approveOrder = async (req, res) => {
    try {
        const order = await Order.findById(req.params.id);
        if (!order) return res.status(404).json({ message: "Order not found" });
        if (order.status !== "pending") return res.status(400).json({ message: "Order is not pending" });

        for (const item of order.items) {
            const inventory = await Inventory.findOne({
                distributorId: order.distributorId,
                medicineId: item.medicineId,
            });

            if (!inventory || inventory.availableStock < item.quantity) {
                return res.status(400).json({ message: "Insufficient stock to approve order" });
            }

            inventory.reservedStock += item.quantity;
            inventory.availableStock -= item.quantity;
            await inventory.save();
        }

        order.status = "approved";
        await order.save();

        const invoiceNumber = `INV-${Date.now()}`;
        const invoice = await Invoice.create({
            orderId: order._id,
            pharmacyId: order.pharmacyId,
            distributorId: order.distributorId,
            invoiceNumber,
            totalAmount: order.totalAmount,
            dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
        });

        res.status(200).json({ message: "Order approved successfully", order, invoice });
    } catch (error) {
        res.status(500).json({ message: "Internal server error", error: error.message });
    }
}

const rejectOrder = async (req, res) => {
    try {
        const { rejectionReason } = req.body;
        const order = await Order.findById(req.params.id);
        if (!order) return res.status(404).json({ message: "Order not found" });
        if (order.status !== "pending") return res.status(400).json({ message: "Order is not pending" });

        order.status = "rejected";
        order.rejectionReason = rejectionReason;
        await order.save();

        res.status(200).json({ message: "Order rejected", order });
    } catch (error) {
        res.status(500).json({ message: "Internal server error", error: error.message });
    }
}

const cancelOrder = async (req, res) => {
    try {
        const order = await Order.findById(req.params.id);
        if (!order) return res.status(404).json({ message: "Order not found" });
        if (order.status !== "pending") return res.status(400).json({ message: "Only pending orders can be cancelled" });

        order.status = "rejected";
        order.rejectionReason = "Cancelled by pharmacy";
        await order.save();

        res.status(200).json({ message: "Order cancelled successfully", order });
    } catch (error) {
        res.status(500).json({ message: "Internal server error", error: error.message });
    }
}

const updateOrderStatus = async (req, res) => {
    try {
        const { status } = req.body;
        const validStatuses = ["pending", "approved", "rejected", "dispatched", "delivered"];

        if (!validStatuses.includes(status)) {
            return res.status(400).json({ message: "Invalid status" });
        }

        const order = await Order.findById(req.params.id);
        if (!order) return res.status(404).json({ message: "Order not found" });

        order.status = status;
        await order.save();

        res.status(200).json({ message: "Order status updated successfully", order });
    } catch (error) {
        res.status(500).json({ message: "Internal server error", error: error.message });
    }
}

export { placeOrder, getOrders, getOrder, approveOrder, rejectOrder, cancelOrder, updateOrderStatus };