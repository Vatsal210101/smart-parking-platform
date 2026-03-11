import React, { useEffect, useState } from "react";
import { getOwnerStats } from "../api/api";

const Dashboard = () => {
  const [stats, setStats] = useState({
    totalRevenue: 0,
    activeBookings: 0,
    availableSlots: 0,
    totalSlots: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const response = await getOwnerStats();
      setStats(response.data);
    } catch (error) {
      console.error("Error fetching stats:", error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-xl text-gray-600">Loading dashboard...</div>
      </div>
    );
  }

  return (
    <div className="p-8">
      <h2 className="text-3xl font-bold text-gray-800 mb-6">Overview Dashboard</h2>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white p-6 rounded-lg shadow-sm border-l-4 border-blue-500">
          <h3 className="text-gray-500 text-sm font-medium">Total Revenue</h3>
          <p className="text-3xl font-bold text-gray-800">${stats.totalRevenue.toFixed(2)}</p>
        </div>
        <div className="bg-white p-6 rounded-lg shadow-sm border-l-4 border-green-500">
          <h3 className="text-gray-500 text-sm font-medium">Active Bookings</h3>
          <p className="text-3xl font-bold text-gray-800">{stats.activeBookings}</p>
        </div>
        <div className="bg-white p-6 rounded-lg shadow-sm border-l-4 border-purple-500">
          <h3 className="text-gray-500 text-sm font-medium">Available Slots</h3>
          <p className="text-3xl font-bold text-gray-800">
            {stats.availableSlots} / {stats.totalSlots}
          </p>
        </div>
      </div>
      <div className="bg-white p-8 rounded-lg shadow-sm">
        <h3 className="text-xl font-semibold mb-4 text-gray-800">Recent Activity</h3>
        <p className="text-gray-500">Charts placeholder: Install Chart.js to render revenue over time.</p>
      </div>
    </div>
  );
};

export default Dashboard;
