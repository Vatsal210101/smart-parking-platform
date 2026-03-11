import React, { useState, useEffect } from "react";
import { useNavigate, useParams, useLocation } from "react-router-dom";
import { createBooking, processPayment, confirmBooking } from "../api/api";
import { toast } from "react-toastify";

const Payment = () => {
  const { id } = useParams(); // parking lot id
  const navigate = useNavigate();
  const location = useLocation();
  const [loading, setLoading] = useState(false);
  const [bookingData, setBookingData] = useState(null);

  // Get slot from URL params
  const searchParams = new URLSearchParams(location.search);
  const slotId = searchParams.get("slot");

  useEffect(() => {
    if (!slotId) {
      toast.error("No slot selected");
      navigate(`/booking/${id}`);
    }
  }, [slotId, id, navigate]);

  const handlePayment = async () => {
    setLoading(true);
    try {
      // Step 1: Create booking
      const startTime = new Date();
      const endTime = new Date(startTime.getTime() + 2 * 60 * 60 * 1000); // 2 hours from now

      const bookingResponse = await createBooking({
        parkingLotId: id,
        slotId: slotId,
        startTime: startTime.toISOString(),
        endTime: endTime.toISOString(),
      });

      const booking = bookingResponse.data;
      setBookingData(booking);

      // Step 2: Process payment
      const paymentResponse = await processPayment({
        bookingId: booking._id,
        paymentMethod: "card",
        amount: booking.totalAmount,
      });

      if (paymentResponse.data.success) {
        // Step 3: Confirm booking and generate QR code
        const confirmedBooking = await confirmBooking(booking._id);

        toast.success("Payment successful!");
        
        // Navigate to QR pass with booking ID
        navigate("/qrpass", { state: { bookingId: booking._id } });
      } else {
        toast.error("Payment failed. Please try again.");
      }
    } catch (error) {
      console.error("Payment error:", error);
      toast.error(error.response?.data?.message || "Payment failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-8 max-w-md mx-auto">
      <div className="bg-white rounded-lg shadow-md p-8 text-center">
        <h2 className="text-2xl font-bold text-gray-800 mb-6">Complete Payment</h2>
        <p className="text-gray-600 mb-4">
          Booking Duration: <span className="font-semibold">2 hours</span>
        </p>
        {bookingData && (
          <p className="text-gray-600 mb-8">
            Amount to pay:{" "}
            <span className="text-xl font-bold text-gray-800">
              ${bookingData.totalAmount.toFixed(2)}
            </span>
          </p>
        )}
        {!bookingData && (
          <p className="text-gray-600 mb-8">
            Amount to pay:{" "}
            <span className="text-xl font-bold text-gray-800">Calculating...</span>
          </p>
        )}

        <div className="mb-6 text-left bg-gray-50 p-4 rounded-md">
          <p className="text-sm text-gray-600 mb-2">Payment Method: Card</p>
          <p className="text-xs text-gray-500">
            This is a demo payment. Your booking will be confirmed immediately.
          </p>
        </div>

        <button
          onClick={handlePayment}
          disabled={loading}
          className={`w-full font-bold py-3 px-4 rounded transition ${
            loading
              ? "bg-gray-400 cursor-not-allowed"
              : "bg-green-500 hover:bg-green-600 text-white"
          }`}
        >
          {loading ? "Processing..." : "Pay Now"}
        </button>
      </div>
    </div>
  );
};

export default Payment;
