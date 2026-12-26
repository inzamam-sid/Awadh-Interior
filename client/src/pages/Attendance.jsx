import { useEffect, useState } from "react";
import * as XLSX from "xlsx-js-style";
import { getAttendance, createAttendance, updateAttendance,deleteAttendance,getMonthlyAttendance,} from "../services/attendanceService";
import { getEmployees } from "../services/employeeService";

function Attendance() {

    const [attendance, setAttendance] = useState([]);
    const [employees, setEmployees] = useState([]);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [selectedDate, setSelectedDate] = useState(
    new Date().toISOString().split("T")[0]
    );

    const [monthlyReport, setMonthlyReport] = useState([]);
    const [reportLoading, setReportLoading] = useState(false);
    const [reportError, setReportError] = useState("");
    const [selectedMonth, setSelectedMonth] = useState(
     new Date().toISOString().slice(0, 7)
    );

    const [showForm, setShowForm] = useState(false);

    const [formData, setFormData] = useState({
    employeeId: "",
    status: "PRESENT",
    checkIn: "",
    checkOut: "",
    remarks: "",
    });

    const [isEditing, setIsEditing] = useState(false);
    const [selectedAttendanceId, setSelectedAttendanceId] = useState(null);

    const fetchAttendanceData = async () => {
    try {
        setLoading(true);
        setError("");

        const [attendanceResponse, employeeResponse] =
        await Promise.all([
            getAttendance({
            date: selectedDate,
            page: 1,
            limit: 100,
            }),
            getEmployees(),
        ]);

        setAttendance(attendanceResponse.data || []);
        setEmployees(employeeResponse || []);
    } catch (err) {
        console.error("Error fetching attendance:", err);

        setError(
        err.response?.data?.message ||
            "Failed to load attendance data."
        );
    } finally {
        setLoading(false);
    }
    };

    const fetchMonthlyReport = async () => {
        try {
            setReportLoading(true);
            setReportError("");

            const [year, month] = selectedMonth.split("-").map(Number);

            const startDate = new Date(
            Date.UTC(year, month - 1, 1)
            ).toISOString();

            const endDate = new Date(
            Date.UTC(year, month, 1)
            ).toISOString();

            const response = await getMonthlyAttendance(
            startDate,
            endDate
            );

            setMonthlyReport(response.data || []);
        } catch (err) {
            console.error("Error fetching monthly report:", err);

            setReportError(
            err.response?.data?.message ||
                "Failed to load monthly attendance report."
            );
        } finally {
            setReportLoading(false);
        }
    };

    const handleMarkAttendance = async () => {
        try {
            setError("");

            if (!formData.employeeId) {
            setError("Please select an employee.");
            return;
            }

            const attendanceData = {
            employeeId: formData.employeeId,
            date: `${selectedDate}T00:00:00.000Z`,
            status: formData.status,
            checkIn: formData.checkIn
                ? new Date(`${selectedDate}T${formData.checkIn}:00`).toISOString()
                : null,
            checkOut: formData.checkOut
                ? new Date(`${selectedDate}T${formData.checkOut}:00`).toISOString()
                : null,
            remarks: formData.remarks,
            };

            if (isEditing && selectedAttendanceId) {
            await updateAttendance(
                selectedAttendanceId,
                attendanceData
            );
            } else {
            await createAttendance(attendanceData);
            }

            setFormData({
            employeeId: "",
            status: "PRESENT",
            checkIn: "",
            checkOut: "",
            remarks: "",
            });

            setIsEditing(false);
            setSelectedAttendanceId(null);
            setShowForm(false);

            await fetchAttendanceData();
        } catch (err) {
            console.error("Error saving attendance:", err);

            setError(
            err.response?.data?.message ||
                "Failed to save attendance."
            );
        }
    };

    const handleEditAttendance = (record) => {
        setIsEditing(true);
        setSelectedAttendanceId(record._id);

        setFormData({
            employeeId: record.employeeId?._id || "",
            status: record.status,
            checkIn: record.checkIn
            ? new Date(record.checkIn).toLocaleTimeString("en-GB", {
                hour: "2-digit",
                minute: "2-digit",
                })
            : "",
            checkOut: record.checkOut
            ? new Date(record.checkOut).toLocaleTimeString("en-GB", {
                hour: "2-digit",
                minute: "2-digit",
                })
            : "",
            remarks: record.remarks || "",
        });

        setSelectedDate(new Date(record.date).toISOString().split("T")[0]);
        setShowForm(true);
    };

    const handleDeleteAttendance = async (attendanceId) => {
        const confirmed = window.confirm(
            "Are you sure you want to delete this attendance record?"
        );

        if (!confirmed) return;

        try {
            setError("");

            await deleteAttendance(attendanceId);

            await fetchAttendanceData();
        } catch (err) {
            console.error("Error deleting attendance:", err);

            setError(
            err.response?.data?.message ||
                "Failed to delete attendance record."
            );
        }
    };

    useEffect(() => {
        fetchAttendanceData();
    }, [selectedDate]);

    useEffect(() => {
        fetchMonthlyReport();
    }, [selectedMonth]);

    const monthlyEmployeeStats = employees.map((employee) => {
        const employeeRecords = monthlyReport.filter(
            (record) =>
            record.employeeId?._id === employee._id
        );

        return {
            employeeId: employee._id,
            name: employee.name,
            employeeCode: employee.employeeCode,

            present: employeeRecords.filter(
            (record) => record.status === "PRESENT"
            ).length,

            absent: employeeRecords.filter(
            (record) => record.status === "ABSENT"
            ).length,

            onLeave: employeeRecords.filter(
            (record) => record.status === "ON_LEAVE"
            ).length,

            halfDay: employeeRecords.filter(
            (record) => record.status === "HALF_DAY"
            ).length,
        };
    });

    const handleExportMonthlyReport = () => {
        if (monthlyEmployeeStats.length === 0) {
            alert("No employee data available to export.");
            return;
        }

        const exportData = monthlyEmployeeStats.map((employee) => ({
            "Employee Name": employee.name,
            "Employee Code": employee.employeeCode,
            "Present Days": employee.present,
            "Absent Days": employee.absent,
            "Leave Days": employee.onLeave,
            "Half Days": employee.halfDay,
        }));

        const worksheet = XLSX.utils.json_to_sheet(exportData);
        // Set automatic column widths
        worksheet["!cols"] = [
        { wch: 24 }, // Employee Name
        { wch: 18 }, // Employee Code
        { wch: 16 }, // Present Days
        { wch: 16 }, // Absent Days
        { wch: 16 }, // Leave Days
        { wch: 16 }, // Half Days
        ];

        // Style header row
        const headerRange = XLSX.utils.decode_range(worksheet["!ref"]);

        for (let column = headerRange.s.c; column <= headerRange.e.c; column++) {
        const cellAddress = XLSX.utils.encode_cell({
            r: 0,
            c: column,
        });

        if (worksheet[cellAddress]) {
            worksheet[cellAddress].s = {
            font: {
                bold: true,
                color: { rgb: "FFFFFF" },
                sz: 12,
            },
            fill: {
                fgColor: { rgb: "17365D" },
            },
            alignment: {
                horizontal: "center",
                vertical: "center",
            },
            };
        }
        }

        // Add borders and alignment to all cells
        const borderStyle = {
        top: { style: "thin", color: { rgb: "D1D5DB" } },
        bottom: { style: "thin", color: { rgb: "D1D5DB" } },
        left: { style: "thin", color: { rgb: "D1D5DB" } },
        right: { style: "thin", color: { rgb: "D1D5DB" } },
        };

        for (let row = headerRange.s.r; row <= headerRange.e.r; row++) {
        for (let column = headerRange.s.c; column <= headerRange.e.c; column++) {
            const cellAddress = XLSX.utils.encode_cell({
            r: row,
            c: column,
            });

            if (worksheet[cellAddress]) {
            worksheet[cellAddress].s = {
                ...worksheet[cellAddress].s,
                border: borderStyle,
                alignment: {
                vertical: "center",
                horizontal: column < 2 ? "left" : "center",
                },
            };
            }
        }
        }

        // Set row heights
        worksheet["!rows"] = [
        { hpt: 28 },
        ...Array(exportData.length).fill({ hpt: 22 }),
        ];

        const workbook = XLSX.utils.book_new();

        XLSX.utils.book_append_sheet(
            workbook,
            worksheet,
            "Attendance Report"
        );

        XLSX.writeFile(
            workbook,
            `Attendance_Report_${selectedMonth}.xlsx`
        );
    };

    const totalEmployees = employees.length;

    const presentToday = attendance.filter(
    (record) => record.status === "PRESENT"
    ).length;

    const absentToday = attendance.filter(
    (record) => record.status === "ABSENT"
    ).length;

    const onLeaveToday = attendance.filter(
    (record) => record.status === "ON_LEAVE"
    ).length;

    const halfDayToday = attendance.filter(
    (record) => record.status === "HALF_DAY"
    ).length;

    const calculateWorkingHours = (checkIn, checkOut) => {
        if (!checkIn || !checkOut) {
            return "—";
        }

        const startTime = new Date(checkIn);
        const endTime = new Date(checkOut);

        let difference = endTime - startTime;

        // Handle overnight shifts
        if (difference < 0) {
            difference += 24 * 60 * 60 * 1000;
        }

        const totalMinutes = Math.floor(difference / (1000 * 60));

        const hours = Math.floor(totalMinutes / 60);
        const minutes = totalMinutes % 60;

        return `${hours}h ${minutes}m`;
    };

  return (
    <div className="space-y-6">

      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
            <h1 className="text-2xl font-bold text-slate-800">
            Attendance
            </h1>

            <p className="text-sm text-slate-500 mt-1">
            Track employee attendance and daily work hours.
            </p>
        </div>

        <button
            onClick={() => setShowForm(!showForm)}
            className="px-4 py-2.5 bg-awadh-gold text-white rounded-lg text-sm font-semibold hover:opacity-90 transition"
        >
            + Mark Attendance
        </button>
        </div>

        {/* Mark Attendance Form */}
        {showForm && (
        <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm">
            <h2 className="text-lg font-semibold text-slate-800 mb-5">
            {isEditing ? "Edit Employee Attendance" : "Mark Employee Attendance"}
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

            {/* Employee */}
            <div>
                <label className="block text-sm font-medium text-slate-600 mb-2">
                Select Employee *
                </label>

                <select
                value={formData.employeeId}
                onChange={(e) =>
                    setFormData({ ...formData, employeeId: e.target.value })
                }
                className="w-full px-4 py-2.5 border border-slate-200 rounded-lg text-sm outline-none focus:ring-2 focus:ring-indigo-500"
                >
                <option value="">Choose Employee</option>

                {employees.map((employee) => (
                    <option key={employee._id} value={employee._id}>
                    {employee.name} ({employee.employeeCode})
                    </option>
                ))}
                </select>
            </div>

            {/* Date */}
            <div>
                <label className="block text-sm font-medium text-slate-600 mb-2">
                Attendance Date *
                </label>

                <input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="w-full px-4 py-2.5 border border-slate-200 rounded-lg text-sm outline-none focus:ring-2 focus:ring-indigo-500"
                />
            </div>

            {/* Status */}
            <div>
                <label className="block text-sm font-medium text-slate-600 mb-2">
                Attendance Status *
                </label>

                <select
                value={formData.status}
                onChange={(e) =>
                    setFormData({ ...formData, status: e.target.value })
                }
                className="w-full px-4 py-2.5 border border-slate-200 rounded-lg text-sm outline-none focus:ring-2 focus:ring-indigo-500"
                >
                <option value="PRESENT">Present</option>
                <option value="ABSENT">Absent</option>
                <option value="ON_LEAVE">On Leave</option>
                <option value="HALF_DAY">Half Day</option>
                </select>
            </div>

            {/* Check In */}
            <div>
                <label className="block text-sm font-medium text-slate-600 mb-2">
                Check In
                </label>

                <input
                type="time"
                value={formData.checkIn}
                onChange={(e) =>
                    setFormData({ ...formData, checkIn: e.target.value })
                }
                className="w-full px-4 py-2.5 border border-slate-200 rounded-lg text-sm outline-none focus:ring-2 focus:ring-indigo-500"
                />
            </div>

            {/* Check Out */}
            <div>
                <label className="block text-sm font-medium text-slate-600 mb-2">
                Check Out
                </label>

                <input
                type="time"
                value={formData.checkOut}
                onChange={(e) =>
                    setFormData({ ...formData, checkOut: e.target.value })
                }
                className="w-full px-4 py-2.5 border border-slate-200 rounded-lg text-sm outline-none focus:ring-2 focus:ring-indigo-500"
                />
            </div>

            {/* Remarks */}
            <div>
                <label className="block text-sm font-medium text-slate-600 mb-2">
                Remarks
                </label>

                <input
                type="text"
                value={formData.remarks}
                onChange={(e) =>
                    setFormData({ ...formData, remarks: e.target.value })
                }
                placeholder="Enter remarks"
                className="w-full px-4 py-2.5 border border-slate-200 rounded-lg text-sm outline-none focus:ring-2 focus:ring-indigo-500"
                />
            </div>

            </div>

            <div className="flex justify-end gap-3 mt-6">
                <button
                    onClick={() => setShowForm(false)}
                    className="px-5 py-2.5 border border-slate-200 rounded-lg text-sm text-slate-600 hover:bg-slate-50"
                >
                    Cancel
                </button>

                <button
                    onClick={handleMarkAttendance}
                    className="px-5 py-2.5 bg-awadh-gold text-white rounded-lg text-sm font-semibold hover:opacity-90 transition"
                >
                    {isEditing ? "Update Attendance" : "Save Attendance"}
                </button>
            </div>
        </div>
        )}

      {/* Attendance Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-5">

        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
          <p className="text-sm text-slate-500">Total Employees</p>
          <h2 className="text-2xl font-bold text-slate-800 mt-2">
            {totalEmployees}
          </h2>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
          <p className="text-sm text-slate-500">Present Today</p>
          <h2 className="text-2xl font-bold text-green-600 mt-2">
            {presentToday}
        </h2>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
          <p className="text-sm text-slate-500">Absent Today</p>
          <h2 className="text-2xl font-bold text-red-600 mt-2">
            {absentToday}
          </h2>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
          <p className="text-sm text-slate-500">On Leave</p>
          <h2 className="text-2xl font-bold text-orange-600 mt-2">
            {onLeaveToday}
          </h2>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
            <p className="text-sm text-slate-500">Half Day</p>

            <h2 className="text-2xl font-bold text-amber-600 mt-2">
                {halfDayToday}
            </h2>
        </div>

      </div>

      {/* Attendance Directory */}
      <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">

        <div className="p-6 border-b border-slate-200">
          <h2 className="text-lg font-semibold text-slate-800">
            Daily Attendance
          </h2>

          <div className="mt-4">
            <label className="block text-sm font-medium text-slate-600 mb-2">
                Select Attendance Date
            </label>

            <input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="px-4 py-2.5 border border-slate-200 rounded-lg text-sm outline-none focus:ring-2 focus:ring-indigo-500"
            />
        </div>

          <p className="text-sm text-slate-500 mt-1">
            View and manage employee attendance records.
          </p>
        </div>

        {loading ? (
            <div className="p-8 text-center text-slate-500">
                Loading attendance records...
            </div>
            ) : error ? (
            <div className="p-8 text-center text-red-500">
                {error}
            </div>
            ) : attendance.length === 0 ? (
            <div className="p-8 text-center text-slate-500">
                No attendance records found for this date.
            </div>
            ) : (
            <div className="overflow-x-auto">
                <table className="w-full text-left">
                <thead className="bg-slate-50 border-b border-slate-200">
                    <tr>
                    {[
                        "Employee",
                        "Employee Code",
                        "Status",
                        "Check In",
                        "Check Out",
                        "Working Hours",
                        "Remarks",
                        "Actions",
                    ].map((heading) => (
                        <th
                        key={heading}
                        className="px-5 py-4 text-sm font-semibold text-slate-600"
                        >
                        {heading}
                        </th>
                    ))}
                    </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                    {attendance.map((record) => (
                    <tr key={record._id} className="hover:bg-slate-50">
                        <td className="px-5 py-4 font-semibold text-slate-800">
                        {record.employeeId?.name || "Unknown"}
                        </td>

                        <td className="px-5 py-4 text-sm text-slate-600">
                        {record.employeeId?.employeeCode || "—"}
                        </td>

                        <td className="px-5 py-4">
                        <span
                            className={`px-3 py-1 rounded-full text-xs font-semibold
                                ${
                                record.status === "PRESENT"
                                    ? "bg-green-100 text-green-700"
                                    : record.status === "ABSENT"
                                    ? "bg-red-100 text-red-700"
                                    : record.status === "ON_LEAVE"
                                    ? "bg-orange-100 text-orange-700"
                                    : "bg-amber-100 text-amber-700"
                                }`}
                            >
                            {record.status.replace("_", " ")}
                        </span>
                        </td>

                        <td className="px-5 py-4 text-sm text-slate-600">
                        {record.checkIn
                            ? new Date(record.checkIn).toLocaleTimeString("en-IN", {
                                hour: "2-digit",
                                minute: "2-digit",
                            })
                            : "—"}
                        </td>

                        <td className="px-5 py-4 text-sm text-slate-600">
                        {record.checkOut
                            ? new Date(record.checkOut).toLocaleTimeString("en-IN", {
                                hour: "2-digit",
                                minute: "2-digit",
                            })
                            : "—"}
                        </td>
                        <td className="px-5 py-4 text-sm font-semibold text-slate-700">
                        {calculateWorkingHours(record.checkIn, record.checkOut)}
                        </td>

                        <td className="px-5 py-4 text-sm text-slate-600">
                        {record.remarks || "—"}
                        </td>
                        <td className="px-5 py-4">
                            <div className="flex items-center gap-3">
                                <button
                                onClick={() => handleEditAttendance(record)}
                                className="text-sm font-semibold text-indigo-600 hover:text-indigo-800"
                                >
                                Edit
                                </button>

                                <button
                                onClick={() => handleDeleteAttendance(record._id)}
                                className="text-sm font-semibold text-red-600 hover:text-red-800"
                                >
                                Delete
                                </button>
                            </div>
                        </td>
                    </tr>
                    ))}
                </tbody>
                </table>
            </div>
            )}

      </div>

      {/* Monthly Attendance Report */}
        <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">

        <div className="p-6 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
            <h2 className="text-lg font-semibold text-slate-800">
                Monthly Attendance Report
            </h2>

            <p className="text-sm text-slate-500 mt-1">
                Employee-wise attendance summary.
            </p>
            </div>

            <div className="flex items-center gap-3">
                <input
                    type="month"
                    value={selectedMonth}
                    onChange={(e) => setSelectedMonth(e.target.value)}
                    className="px-4 py-2.5 border border-slate-200 rounded-lg text-sm outline-none focus:ring-2 focus:ring-indigo-500"
                />

                <button
                    onClick={handleExportMonthlyReport}
                    className="px-4 py-2.5 bg-green-600 text-white rounded-lg text-sm font-semibold hover:bg-green-700 transition"
                >
                    Export Excel
                </button>
            </div>
        </div>

        {reportLoading ? (
            <div className="p-8 text-center text-slate-500">
            Loading monthly report...
            </div>
        ) : reportError ? (
            <div className="p-8 text-center text-red-500">
            {reportError}
            </div>
        ) : (
            <div className="overflow-x-auto">
            <table className="w-full text-left">
                <thead className="bg-slate-50 border-b border-slate-200">
                <tr>
                    {[
                    "Employee",
                    "Employee Code",
                    "Present",
                    "Absent",
                    "On Leave",
                    "Half Day",
                    ].map((heading) => (
                    <th
                        key={heading}
                        className="px-5 py-4 text-sm font-semibold text-slate-600"
                    >
                        {heading}
                    </th>
                    ))}
                </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                {monthlyEmployeeStats.map((employee) => (
                    <tr key={employee.employeeId} className="hover:bg-slate-50">
                    <td className="px-5 py-4 font-semibold text-slate-800">
                        {employee.name}
                    </td>

                    <td className="px-5 py-4 text-sm text-slate-600">
                        {employee.employeeCode}
                    </td>

                    <td className="px-5 py-4 text-sm font-semibold text-green-600">
                        {employee.present}
                    </td>

                    <td className="px-5 py-4 text-sm font-semibold text-red-600">
                        {employee.absent}
                    </td>

                    <td className="px-5 py-4 text-sm font-semibold text-orange-600">
                        {employee.onLeave}
                    </td>

                    <td className="px-5 py-4 text-sm font-semibold text-amber-600">
                        {employee.halfDay}
                    </td>
                    </tr>
                ))}

                {monthlyEmployeeStats.length === 0 && (
                    <tr>
                    <td
                        colSpan="6"
                        className="px-5 py-8 text-center text-slate-500"
                    >
                        No employees found.
                    </td>
                    </tr>
                )}
                </tbody>
            </table>
            </div>
        )}
        </div>

    </div>
  );
}

export default Attendance;
