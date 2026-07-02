import { Invoice } from "../models/invoice.model.js";
import { Order } from "../models/order.model.js";
import { Pharmacy } from "../models/pharmacy.model.js";
import { Distributor } from "../models/distributor.model.js";

export const createInvoice = async (req, res) => {
    try {
        const { orderId } = req.body;
        
        const order = await Order.findById(orderId);
        if (!order) return res.status(404).json({ message: "Order not found" });

        // Invoice already exists?
        const existing = await Invoice.findOne({ orderId });
        if (existing) return res.status(400).json({ message: "Invoice already exists for this order" });

        const invoice = await Invoice.create({
            orderId,
            pharmacyId: order.pharmacyId,
            distributorId: order.distributorId,
            invoiceNumber: "INV-" + Date.now(),
            totalAmount: order.totalAmount,
            amountPaid: 0,
            paymentStatus: "unpaid",
            dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) // 7 days from now
        });

        res.status(201).json(invoice);
    } catch (error) {
        res.status(500).json({ message: "Internal server error", error: error.message });
    }
};

export const getInvoices = async (req, res) => {
    try {
        const user = req.user;
        let query = {};
        
        if (user.role === "distributor") {
            const distributor = await Distributor.findOne({ userId: user._id });
            query.distributorId = distributor._id;
        } else if (user.role === "pharmacy") {
            const pharmacy = await Pharmacy.findOne({ userId: user._id });
            query.pharmacyId = pharmacy._id;
        }

        const invoices = await Invoice.find(query)
            .populate("pharmacyId")
            .populate("distributorId")
            .populate({
                path: "orderId",
                populate: {
                    path: "items.medicineId"
                }
            });
            
        res.status(200).json(invoices);
    } catch (error) {
        res.status(500).json({ message: "Internal server error", error: error.message });
    }
};

export const updateInvoiceStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const { paymentStatus, amountPaid } = req.body;

        const invoice = await Invoice.findByIdAndUpdate(id, {
            paymentStatus,
            amountPaid
        }, { new: true });

        if (!invoice) return res.status(404).json({ message: "Invoice not found" });
        res.status(200).json(invoice);
    } catch (error) {
        res.status(500).json({ message: "Internal server error", error: error.message });
    }
};
