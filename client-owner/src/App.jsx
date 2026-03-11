import React from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import Sidebar from "./components/Sidebar";
import Dashboard from "./pages/Dashboard";
import ParkingManagement from "./pages/ParkingManagement";
import SlotManagement from "./pages/SlotManagement";
import Bookings from "./pages/Bookings";
import Revenue from "./pages/Revenue";
import Auth from "./pages/Auth";

function ProtectedRoute({ children }) {
  const token = localStorage.getItem("ownerToken");
  return token ? children : <Navigate to="/auth" replace />;
}

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/auth" element={<Auth />} />
        <Route
          path="/*"
          element={
            <ProtectedRoute>
              <div className="flex bg-gray-50 min-h-screen">
                <Sidebar />
                <main className="flex-1 overflow-y-auto">
                  <Routes>
                    <Route path="/" element={<Dashboard />} />
                    <Route path="/parking" element={<ParkingManagement />} />
                    <Route path="/slots" element={<SlotManagement />} />
                    <Route path="/bookings" element={<Bookings />} />
                    <Route path="/revenue" element={<Revenue />} />
                  </Routes>
                </main>
              </div>
            </ProtectedRoute>
          }
        />
      </Routes>
      <ToastContainer position="top-right" autoClose={3000} />
    </Router>
  );
}

export default App;
