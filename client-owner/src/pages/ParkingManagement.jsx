import React, { useEffect, useState } from "react";
import { getMyParkingLots, deleteParkingLot, addParkingLot, updateParkingLot } from "../api/api";
import { toast } from "react-toastify";

const ParkingManagement = () => {
  const [parkingLots, setParkingLots] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingLot, setEditingLot] = useState(null);
  const [formData, setFormData] = useState({
    name: "",
    address: "",
    totalSlots: "",
    basePricePerHour: "",
    location: { lat: 0, lng: 0 },
  });

  useEffect(() => {
    fetchParkingLots();
  }, []);

  const fetchParkingLots = async () => {
    try {
      const response = await getMyParkingLots();
      setParkingLots(response.data);
    } catch (error) {
      console.error("Error fetching parking lots:", error);
      toast.error("Failed to load parking lots");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this parking lot?")) {
      return;
    }

    try {
      await deleteParkingLot(id);
      toast.success("Parking lot deleted successfully");
      fetchParkingLots();
    } catch (error) {
      console.error("Error deleting parking lot:", error);
      toast.error("Failed to delete parking lot");
    }
  };

  const handleOpenModal = (lot = null) => {
    if (lot) {
      setEditingLot(lot);
      setFormData({
        name: lot.name,
        address: lot.address,
        totalSlots: lot.totalSlots,
        basePricePerHour: lot.basePricePerHour,
        location: lot.location || { lat: 0, lng: 0 },
      });
    } else {
      setEditingLot(null);
      setFormData({
        name: "",
        address: "",
        totalSlots: "",
        basePricePerHour: "",
        location: { lat: 0, lng: 0 },
      });
    }
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setEditingLot(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      if (editingLot) {
        await updateParkingLot(editingLot._id, formData);
        toast.success("Parking lot updated successfully");
      } else {
        await addParkingLot(formData);
        toast.success("Parking lot added successfully");
      }
      handleCloseModal();
      fetchParkingLots();
    } catch (error) {
      console.error("Error saving parking lot:", error);
      toast.error(error.response?.data?.message || "Failed to save parking lot");
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-xl text-gray-600">Loading...</div>
      </div>
    );
  }

  return (
    <div className="p-8">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-3xl font-bold text-gray-800">My Parking Lots</h2>
        <button 
          onClick={() => handleOpenModal()}
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md font-medium transition"
        >
          + Add New Lot
        </button>
      </div>

      {parkingLots.length === 0 ? (
        <div className="bg-white rounded-lg shadow-sm p-12 text-center">
          <p className="text-gray-500 text-lg">No parking lots yet. Add your first one!</p>
        </div>
      ) : (
        <div className="bg-white rounded-lg shadow-sm overflow-hidden">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Address</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Total Slots</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Available</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Price/Hr</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {parkingLots.map((lot) => (
                <tr key={lot._id}>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{lot.name}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{lot.address}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{lot.totalSlots}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    <span className="text-green-600 font-semibold">{lot.availableSlots || 0}</span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">${lot.basePricePerHour}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <button 
                      onClick={() => handleOpenModal(lot)}
                      className="text-indigo-600 hover:text-indigo-900 mr-3"
                    >
                      Edit
                    </button>
                    <button 
                      onClick={() => handleDelete(lot._id)}
                      className="text-red-600 hover:text-red-900"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-8 max-w-md w-full mx-4">
            <h3 className="text-2xl font-bold text-gray-800 mb-6">
              {editingLot ? "Edit Parking Lot" : "Add New Parking Lot"}
            </h3>
            <form onSubmit={handleSubmit}>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Name
                  </label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-blue-500 focus:border-blue-500"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Address
                  </label>
                  <input
                    type="text"
                    name="address"
                    value={formData.address}
                    onChange={handleInputChange}
                    className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-blue-500 focus:border-blue-500"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Total Slots
                  </label>
                  <input
                    type="number"
                    name="totalSlots"
                    value={formData.totalSlots}
                    onChange={handleInputChange}
                    className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-blue-500 focus:border-blue-500"
                    required
                    min="1"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Price per Hour ($)
                  </label>
                  <input
                    type="number"
                    name="basePricePerHour"
                    value={formData.basePricePerHour}
                    onChange={handleInputChange}
                    className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-blue-500 focus:border-blue-500"
                    required
                    min="0"
                    step="0.01"
                  />
                </div>
              </div>
              <div className="flex gap-3 mt-6">
                <button
                  type="submit"
                  className="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-2 px-4 rounded-md font-medium transition"
                >
                  {editingLot ? "Update" : "Add"}
                </button>
                <button
                  type="button"
                  onClick={handleCloseModal}
                  className="flex-1 bg-gray-300 hover:bg-gray-400 text-gray-800 py-2 px-4 rounded-md font-medium transition"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ParkingManagement;
