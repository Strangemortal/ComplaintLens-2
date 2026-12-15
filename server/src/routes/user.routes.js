const express = require("express");
const { getUsers, updateUserRole } = require("../controllers/user.controller");
const { protect, requireAdmin } = require("../middleware/auth.middleware");

const router = express.Router();

router.use(protect, requireAdmin);

router.get("/", getUsers);
router.put("/:id/role", updateUserRole);

module.exports = router;
