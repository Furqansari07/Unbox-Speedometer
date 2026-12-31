
const express = require("express");
const http = require("http");
const cors = require("cors");
const { Server } = require("socket.io");
require("dotenv").config();

const db = require("./config/db");

const app = express();
const server = http.createServer(app);
const startSensorSimulator = require("./services/sensorSimulator");

const allowedOrigins = [
    "http://localhost:5173",
    "http://localhost:3000"
];

app.use(cors({
    origin: allowedOrigins
}));

app.use(express.json());

// Initialize Socket.IO
const io = new Server(server, {
    cors: {
        origin: allowedOrigins,
        methods: ["GET", "POST"]
    }
});

// Test API
app.get("/", (req, res) => {
    res.json({
        message: "Unbox Speedometer Backend is running!"
    });
});


// Get the latest speed readings
app.get("/api/speed/history", async (req, res) => {
    try {
        const [rows] = await db.execute(
            `SELECT id, speed, recorded_at
             FROM speed_readings
             ORDER BY id DESC
             LIMIT 20`
        );

        res.json(rows.reverse());
    } catch (error) {
        console.error("History API error:", error.message);

        res.status(500).json({
            message: "Failed to fetch speed history"
        });
    }
});


// Test database connection
app.get("/api/health", async (req, res) => {
    try {
        await db.query("SELECT 1");

        res.json({
            status: "success",
            database: "Connected"
        });
    } catch (error) {
        console.error("Database error:", error.message);

        res.status(500).json({
            status: "error",
            database: "Disconnected"
        });
    }
});

// Socket.IO connection
io.on("connection", (socket) => {
    console.log("Frontend connected:", socket.id);

    socket.on("disconnect", () => {
        console.log("Frontend disconnected:", socket.id);
    });
});

// Start server
const PORT = process.env.PORT || 5000;

server.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);

    // Start generating robot sensor readings
    startSensorSimulator(io);
});
