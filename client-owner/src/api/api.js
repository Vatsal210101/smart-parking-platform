import axios from "axios";

const API_URL = "http://localhost:5000/api";

// Create axios instance
const api = axios.create({
  baseURL: API_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// Add token to requests
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("ownerToken");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Auth APIs
export const register = (userData) => api.post("/auth/register", userData);
export const login = (credentials) => api.post("/auth/login", credentials);
export const getUserProfile = () => api.get("/auth/profile");

// Parking APIs
export const getMyParkingLots = () => api.get("/parking/my-lots");
export const addParkingLot = (data) => api.post("/parking/add-parking", data);
export const updateParkingLot = (id, data) => api.put(`/parking/${id}`, data);
export const deleteParkingLot = (id) => api.delete(`/parking/${id}`);
export const getParkingSlots = (lotId) => api.get(`/parking/${lotId}/slots`);
export const updateSlotStatus = (slotId, status) =>
  api.put(`/parking/slots/${slotId}`, { status });

// Booking APIs
export const getLotBookings = (lotId) => api.get(`/booking/lot/${lotId}`);
export const getOwnerStats = () => api.get("/booking/owner/stats");

export default api;
