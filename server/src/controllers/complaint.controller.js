const Complaint = require("../models/Complaint");
const Activity = require("../models/Activity");
const { assessComplaintText } = require("../services/ai.service");
const { logActivity } = require("../services/activity.service");

const createComplaint = async (req, res, next) => {
    try {
        const { title, description, category, severity, priority } = req.body;

        const aiAssessment = assessComplaintText(title, description);

        const complaint = await Complaint.create({
            title,
            description,
            category: category || aiAssessment.suggestedCategory,
            severity: severity || aiAssessment.suggestedSeverity,
            priority: priority || aiAssessment.suggestedPriority,
            submittedBy: req.user._id,
            aiAssessment
        });

        await logActivity({
            complaintId: complaint._id,
            performedBy: req.user._id,
            action: "COMPLAINT_SUBMITTED",
            previousStatus: null,
            newStatus: complaint.status,
            description: `Complaint submitted by ${req.user.name}`
        });

        const populated = await Complaint.findById(complaint._id)
            .populate("submittedBy", "name email role")
            .populate("assignedTo", "name email role");

        res.status(201).json({
            success: true,
            complaint: populated
        });
    } catch (error) {
        next(error);
    }
};

const getComplaints = async (req, res, next) => {
    try {
        const { status, priority, category, severity, search } = req.query;
        const filter = {};

        if (req.user.role !== "admin") {
            filter.submittedBy = req.user._id;
        }

        if (status) filter.status = status;
        if (priority) filter.priority = priority;
        if (severity) filter.severity = severity;
        if (category) filter.category = category;
        if (search) {
            filter.$or = [
                { title: { $regex: search, $options: "i" } },
                { description: { $regex: search, $options: "i" } }
            ];
        }

        const complaints = await Complaint.find(filter)
            .populate("submittedBy", "name email role")
            .populate("assignedTo", "name email role")
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            count: complaints.length,
            complaints
        });
    } catch (error) {
        next(error);
    }
};

const getComplaintById = async (req, res, next) => {
    try {
        const complaint = await Complaint.findById(req.params.id)
            .populate("submittedBy", "name email role")
            .populate("assignedTo", "name email role");

        if (!complaint) {
            return res.status(404).json({ success: false, message: "Complaint not found" });
        }

        if (
            req.user.role !== "admin" &&
            complaint.submittedBy._id.toString() !== req.user._id.toString()
        ) {
            return res.status(403).json({ success: false, message: "Forbidden: Access denied" });
        }

        const activities = await Activity.find({ complaintId: complaint._id })
            .populate("performedBy", "name email role")
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            complaint,
            activities
        });
    } catch (error) {
        next(error);
    }
};

const updateComplaint = async (req, res, next) => {
    try {
        const complaint = await Complaint.findById(req.params.id);
        if (!complaint) {
            return res.status(404).json({ success: false, message: "Complaint not found" });
        }

        if (req.user.role !== "admin") {
            return res.status(403).json({ success: false, message: "Forbidden: Admin access required" });
        }

        const previousStatus = complaint.status;
        const changes = [];

        const updatableFields = ["title", "description", "category", "severity", "priority", "status", "assignedTo"];
        for (const field of updatableFields) {
            if (req.body[field] !== undefined && String(req.body[field]) !== String(complaint[field])) {
                changes.push(`${field}: ${complaint[field] ?? "unassigned"} -> ${req.body[field] ?? "unassigned"}`);
                complaint[field] = req.body[field];
            }
        }

        await complaint.save();

        if (changes.length > 0 || req.body.note) {
            await logActivity({
                complaintId: complaint._id,
                performedBy: req.user._id,
                action: req.body.status && req.body.status !== previousStatus ? "STATUS_UPDATED" : "COMPLAINT_UPDATED",
                previousStatus,
                newStatus: complaint.status,
                description: req.body.note || `Updated ${changes.join(", ")}`
            });
        }

        const populated = await Complaint.findById(complaint._id)
            .populate("submittedBy", "name email role")
            .populate("assignedTo", "name email role");

        const activities = await Activity.find({ complaintId: complaint._id })
            .populate("performedBy", "name email role")
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            complaint: populated,
            activities
        });
    } catch (error) {
        next(error);
    }
};

const deleteComplaint = async (req, res, next) => {
    try {
        const complaint = await Complaint.findById(req.params.id);
        if (!complaint) {
            return res.status(404).json({ success: false, message: "Complaint not found" });
        }

        if (req.user.role !== "admin") {
            return res.status(403).json({ success: false, message: "Forbidden: Admin access required" });
        }

        await Activity.deleteMany({ complaintId: complaint._id });
        await complaint.deleteOne();

        res.status(200).json({
            success: true,
            message: "Complaint deleted successfully"
        });
    } catch (error) {
        next(error);
    }
};

const getAnalytics = async (req, res, next) => {
    try {
        const matchStage = req.user.role === "admin" ? {} : { submittedBy: req.user._id };

        const [total, byStatus, byPriority, byCategory, bySeverity, recentActivities] = await Promise.all([
            Complaint.countDocuments(matchStage),
            Complaint.aggregate([{ $match: matchStage }, { $group: { _id: "$status", count: { $sum: 1 } } }]),
            Complaint.aggregate([{ $match: matchStage }, { $group: { _id: "$priority", count: { $sum: 1 } } }]),
            Complaint.aggregate([{ $match: matchStage }, { $group: { _id: "$category", count: { $sum: 1 } } }]),
            Complaint.aggregate([{ $match: matchStage }, { $group: { _id: "$severity", count: { $sum: 1 } } }]),
            Activity.find(req.user.role === "admin" ? {} : { performedBy: req.user._id })
                .populate("performedBy", "name role")
                .populate("complaintId", "title status")
                .sort({ createdAt: -1 })
                .limit(10)
        ]);

        res.status(200).json({
            success: true,
            analytics: {
                total,
                byStatus,
                byPriority,
                byCategory,
                bySeverity,
                recentActivities
            }
        });
    } catch (error) {
        next(error);
    }
};

const assessComplaintDraft = async (req, res) => {
    const { title, description } = req.body;
    const assessment = assessComplaintText(title, description);
    res.status(200).json({
        success: true,
        assessment
    });
};

module.exports = {
    createComplaint,
    getComplaints,
    getComplaintById,
    updateComplaint,
    deleteComplaint,
    getAnalytics,
    assessComplaintDraft
};
