
import mongoose from "mongoose";

import Attendance from "./attendance.model.js";
import Employee from "../employees/employee.model.js";

import ApiError from "../../utils/api-error.js";

// ======================================================
// CREATE ATTENDANCE
// ======================================================

export const createAttendance = async ({
  organizationId,
  userId,
  data,
}) => {
  if (!mongoose.Types.ObjectId.isValid(data.employeeId)) {
    throw new ApiError(
      400,
      "INVALID_EMPLOYEE_ID",
      "Invalid employee ID."
    );
  }

  const employee = await Employee.findOne({
    _id: data.employeeId,
    organizationId,
  });

  if (!employee) {
    throw new ApiError(
      404,
      "EMPLOYEE_NOT_FOUND",
      "Employee not found."
    );
  }

  const date = new Date(data.date);

  date.setUTCHours(0, 0, 0, 0);

  const existingAttendance = await Attendance.findOne({
    organizationId,
    employeeId: data.employeeId,
    date,
  });

  if (existingAttendance) {
    throw new ApiError(
      409,
      "ATTENDANCE_ALREADY_EXISTS",
      "Attendance already marked for this employee on this date."
    );
  }

  return Attendance.create({
    ...data,
    organizationId,
    employeeId: data.employeeId,
    date,
    checkIn: data.checkIn || null,
    checkOut: data.checkOut || null,
    createdBy: userId,
  });
};

// ======================================================
// LIST ATTENDANCE
// ======================================================

export const getAttendance = async ({
  organizationId,
  page = 1,
  limit = 20,
  employeeId,
  status,
  date,
  startDate,
  endDate,
}) => {
  const filter = {
    organizationId,
  };

  if (employeeId) {
    filter.employeeId = employeeId;
  }

  if (status) {
    filter.status = status;
  }

  if (startDate && endDate) {
    filter.date = {
      $gte: new Date(startDate),
      $lt: new Date(endDate),
    };
  } else if (date) {
    const start = new Date(date);
    start.setUTCHours(0, 0, 0, 0);

    const end = new Date(start);
    end.setUTCDate(end.getUTCDate() + 1);

    filter.date = {
      $gte: start,
      $lt: end,
    };
  }

  const skip = (page - 1) * limit;

  const [attendance, total] = await Promise.all([
    Attendance.find(filter)
      .populate("employeeId", "name employeeCode designation")
      .sort({ date: -1, createdAt: -1 })
      .skip(skip)
      .limit(limit),

    Attendance.countDocuments(filter),
  ]);

  return {
    attendance,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
};

// ======================================================
// UPDATE ATTENDANCE
// ======================================================

export const updateAttendance = async ({
  organizationId,
  userId,
  attendanceId,
  data,
}) => {
  if (!mongoose.Types.ObjectId.isValid(attendanceId)) {
    throw new ApiError(
      400,
      "INVALID_ATTENDANCE_ID",
      "Invalid attendance ID."
    );
  }

  const updateData = {
    ...data,
    updatedBy: userId,
  };

  if (data.date) {
    const date = new Date(data.date);
    date.setUTCHours(0, 0, 0, 0);
    updateData.date = date;
  }

  if (data.employeeId) {
    if (!mongoose.Types.ObjectId.isValid(data.employeeId)) {
      throw new ApiError(
        400,
        "INVALID_EMPLOYEE_ID",
        "Invalid employee ID."
      );
    }

    const employee = await Employee.findOne({
      _id: data.employeeId,
      organizationId,
    });

    if (!employee) {
      throw new ApiError(
        404,
        "EMPLOYEE_NOT_FOUND",
        "Employee not found."
      );
    }
  }

  const attendance = await Attendance.findOneAndUpdate(
    {
      _id: attendanceId,
      organizationId,
    },
    updateData,
    {
      returnDocument: "after",
      runValidators: true,
    }
  ).populate("employeeId", "name employeeCode designation");

  if (!attendance) {
    throw new ApiError(
      404,
      "ATTENDANCE_NOT_FOUND",
      "Attendance record not found."
    );
  }

  return attendance;
};

// ======================================================
// DELETE ATTENDANCE
// ======================================================

export const deleteAttendance = async ({
  organizationId,
  attendanceId,
}) => {
  if (!mongoose.Types.ObjectId.isValid(attendanceId)) {
    throw new ApiError(
      400,
      "INVALID_ATTENDANCE_ID",
      "Invalid attendance ID."
    );
  }

  const attendance = await Attendance.findOneAndDelete({
    _id: attendanceId,
    organizationId,
  });

  if (!attendance) {
    throw new ApiError(
      404,
      "ATTENDANCE_NOT_FOUND",
      "Attendance record not found."
    );
  }

  return attendance;
};
