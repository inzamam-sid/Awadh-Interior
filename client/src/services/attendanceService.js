import axios from "axios";

const API_URL = "http://localhost:5000/api/v1/attendance";

const getAuthHeaders = () => {
  const token = localStorage.getItem("token");

  return {
    Authorization: `Bearer ${token}`,
  };
};

// Get attendance records
export const getAttendance = async (params = {}) => {
  const response = await axios.get(API_URL, {
    headers: getAuthHeaders(),
    params,
  });

  return response.data;
};

// Mark attendance
export const createAttendance = async (attendanceData) => {
  const response = await axios.post(
    API_URL,
    attendanceData,
    {
      headers: getAuthHeaders(),
    }
  );

  return response.data.data;
};

// Update attendance
export const updateAttendance = async (
  attendanceId,
  attendanceData
) => {
  const response = await axios.patch(
    `${API_URL}/${attendanceId}`,
    attendanceData,
    {
      headers: getAuthHeaders(),
    }
  );

  return response.data.data;
};

// Delete attendance
export const deleteAttendance = async (attendanceId) => {
  const response = await axios.delete(
    `${API_URL}/${attendanceId}`,
    {
      headers: getAuthHeaders(),
    }
  );

  return response.data;
};

export const getMonthlyAttendance = async (startDate, endDate) => {
  const response = await axios.get(API_URL, {
    headers: getAuthHeaders(),
    params: {
      startDate,
      endDate,
      page: 1,
      limit: 100,
    },
  });

  return response.data;
};