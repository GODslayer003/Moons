import axios from "axios";

const API = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:5000/api",
  timeout: 10000,
});

const getAuthHeaders = () => {
  const token = localStorage.getItem("token");

  return {
    Authorization: token ? `Bearer ${token}` : "",
  };
};

export const signupUser = (data) => API.post("/signup", data);
export const loginUser = (data) => API.post("/login", data);
export const getProfile = () => API.get("/profile", { headers: getAuthHeaders() });
export const updateProfile = (data) => API.patch("/profile", data, { headers: getAuthHeaders() });
export const changePassword = (data) => API.patch("/profile/password", data, { headers: getAuthHeaders() });
export const recordActivity = (data) => API.post("/profile/activity", data, { headers: getAuthHeaders() });
export const deleteProfile = (data) => API.delete("/profile", { data, headers: getAuthHeaders() });

export default API;
