import { Routes, Route, NavLink } from "react-router-dom";
import "./App.css";

import Dashboard from "./pages/Dashboard";
import Login from "./pages/Login";
import Vendors from "./pages/Vendors";
import Documents from "./pages/Documents";

function App() {
  return (
    <div className="app">
      <header className="navbar">
        <h1>ProofFlow</h1>

        <nav>
          <NavLink to="/">Dashboard</NavLink>
          <NavLink to="/vendors">Vendors</NavLink>
          <NavLink to="/documents">Documents</NavLink>
          <NavLink to="/login">Login</NavLink>
        </nav>
      </header>

      <main className="main-content">
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/login" element={<Login />} />
          <Route path="/vendors" element={<Vendors />} />
          <Route path="/documents" element={<Documents />} />
        </Routes>
      </main>
    </div>
  );
}

export default App;