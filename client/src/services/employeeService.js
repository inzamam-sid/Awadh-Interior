import axios from "axios";

const API_URL = "http://localhost:5000/api/v1/employees";

export const getEmployees = async () => {
  const token = localStorage.getItem("token");

  const response = await axios.get(API_URL, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  return response.data.data;
};