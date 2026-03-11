import React, { useEffect, useState } from "react";
import { getParkingSlots, updateSlotStatus } from "../api/api";
import { toast } from "react-toastify";

const SlotTable = ({ lotId }) => {
  const [slots, setSlots] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (lotId) {
      fetchSlots();
    }
  }, [lotId]);

  const fetchSlots = async () => {
    try {
      const response = await getParkingSlots(lotId);
      setSlots(response.data);
    } catch (error) {
      console.error("Error fetching slots:", error);
      toast.error("Failed to load slots");
    } finally {
      setLoading(false);
    }
  };

  const handleToggleStatus = async (slotId, currentStatus) => {
    const newStatus = currentStatus === "available" ? "maintenance" : "available";
    
    try {
      await updateSlotStatus(slotId, newStatus);
      toast.success(`Slot status updated to ${newStatus}`);
      fetchSlots();
    } catch (error) {
      console.error("Error updating slot status:", error);
      toast.error("Failed to update slot status");
    }
  };

  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow-sm p-8 text-center">
        <div className="text-gray-600">Loading slots...</div>
      </div>
    );
  }

  if (slots.length === 0) {
    return (
      <div className="bg-white rounded-lg shadow-sm p-8 text-center">
        <p className="text-gray-500">No slots available for this parking lot.</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-sm overflow-hidden">
      <table className="min-w-full divide-y divide-gray-200">
        <thead className="bg-gray-50">
          <tr>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Slot Number</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-200">
          {slots.map((slot) => (
            <tr key={slot._id}>
              <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{slot.slotNumber}</td>
              <td className="px-6 py-4 whitespace-nowrap">
                <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full 
                  ${slot.status === 'available' ? 'bg-green-100 text-green-800' : 
                    slot.status === 'occupied' ? 'bg-blue-100 text-blue-800' : 'bg-red-100 text-red-800'}`}
                >
                  {slot.status}
                </span>
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                {slot.status !== 'occupied' && (
                  <button 
                    onClick={() => handleToggleStatus(slot._id, slot.status)}
                    className="text-indigo-600 hover:text-indigo-900"
                  >
                    {slot.status === 'available' ? 'Mark Maintenance' : 'Mark Available'}
                  </button>
                )}
                {slot.status === 'occupied' && (
                  <span className="text-gray-400">Currently occupied</span>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default SlotTable;
