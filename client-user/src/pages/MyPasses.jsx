import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getBookingHistory } from "../api/api";
import { toast } from "react-toastify";

const MyPasses = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchBookings = async () => {
      try {
        const response = await getBookingHistory();
        setBookings(response.data);
      } catch (error) {
        console.error("Error fetching bookings:", error);
        toast.error("Failed to load bookings");
      } finally {
        setLoading(false);
      }
    };

    fetchBookings();
  }, []);

  const getStatusColor = (status) => {
    switch (status) {
      case "confirmed":
        return "bg-green-100 text-green-800";
      case "pending":
        return "bg-yellow-100 text-yellow-800";
      case "completed":
        return "bg-blue-100 text-blue-800";
      case "cancelled":
        return "bg-red-100 text-red-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const handleViewQR = (bookingId) => {
    navigate("/qrpass", { state: { bookingId } });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-xl text-gray-600">Loading your passes...</div>
      </div>
    );
  }

  if (bookings.length === 0) {
    return (
      <div className="p-8 max-w-4xl mx-auto">
        <h2 className="text-3xl font-bold text-gray-800 mb-6">My Passes</h2>
        <div className="bg-white rounded-lg shadow-md p-12 text-center">
          <div className="text-6xl mb-4">📱</div>
          <h3 className="text-xl font-semibold text-gray-700 mb-2">
            No bookings yet
          </h3>
          <p className="text-gray-500 mb-6">
            Start by finding a parking spot and make your first booking!
          </p>
          <button
            onClick={() => navigate("/parking")}
            className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg transition"
          >
            Find Parking
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="p-8 max-w-6xl mx-auto">
      <h2 className="text-3xl font-bold text-gray-800 mb-6">My Passes</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {bookings.map((booking) => (
          <div
            key={booking._id}
            className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition"
          >
            <div className="flex justify-between items-start mb-4">
              <h3 className="text-lg font-semibold text-gray-800">
                {booking.parkingLot?.name || "Parking Lot"}
              </h3>
              <span
                className={`px-2 py-1 rounded-full text-xs font-semibold ${getStatusColor(
                  booking.status
                )}`}
              >
                {booking.status}
              </span>
            </div>

            <div className="space-y-2 mb-4">
              <p className="text-sm text-gray-600">
                <span className="font-medium">Slot:</span>{" "}
                {booking.slot?.slotNumber || "N/A"}
              </p>
              <p className="text-sm text-gray-600">
                <span className="font-medium">Address:</span>{" "}
                {booking.parkingLot?.address || "N/A"}
              </p>
              <p className="text-sm text-gray-600">
                <span className="font-medium">Start:</span>{" "}
                {new Date(booking.startTime).toLocaleString()}
              </p>
              <p className="text-sm text-gray-600">
                <span className="font-medium">End:</span>{" "}
                {new Date(booking.endTime).toLocaleString()}
              </p>
              <p className="text-sm text-gray-600">
                <span className="font-medium">Amount:</span>{" "}
                <span className="font-semibold text-gray-800">
                  ${booking.totalAmount.toFixed(2)}
                </span>
              </p>
            </div>

            {booking.status === "confirmed" && booking.qrCode && (
              <button
                onClick={() => handleViewQR(booking._id)}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white py-2 px-4 rounded-lg transition font-medium"
              >
                View QR Code
              </button>
            )}

            {booking.status === "pending" && (
              <div className="text-center text-sm text-gray-500">
                Payment pending
              </div>
            )}

            {booking.status === "completed" && (
              <div className="text-center text-sm text-gray-500">
                Booking completed
              </div>
            )}

            {booking.status === "cancelled" && (
              <div className="text-center text-sm text-gray-500">
                Booking cancelled
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default MyPasses;
