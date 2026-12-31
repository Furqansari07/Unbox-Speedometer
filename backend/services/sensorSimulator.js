
const db = require("../config/db");

function startSensorSimulator(io) {
    console.log("Robot sensor simulator started...");

    setInterval(async () => {
        try {
            // Generate simulated robot speed
            const speed = Number((Math.random() * 100).toFixed(2));

            // Save speed reading in MySQL
            const [result] = await db.execute(
                "INSERT INTO speed_readings (speed) VALUES (?)",
                [speed]
            );

            // Prepare sensor data
            const reading = {
                id: result.insertId,
                speed: speed,
                recorded_at: new Date().toISOString()
            };

            // Send new reading to connected clients
            io.emit("speedUpdate", reading);

            console.log("New speed reading:", reading);

        } catch (error) {
            console.error("Sensor error:", error.message);
        }
    }, 1000);
}

module.exports = startSensorSimulator;
