
import { useEffect, useState } from "react";
import { io } from "socket.io-client";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid
} from "recharts";
import "./App.css";

const SOCKET_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000";

const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000";

function App() {
  const [speed, setSpeed] = useState(0);
  const [history, setHistory] = useState([]);
  const [connected, setConnected] = useState(false);
  const [totalReadings, setTotalReadings] = useState(0);
  const [lastUpdated, setLastUpdated] = useState("--");

  useEffect(() => {
    // Load historical readings
    fetch(`${API_URL}/api/speed/history`)
      .then((response) => {
        if (!response.ok) {
          throw new Error("Failed to load history");
        }
        return response.json();
      })
      .then((data) => {
        setHistory(data);
        setTotalReadings(data.length);

        if (data.length > 0) {
          const latest = data[data.length - 1];
          setSpeed(Number(latest.speed));
          setLastUpdated(
            new Date(latest.recorded_at).toLocaleTimeString()
          );
        }
      })
      .catch((error) => {
        console.error("History error:", error);
      });

    // Connect to Socket.IO
    const socket = io(SOCKET_URL);

    socket.on("connect", () => {
      setConnected(true);
    });

    socket.on("disconnect", () => {
      setConnected(false);
    });

    // Receive live speed readings
    socket.on("speedUpdate", (reading) => {
      const newSpeed = Number(reading.speed);

      setSpeed(newSpeed);
      setLastUpdated(
        new Date(reading.recorded_at).toLocaleTimeString()
      );

      setTotalReadings((previous) => previous + 1);

      setHistory((previous) => [
        ...previous,
        reading
      ].slice(-20));
    });

    return () => {
      socket.disconnect();
    };
  }, []);

  // Calculate speedometer needle angle
  const needleAngle = -135 + (speed / 100) * 270;

  return (
    <div className="dashboard">

      <header className="topbar">
        <div>
          <h1>UNBOX ROBOTICS</h1>
          <p>REAL-TIME ROBOT MONITORING SYSTEM</p>
        </div>

        <div className={`status ${connected ? "online" : "offline"}`}>
          <span className="status-dot"></span>
          {connected ? "LIVE CONNECTION" : "DISCONNECTED"}
        </div>
      </header>

      <main>
        <section className="welcome">
          <div>
            <h2>Robot Speed Monitor</h2>
            <p>Live telemetry and sensor performance</p>
          </div>

          <div className="robot-label">
            ROBOT ID: ROBOT-001
          </div>
        </section>

        <section className="stats-grid">

          <div className="stat-card">
            <span>Current Speed</span>
            <h2>{speed.toFixed(2)} <small>km/h</small></h2>
          </div>

          <div className="stat-card">
            <span>Total Readings</span>
            <h2>{totalReadings}</h2>
          </div>

          <div className="stat-card">
            <span>Maximum Speed</span>
            <h2>
              {history.length
                ? Math.max(...history.map((item) =>
                    Number(item.speed)
                  )).toFixed(2)
                : "0.00"}
              <small> km/h</small>
            </h2>
          </div>

        </section>

        <section className="content-grid">

          <div className="panel gauge-panel">
            <h3>Live Speedometer</h3>

            <div className="gauge">
              <div className="gauge-inner">
                <div
                  className="needle"
                  style={{
                    transform: `translateX(-50%) rotate(${needleAngle}deg)`
                  }}
                ></div>

                <div className="needle-center"></div>

                <div className="speed-value">
                  {speed.toFixed(1)}
                </div>

                <div className="speed-unit">KM/H</div>
              </div>
            </div>

            <div className="gauge-scale">
              <span>0</span>
              <span>50</span>
              <span>100</span>
            </div>

            <p className="gauge-footer">
              Real-time sensor speed
            </p>
          </div>

          <div className="panel chart-panel">
            <h3>Speed History</h3>
            <p className="panel-subtitle">
              Latest 20 sensor readings
            </p>

            <ResponsiveContainer width="100%" height={280}>
              <LineChart data={history}>
                <CartesianGrid strokeDasharray="3 3" stroke="#263449" />

                <XAxis
                  dataKey="id"
                  stroke="#9ca3af"
                  tick={{ fontSize: 11 }}
                />

                <YAxis
                  domain={[0, 100]}
                  stroke="#9ca3af"
                />

                <Tooltip
                  contentStyle={{
                    backgroundColor: "#172337",
                    border: "1px solid #334155",
                    borderRadius: "8px"
                  }}
                />

                <Line
                  type="monotone"
                  dataKey="speed"
                  stroke="#38bdf8"
                  strokeWidth={3}
                  dot={false}
                  isAnimationActive={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>

        </section>

        <section className="panel bottom-panel">
          <div>
            <h3>Sensor Information</h3>
            <p>Robot sensor simulator is generating readings every second.</p>
          </div>

          <div className="last-reading">
            <span>Last Updated</span>
            <strong>{lastUpdated}</strong>
          </div>
        </section>

      </main>

      <footer>
        UNBOX SPEEDOMETER | FULL STACK ROBOTICS ASSIGNMENT
      </footer>

    </div>
  );
}

export default App;
