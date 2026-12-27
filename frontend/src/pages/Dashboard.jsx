import { useEffect, useState } from "react";
import API from "../services/api";

function Dashboard() {
  const [serverMessage, setServerMessage] = useState("Connecting to server...");

  useEffect(() => {
    const checkBackend = async () => {
      try {
        const response = await API.get("/health");
        setServerMessage(response.data.message);
      } catch (error) {
        setServerMessage("Backend connection failed");
        console.error("API Error:", error.message);
      }
    };

    checkBackend();
  }, []);

  return (
    <div>
      <h2>Dashboard</h2>
      <p>Welcome to your ProofFlow dashboard.</p>

      <div className="dashboard-placeholder">
        <h3>Backend Connection Status</h3>
        <p>{serverMessage}</p>
      </div>
    </div>
  );
}

export default Dashboard;