const { z } = require("zod");

const registerSchema = z.object({
    name: z.string().trim().min(2, "Name must be at least 2 characters").max(80),
    email: z.string().trim().email("Invalid email address"),
    password: z.string().min(6, "Password must be at least 6 characters"),
    role: z.enum(["user", "admin"]).optional()
});

const loginSchema = z.object({
    email: z.string().trim().email("Invalid email address"),
    password: z.string().min(1, "Password is required")
});

const updateProfileSchema = z.object({
    name: z.string().trim().min(2, "Name must be at least 2 characters").max(80).optional(),
    password: z.string().min(6, "Password must be at least 6 characters").optional()
});

const createComplaintSchema = z.object({
    title: z.string().trim().min(3, "Title must be at least 3 characters").max(150),
    description: z.string().trim().min(10, "Description must be at least 10 characters"),
    category: z.string().trim().min(2).max(50).optional(),
    severity: z.enum(["low", "medium", "high", "critical"]).optional(),
    priority: z.enum(["low", "medium", "high", "urgent"]).optional()
});

const updateComplaintSchema = z.object({
    title: z.string().trim().min(3).max(150).optional(),
    description: z.string().trim().min(10).optional(),
    category: z.string().trim().min(2).max(50).optional(),
    severity: z.enum(["low", "medium", "high", "critical"]).optional(),
    priority: z.enum(["low", "medium", "high", "urgent"]).optional(),
    status: z.enum(["submitted", "under_review", "in_progress", "resolved", "rejected"]).optional(),
    assignedTo: z.string().nullable().optional(),
    note: z.string().trim().max(500).optional()
});

const aiAssessSchema = z.object({
    title: z.string().trim().min(3, "Title is required for assessment"),
    description: z.string().trim().min(5, "Description is required for assessment")
});

module.exports = {
    registerSchema,
    loginSchema,
    updateProfileSchema,
    createComplaintSchema,
    updateComplaintSchema,
    aiAssessSchema
};
