const errorHandler = (err, req, res, next) => {
    console.error(err.stack || err.message);

    if (err.name === "CastError") {
        return res.status(400).json({ success: false, message: "Invalid resource ID format" });
    }

    if (err.code === 11000) {
        const field = Object.keys(err.keyPattern || {})[0] || "field";
        return res.status(409).json({ success: false, message: `${field} already exists` });
    }

    const statusCode = err.statusCode || 500;
    res.status(statusCode).json({
        success: false,
        message: err.message || "Internal Server Error"
    });
};

module.exports = errorHandler;
