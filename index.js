require("dotenv").config();
const express = require("express");
const helmet = require("helmet");
const cors = require("cors");
const rateLimit = require("express-rate-limit");
const bfhlRoutes = require("./routes/bfhl");

const app = express();

app.use(helmet());
app.use(cors());
app.use(
    rateLimit({
        windowMs: 15 * 60 * 1000, // 15 minutes
        max: 100,
        standardHeaders: true,
        legacyHeaders: false,
        message: {
            is_success: false,
            error: "Too many requests, please try again later.",
        },
    })
);

app.use(express.json({ limit: "1mb" }));

app.use((err, _req, res, next) => {
    if (err.type === "entity.parse.failed") {
        return res.status(400).json({
            is_success: false,
            official_email: process.env.OFFICIAL_EMAIL,
            error: "Invalid JSON in request body.",
        });
    }
    next(err);
});

app.use("/", bfhlRoutes);

app.use((_req, res) => {
    res.status(404).json({
        is_success: false,
        official_email: process.env.OFFICIAL_EMAIL,
        error: "Route not found.",
    });
});

app.use((err, _req, res, _next) => {
    console.error("Unhandled error:", err);
    res.status(500).json({
        is_success: false,
        official_email: process.env.OFFICIAL_EMAIL,
        error: "Internal server error.",
    });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`BFHL API running on port ${PORT}`);
});
