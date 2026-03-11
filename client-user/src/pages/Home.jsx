import React from "react";
import { Link } from "react-router-dom";

const Home = () => {
  const token = localStorage.getItem("token");

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 px-4">
      <div className="text-center max-w-3xl">
        <h1 className="text-5xl md:text-6xl font-bold text-gray-800 mb-6">
          Welcome to Smart Parking
        </h1>
        <p className="text-xl text-gray-600 mb-8 max-w-lg mx-auto">
          Find, book, and easily manage your parking spot seamlessly with real-time availability and QR code access.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link
            to="/parking"
            className="px-8 py-4 bg-blue-600 text-white rounded-lg shadow-lg hover:bg-blue-700 transition text-lg font-semibold"
          >
            Find Parking Now
          </Link>
          {!token && (
            <Link
              to="/auth"
              className="px-8 py-4 bg-white text-blue-600 border-2 border-blue-600 rounded-lg shadow-lg hover:bg-blue-50 transition text-lg font-semibold"
            >
              Get Started
            </Link>
          )}
        </div>

        <div className="mt-16 grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="bg-white p-6 rounded-lg shadow-md">
            <div className="text-4xl mb-4">🔍</div>
            <h3 className="text-xl font-semibold mb-2">Easy Search</h3>
            <p className="text-gray-600">Find parking lots near you with filters</p>
          </div>
          <div className="bg-white p-6 rounded-lg shadow-md">
            <div className="text-4xl mb-4">📱</div>
            <h3 className="text-xl font-semibold mb-2">QR Code Pass</h3>
            <p className="text-gray-600">Get instant QR codes for entry/exit</p>
          </div>
          <div className="bg-white p-6 rounded-lg shadow-md">
            <div className="text-4xl mb-4">💳</div>
            <h3 className="text-xl font-semibold mb-2">Secure Payment</h3>
            <p className="text-gray-600">Fast and secure payment processing</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Home;
