import React, { useEffect, useState } from "react";
import ParkingCard from "../components/ParkingCard";
import { getParkingLots } from "../api/api";

const ParkingList = () => {
  const [parkingLots, setParkingLots] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [priceFilter, setPriceFilter] = useState({ min: "", max: "" });

  useEffect(() => {
    fetchParkingLots();
  }, []);

  const fetchParkingLots = async (filters = {}) => {
    try {
      setLoading(true);
      const response = await getParkingLots(filters);
      setParkingLots(response.data);
    } catch (error) {
      console.error("Error fetching parking lots:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = () => {
    const filters = {};
    if (searchTerm) filters.search = searchTerm;
    if (priceFilter.min) filters.minPrice = priceFilter.min;
    if (priceFilter.max) filters.maxPrice = priceFilter.max;
    fetchParkingLots(filters);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-xl text-gray-600">Loading parking lots...</div>
      </div>
    );
  }

  return (
    <div className="p-8 max-w-6xl mx-auto">
      <h2 className="text-3xl font-bold text-gray-800 mb-6">Available Parking Lots</h2>
      
      {/* Search and Filter */}
      <div className="bg-white p-4 rounded-lg shadow-sm mb-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <input
            type="text"
            placeholder="Search by name or address..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="col-span-2 px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
          <input
            type="number"
            placeholder="Min Price"
            value={priceFilter.min}
            onChange={(e) => setPriceFilter({ ...priceFilter, min: e.target.value })}
            className="px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
          <button
            onClick={handleSearch}
            className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-md font-medium transition"
          >
            Search
          </button>
        </div>
      </div>

      {parkingLots.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-gray-500 text-lg">No parking lots available</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {parkingLots.map((lot) => (
            <ParkingCard 
              key={lot._id} 
              data={{
                id: lot._id,
                name: lot.name,
                slots: lot.availableSlots || 0,
                price: lot.basePricePerHour,
                address: lot.address,
                image: lot.image,
              }} 
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default ParkingList;
