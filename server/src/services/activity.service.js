const Activity = require("../models/Activity");

const logActivity = async ({
    complaintId,
    performedBy,
    action,
    previousStatus = null,
    newStatus = null,
    description
}) => {
    return Activity.create({
        complaintId,
        performedBy,
        action,
        previousStatus,
        newStatus,
        description
    });
};

module.exports = { logActivity };
