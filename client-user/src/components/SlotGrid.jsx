import React from "react";

const SlotGrid = ({ slots, onSelect, selected }) => {
  if (!slots || slots.length === 0) {
    return (
      <div className="text-center text-gray-500 py-8">
        No parking slots available at this location.
      </div>
    );
  }

  return (
    <div className="grid grid-cols-5 gap-4">
      {slots.map((slot) => (
        <button
          key={slot._id}
          disabled={slot.status !== "available"}
          onClick={() => onSelect(slot._id)}
          className={`p-3 rounded-md text-center font-semibold transition ${
            slot.status !== "available"
              ? "bg-red-100 text-red-500 cursor-not-allowed"
              : selected === slot._id
              ? "bg-blue-600 text-white shadow-md border-blue-600"
              : "bg-green-100 text-green-700 hover:bg-green-200 border-green-200 border"
          }`}
        >
          {slot.slotNumber}
        </button>
      ))}
    </div>
  );
};

export default SlotGrid;
