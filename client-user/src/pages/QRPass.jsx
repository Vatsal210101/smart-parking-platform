import React, { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { getBookingById } from "../api/api";

const QRPass = () => {
  const location = useLocation();
  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);

  // Get booking ID from location state or URL params
  const bookingId = location.state?.bookingId;

  useEffect(() => {
    const fetchBooking = async () => {
      if (!bookingId) {
        setLoading(false);
        return;
      }

      try {
        const response = await getBookingById(bookingId);
        setBooking(response.data);
      } catch (error) {
        console.error("Error fetching booking:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchBooking();
  }, [bookingId]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-xl text-gray-600">Loading...</div>
      </div>
    );
  }

  if (!bookingId || !booking) {
    return (
      <div className="p-8 max-w-md mx-auto">
        <div className="bg-white rounded-lg shadow-md p-8 text-center">
          <div className="text-6xl mb-4">⚠️</div>
          <h2 className="text-2xl font-bold text-gray-800 mb-4">
            No Booking Found
          </h2>
          <p className="text-gray-600 mb-6">
            Unable to load booking details. Please check your bookings from My Passes.
          </p>
          <Link
            to="/my-passes"
            className="inline-block bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg transition"
          >
            View My Passes
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="p-8 max-w-md mx-auto">
      <div className="bg-white rounded-lg shadow-lg p-8 text-center border-t-8 border-green-500">
        <h2 className="text-2xl font-bold text-gray-800 mb-2">Booking Confirmed!</h2>
        <p className="text-gray-600 mb-8">Show this QR code at the entry gate.</p>
        
        <div className="bg-gray-100 p-4 mb-8 inline-block rounded-lg">
          {booking?.qrCode ? (
            <img 
              src={booking.qrCode} 
              alt="QR Code" 
              className="w-48 h-48 mx-auto"
            />
          ) : (
            <div className="w-48 h-48 bg-gray-300 flex items-center justify-center text-gray-500">
              [QR CODE HERE]
            </div>
          )}
        </div>
        
        <div className="text-left bg-gray-50 p-4 rounded-md mb-6">
          <p className="text-sm text-gray-600 mb-1">
            Lot: <span className="font-semibold text-gray-800">
              {booking?.parkingLot?.name || "City Center Parking"}
            </span>
          </p>
          <p className="text-sm text-gray-600 mb-1">
            Slot: <span className="font-semibold text-gray-800">
              {booking?.slot?.slotNumber || "A-14"}
            </span>
          </p>
          <p className="text-sm text-gray-600">
            Valid until: <span className="font-semibold text-gray-800">
              {booking?.endTime 
                ? new Date(booking.endTime).toLocaleString() 
                : "Today, 5:00 PM"}
            </span>
          </p>
        </div>
        
        <Link to="/" className="text-blue-600 hover:underline">
          Return Home
        </Link>
      </div>
    </div>
  );
};

export default QRPass;
