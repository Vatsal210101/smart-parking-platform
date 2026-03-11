import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { getParkingSlots } from "../api/api";
import { toast } from "react-toastify";
import SlotGrid from "../components/SlotGrid";

const Booking = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [slots, setSlots] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchSlots = async () => {
      try {
        const response = await getParkingSlots(id);
        setSlots(response.data);
      } catch (error) {
        console.error("Error fetching slots:", error);
        toast.error("Failed to load parking slots");
      } finally {
        setLoading(false);
      }
    };

    fetchSlots();
  }, [id]);

  const handleBooking = () => {
    if (selectedSlot) {
      navigate(`/payment/${id}?slot=${selectedSlot}`);
    } else {
      alert("Please select a slot");
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-xl text-gray-600">Loading slots...</div>
      </div>
    );
  }

  return (
    <div className="p-8 max-w-4xl mx-auto">
      <h2 className="text-3xl font-bold text-gray-800 mb-6">Book a Slot</h2>
      <div className="bg-white p-6 rounded-lg shadow-md mb-6">
        <h3 className="text-xl font-semibold mb-4">Select from available slots</h3>
        <SlotGrid slots={slots} onSelect={setSelectedSlot} selected={selectedSlot} />
      </div>
      <button
        onClick={handleBooking}
        disabled={!selectedSlot}
        className={`w-full py-3 rounded-lg text-white font-bold transition ${
          selectedSlot ? "bg-blue-600 hover:bg-blue-700" : "bg-gray-400 cursor-not-allowed"
        }`}
      >
        Proceed to Payment
      </button>
    </div>
  );
};

export default Booking;
