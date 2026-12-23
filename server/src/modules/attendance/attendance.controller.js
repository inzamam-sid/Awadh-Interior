
import {
  createAttendance,
  getAttendance,
  updateAttendance,
  deleteAttendance,
} from "./attendance.service.js";

import {
  createAttendanceSchema,
  updateAttendanceSchema,
} from "./attendance.validation.js";

// ======================================================
// CREATE
// ======================================================

export const createAttendanceController =
  async (req, res, next) => {
    try {
      const data = createAttendanceSchema.parse(req.body);

      const attendance = await createAttendance({
        organizationId: req.user.organizationId,
        userId: req.user.userId,
        data,
      });

      res.status(201).json({
        success: true,
        data: attendance,
      });
    } catch (error) {
      next(error);
    }
  };

// ======================================================
// LIST
// ======================================================

export const getAttendanceController =
  async (req, res, next) => {
    try {
      const page = Math.max(
        Number(req.query.page) || 1,
        1
      );

      const limit = Math.min(
        Math.max(Number(req.query.limit) || 20, 1),
        100
      );

      const result = await getAttendance({
        organizationId: req.user.organizationId,
        page,
        limit,
        employeeId: req.query.employeeId,
        status: req.query.status,
        date: req.query.date,
        startDate: req.query.startDate,
        endDate: req.query.endDate,
      });

      res.status(200).json({
        success: true,
        data: result.attendance,
        pagination: result.pagination,
      });
    } catch (error) {
      next(error);
    }
  };

// ======================================================
// UPDATE
// ======================================================

export const updateAttendanceController =
  async (req, res, next) => {
    try {
      const data = updateAttendanceSchema.parse(req.body);

      const attendance = await updateAttendance({
        organizationId: req.user.organizationId,
        userId: req.user.userId,
        attendanceId: req.params.id,
        data,
      });

      res.status(200).json({
        success: true,
        data: attendance,
      });
    } catch (error) {
      next(error);
    }
  };

// ======================================================
// DELETE
// ======================================================

export const deleteAttendanceController =
  async (req, res, next) => {
    try {
      await deleteAttendance({
        organizationId: req.user.organizationId,
        attendanceId: req.params.id,
      });

      res.status(204).send();
    } catch (error) {
      next(error);
    }
  };
