
import express from "express";

import {
  createAttendanceController,
  getAttendanceController,
  updateAttendanceController,
  deleteAttendanceController,
} from "./attendance.controller.js";

import authMiddleware from "../../middleware/auth.middleware.js";
import requirePermission from "../../middleware/permission.middleware.js";
import { PERMISSIONS } from "../../config/permissions.js";

const router = express.Router();

router.use(authMiddleware);

router.get(
  "/",
  requirePermission(PERMISSIONS.ATTENDANCE_VIEW),
  getAttendanceController
);

router.post(
  "/",
  requirePermission(PERMISSIONS.ATTENDANCE_CREATE),
  createAttendanceController
);

router.patch(
  "/:id",
  requirePermission(PERMISSIONS.ATTENDANCE_UPDATE),
  updateAttendanceController
);

router.delete(
  "/:id",
  requirePermission(PERMISSIONS.ATTENDANCE_DELETE),
  deleteAttendanceController
);

export default router;
