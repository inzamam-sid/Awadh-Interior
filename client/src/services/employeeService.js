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

export const createEmployee = async (employeeData) => {
  const token = localStorage.getItem("token");

  const response = await axios.post(
    API_URL,
    employeeData,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  return response.data.data;
};

export const updateEmployee = async (employeeId, employeeData) => {
  const token = localStorage.getItem("token");

  const response = await axios.patch(
    `${API_URL}/${employeeId}`,
    employeeData,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  return response.data.data;
};

export const deleteEmployee = async (employeeId) => {
  const token = localStorage.getItem("token");

  const response = await axios.delete(
    `${API_URL}/${employeeId}`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  return response.data;
};