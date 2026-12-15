const express = require("express");
const {
    createComplaint,
    getComplaints,
    getComplaintById,
    updateComplaint,
    deleteComplaint,
    getAnalytics,
    assessComplaintDraft
} = require("../controllers/complaint.controller");
const { protect, requireAdmin } = require("../middleware/auth.middleware");
const validate = require("../middleware/validate.middleware");
const { createComplaintSchema, updateComplaintSchema, aiAssessSchema } = require("../validators/schemas");

const router = express.Router();

router.use(protect);

router.get("/analytics", getAnalytics);
router.post("/assess", validate(aiAssessSchema), assessComplaintDraft);

router.route("/")
    .get(getComplaints)
    .post(validate(createComplaintSchema), createComplaint);

router.route("/:id")
    .get(getComplaintById)
    .put(requireAdmin, validate(updateComplaintSchema), updateComplaint)
    .delete(requireAdmin, deleteComplaint);

module.exports = router;
