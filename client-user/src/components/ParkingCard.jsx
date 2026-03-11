import React from "react";
import { Link } from "react-router-dom";

const ParkingCard = ({ data }) => {
  return (
    <div className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition">
      {data.image && (
        <img 
          src={data.image} 
          alt={data.name}
          className="w-full h-48 object-cover"
        />
      )}
      <div className="p-6">
        <h3 className="text-xl font-bold text-gray-800 mb-2">{data.name}</h3>
        {data.address && (
          <p className="text-sm text-gray-500 mb-3">{data.address}</p>
        )}
        <p className="text-gray-600 mb-4">
          Available Slots: <span className="font-semibold text-green-600">{data.slots}</span>
        </p>
        <p className="text-gray-600 mb-6">Price: ${data.price}/hr</p>
        <Link
          to={`/booking/${data.id}`}
          className="block text-center w-full py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition"
        >
          Book Spot
        </Link>
      </div>
    </div>
  );
};

export default ParkingCard;
