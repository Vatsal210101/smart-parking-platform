import React, { useState, useEffect } from "react";
import { getMyParkingLots, getParkingSlots } from "../api/api";
import { toast } from "react-toastify";
import SlotTable from "../components/SlotTable";

const SlotManagement = () => {
  const [parkingLots, setParkingLots] = useState([]);
  const [selectedLotId, setSelectedLotId] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchParkingLots();
  }, []);

  const fetchParkingLots = async () => {
    try {
      const response = await getMyParkingLots();
      setParkingLots(response.data);
      if (response.data.length > 0) {
        setSelectedLotId(response.data[0]._id);
      }
    } catch (error) {
      console.error("Error fetching parking lots:", error);
      toast.error("Failed to load parking lots");
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-xl text-gray-600">Loading...</div>
      </div>
    );
  }

  if (parkingLots.length === 0) {
    return (
      <div className="p-8">
        <h2 className="text-3xl font-bold text-gray-800 mb-6">Manage Slots</h2>
        <div className="bg-white rounded-lg shadow-sm p-12 text-center">
          <p className="text-gray-500 text-lg">
            No parking lots found. Please add a parking lot first.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-8">
      <h2 className="text-3xl font-bold text-gray-800 mb-6">Manage Slots</h2>
      <div className="mb-6 bg-white p-4 rounded-lg shadow-sm border border-gray-100 flex gap-4 items-center">
        <label className="font-medium text-gray-700">Select Parking Lot:</label>
        <select 
          value={selectedLotId}
          onChange={(e) => setSelectedLotId(e.target.value)}
          className="border border-gray-300 rounded-md p-2 flex-1 max-w-xs focus:ring-blue-500 focus:border-blue-500"
        >
          {parkingLots.map((lot) => (
            <option key={lot._id} value={lot._id}>
              {lot.name}
            </option>
          ))}
        </select>
      </div>
      {selectedLotId && <SlotTable lotId={selectedLotId} />}
    </div>
  );
};

export default SlotManagement;
