import React from "react";

const Bookings = () => {
  return (
    <div className="p-8">
      <h2 className="text-3xl font-bold text-gray-800 mb-6">Recent Bookings</h2>
      <div className="bg-white rounded-lg shadow-sm p-6">
        <p className="text-gray-500 text-center py-8">Fetching booking history data...</p>
      </div>
    </div>
  );
};

export default Bookings;
