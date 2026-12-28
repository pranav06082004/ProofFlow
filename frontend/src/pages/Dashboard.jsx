
import { useEffect, useState } from "react";
import API from "../services/api";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function Dashboard() {
  const [serverMessage, setServerMessage] = useState("Connecting to server...");

  const { user, logout } = useAuth();
  const navigate = useNavigate();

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

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  return (
    <div>
      <h2>Dashboard</h2>
      <p>Welcome to your ProofFlow dashboard.</p>

      <h3>Welcome, {user?.name}</h3>

      <button onClick={handleLogout}>
        Logout
      </button>

      <div className="dashboard-placeholder">
        <h3>Backend Connection Status</h3>
        <p>{serverMessage}</p>
      </div>
    </div>
  );
}

export default Dashboard;
