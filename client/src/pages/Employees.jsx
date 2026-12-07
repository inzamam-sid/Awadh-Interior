import { useEffect, useState } from "react";
import { getEmployees, createEmployee,updateEmployee, deleteEmployee,} from "../services/employeeService";
function Employees() {
    const [employees, setEmployees] = useState([]);
    const [selectedEmployee, setSelectedEmployee] = useState(null);
    const [isEditing, setIsEditing] = useState(false);
    const [employeeToDelete, setEmployeeToDelete] = useState(null);
    const [deleteLoading, setDeleteLoading] = useState(false);
    const [search, setSearch] = useState("");
    const [currentPage, setCurrentPage] = useState(1);
    const [employeesPerPage, setEmployeesPerPage] = useState(10);
    //const employeesPerPage = 10;
    const [showForm, setShowForm] = useState(false);
    const [formLoading, setFormLoading] = useState(false);
    const [formError, setFormError] = useState("");

    const [formData, setFormData] = useState({
    employeeCode: "",
    name: "",
    phone: "",
    email: "",
    designation: "",
    department: "",
    skills: [],
    joiningDate: "",
    salary: "",
    emergencyContact: {
        name: "",
        phone: "",
        relationship: "",
    },
    status: "ACTIVE",
    notes: "",
    });
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const fetchEmployees = async () => {
    try {
        setLoading(true);
        setError("");

        const data = await getEmployees();
        setEmployees(data || []);
    } catch (err) {
        console.error("Error fetching employees:", err);
        setError("Failed to load employees.");
    } finally {
        setLoading(false);
    }
    };

    const handleAddEmployee = async (e) => {
        e.preventDefault();

        try {
            setFormLoading(true);
            setFormError("");

            const payload = {
            ...formData,
            salary: formData.salary === "" ? null : Number(formData.salary),

            joiningDate: formData.joiningDate
                ? new Date(`${formData.joiningDate}T00:00:00.000Z`).toISOString()
                : undefined,

            emergencyContact:
                Object.values(formData.emergencyContact).some((value) => value.trim())
                ? formData.emergencyContact
                : undefined,
            };

            if (isEditing && selectedEmployee?._id) {
            await updateEmployee(selectedEmployee._id, payload);
            } else {
            await createEmployee(payload);
            }

            setFormData({
            employeeCode: "",
            name: "",
            phone: "",
            email: "",
            designation: "",
            department: "",
            skills: [],
            joiningDate: "",
            salary: "",
            emergencyContact: {
                name: "",
                phone: "",
                relationship: "",
            },
            status: "ACTIVE",
            notes: "",
            });

            setShowForm(false);

            await fetchEmployees();
        } catch (err) {
            console.error("Error creating employee:", err);

            setFormError(
            err.response?.data?.message || "Failed to add employee. Please try again."
            );
        } finally {
            setFormLoading(false);
        }
        };

    useEffect(() => {
    fetchEmployees();
    }, []);

    const handleDeleteEmployee = async () => {
        if (!employeeToDelete?._id) return;

        try {
            setDeleteLoading(true);

            await deleteEmployee(employeeToDelete._id);

            setEmployeeToDelete(null);

            if (selectedEmployee?._id === employeeToDelete._id) {
            setSelectedEmployee(null);
            }

            await fetchEmployees();
        } catch (err) {
            console.error("Error deleting employee:", err);

            setFormError(
            err.response?.data?.message ||
                "Failed to delete employee. Please try again."
            );
        } finally {
            setDeleteLoading(false);
        }
        };

    const filteredEmployees = employees.filter((employee) => {
        const searchTerm = search.toLowerCase();

        return (
            employee.name?.toLowerCase().includes(searchTerm) ||
            employee.employeeCode?.toLowerCase().includes(searchTerm) ||
            employee.designation?.toLowerCase().includes(searchTerm) ||
            employee.department?.toLowerCase().includes(searchTerm) ||
            employee.phone?.toLowerCase().includes(searchTerm) ||
            employee.email?.toLowerCase().includes(searchTerm)
        );
    });

    const totalPages = Math.ceil(
    filteredEmployees.length / employeesPerPage
    );

    const startIndex = (currentPage - 1) * employeesPerPage;

    const currentEmployees = filteredEmployees.slice(
    startIndex,
    startIndex + employeesPerPage
    );

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
            <h1 className="text-2xl font-bold text-slate-800">
            Employees
            </h1>

            <p className="text-sm text-slate-500 mt-1">
            Manage your employees and workforce.
            </p>
        </div>

        <button
            onClick={() => {
            setShowForm(true);
            setFormError("");
            }}
            className="px-5 py-2.5 bg-indigo-600 text-white rounded-lg text-sm font-medium hover:bg-indigo-700 transition-colors"
        >
            + Add Employee
        </button>
        </div>

        {/* Add Employee Form */}
        {showForm && (
        <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm">
            <div className="flex items-center justify-between mb-6">
            <div>
                <h2 className="text-lg font-semibold text-slate-800">
                Add New Employee
                </h2>
                <p className="text-sm text-slate-500 mt-1">
                Enter employee information below.
                </p>
            </div>

            <button
                type="button"
                onClick={() => {
                setShowForm(false);
                setFormError("");
                }}
                className="text-slate-400 hover:text-slate-700 text-xl"
            >
                ✕
            </button>
            </div>

            <form onSubmit={handleAddEmployee} className="space-y-6">
            {/* Basic Information */}
            <div>
                <h3 className="text-sm font-semibold text-slate-700 mb-3">
                Basic Information
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {[
                    ["employeeCode", "Employee Code", "EMP-004"],
                    ["name", "Full Name", "Employee full name"],
                    ["phone", "Phone", "Phone number"],
                    ["email", "Email", "employee@example.com"],
                    ["designation", "Designation", "Ceiling Installer"],
                    ["department", "Department", "Installation"],
                ].map(([name, label, placeholder]) => (
                    <div key={name}>
                    <label className="block text-sm font-medium text-slate-600 mb-1">
                        {label}
                    </label>

                    <input
                        name={name}
                        type={name === "email" ? "email" : "text"}
                        value={formData[name]}
                        onChange={(e) =>
                        setFormData((prev) => ({
                            ...prev,
                            [name]: e.target.value,
                        }))
                        }
                        required={
                        ["employeeCode", "name", "phone", "designation"].includes(name)
                        }
                        placeholder={placeholder}
                        className="w-full border border-slate-200 rounded-lg px-3 py-2.5 text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
                    />
                    </div>
                ))}
                </div>
            </div>

            {/* Employment Information */}
            <div>
                <h3 className="text-sm font-semibold text-slate-700 mb-3">
                Employment Information
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                    <label className="block text-sm font-medium text-slate-600 mb-1">
                    Joining Date
                    </label>
                    <input
                    type="date"
                    value={formData.joiningDate}
                    onChange={(e) =>
                        setFormData((prev) => ({
                        ...prev,
                        joiningDate: e.target.value,
                        }))
                    }
                    className="w-full border border-slate-200 rounded-lg px-3 py-2.5 text-sm"
                    />
                </div>

                <div>
                    <label className="block text-sm font-medium text-slate-600 mb-1">
                    Monthly Salary (₹)
                    </label>
                    <input
                    type="number"
                    min="0"
                    value={formData.salary}
                    onChange={(e) =>
                        setFormData((prev) => ({
                        ...prev,
                        salary: e.target.value,
                        }))
                    }
                    placeholder="25000"
                    className="w-full border border-slate-200 rounded-lg px-3 py-2.5 text-sm"
                    />
                </div>

                <div>
                    <label className="block text-sm font-medium text-slate-600 mb-1">
                    Employee Status
                    </label>
                    <select
                    value={formData.status}
                    onChange={(e) =>
                        setFormData((prev) => ({
                        ...prev,
                        status: e.target.value,
                        }))
                    }
                    className="w-full border border-slate-200 rounded-lg px-3 py-2.5 text-sm bg-white"
                    >
                    <option value="ACTIVE">Active</option>
                    <option value="INACTIVE">Inactive</option>
                    <option value="ON_LEAVE">On Leave</option>
                    </select>
                </div>

                <div>
                    <label className="block text-sm font-medium text-slate-600 mb-1">
                    Skills (comma separated)
                    </label>
                    <input
                    value={formData.skills.join(", ")}
                    onChange={(e) =>
                        setFormData((prev) => ({
                        ...prev,
                        skills: e.target.value
                            .split(",")
                            .map((skill) => skill.trim())
                            .filter(Boolean),
                        }))
                    }
                    placeholder="POP, Gypsum, False Ceiling"
                    className="w-full border border-slate-200 rounded-lg px-3 py-2.5 text-sm"
                    />
                </div>
                </div>
            </div>

            {/* Emergency Contact */}
            <div>
                <h3 className="text-sm font-semibold text-slate-700 mb-3">
                Emergency Contact
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {[
                    ["name", "Contact Name"],
                    ["phone", "Contact Phone"],
                    ["relationship", "Relationship"],
                ].map(([name, label]) => (
                    <div key={name}>
                    <label className="block text-sm font-medium text-slate-600 mb-1">
                        {label}
                    </label>

                    <input
                        value={formData.emergencyContact[name]}
                        onChange={(e) =>
                        setFormData((prev) => ({
                            ...prev,
                            emergencyContact: {
                            ...prev.emergencyContact,
                            [name]: e.target.value,
                            },
                        }))
                        }
                        className="w-full border border-slate-200 rounded-lg px-3 py-2.5 text-sm"
                    />
                    </div>
                ))}
                </div>
            </div>

            {/* Notes */}
            <div>
                <label className="block text-sm font-medium text-slate-600 mb-1">
                Notes
                </label>
                <textarea
                rows="3"
                value={formData.notes}
                onChange={(e) =>
                    setFormData((prev) => ({
                    ...prev,
                    notes: e.target.value,
                    }))
                }
                placeholder="Additional employee information..."
                className="w-full border border-slate-200 rounded-lg px-3 py-2.5 text-sm resize-y"
                />
            </div>

            {/* Error */}
            {formError && (
                <div className="bg-red-50 border border-red-200 text-red-700 rounded-lg p-3 text-sm">
                {formError}
                </div>
            )}

            {/* Buttons */}
            <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
                <button
                type="button"
                onClick={() => {
                    setShowForm(false);
                    setFormError("");
                }}
                className="px-4 py-2.5 border border-slate-200 rounded-lg text-sm font-medium text-slate-700"
                >
                Cancel
                </button>

                <button
                type="submit"
                disabled={formLoading}
                className="px-5 py-2.5 bg-indigo-600 text-white rounded-lg text-sm font-medium hover:bg-indigo-700"
                >
                Add Employee
                </button>
            </div>
            </form>
        </div>
        )}

        {/* Delete Confirmation Dialog */}
        {employeeToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
            <div className="bg-white rounded-xl shadow-xl w-full max-w-md p-6">
            <h2 className="text-lg font-semibold text-slate-800">
                Delete Employee?
            </h2>

            <p className="text-sm text-slate-600 mt-3">
                Are you sure you want to delete{" "}
                <span className="font-semibold">
                {employeeToDelete.name}
                </span>
                ? This action cannot be undone.
            </p>

            <div className="flex justify-end gap-3 mt-6">
                <button
                type="button"
                onClick={() => setEmployeeToDelete(null)}
                disabled={deleteLoading}
                className="px-4 py-2 border border-slate-300 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-50"
                >
                Cancel
                </button>

                <button
                type="button"
                onClick={handleDeleteEmployee}
                disabled={deleteLoading}
                className="px-4 py-2 bg-red-600 text-white rounded-lg text-sm font-medium hover:bg-red-700 disabled:opacity-50"
                >
                {deleteLoading ? "Deleting..." : "Yes, Delete"}
                </button>
            </div>
            </div>
        </div>
        )}

        {/* Employee Details */}
        {selectedEmployee && (
        <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm">
            <div className="flex items-center justify-between mb-6">
            <div>
                <h2 className="text-lg font-semibold text-slate-800">
                Employee Details
                </h2>
                <p className="text-sm text-slate-500 mt-1">
                Complete employee information
                </p>
            </div>

            <div className="flex items-center gap-3">
                <button
                    type="button"
                    onClick={() => {
                    setFormData({
                        employeeCode: selectedEmployee.employeeCode || "",
                        name: selectedEmployee.name || "",
                        phone: selectedEmployee.phone || "",
                        email: selectedEmployee.email || "",
                        designation: selectedEmployee.designation || "",
                        department: selectedEmployee.department || "",
                        skills: selectedEmployee.skills || [],
                        joiningDate: selectedEmployee.joiningDate
                        ? new Date(selectedEmployee.joiningDate)
                            .toISOString()
                            .split("T")[0]
                        : "",
                        salary: selectedEmployee.salary ?? "",
                        emergencyContact: {
                        name: selectedEmployee.emergencyContact?.name || "",
                        phone: selectedEmployee.emergencyContact?.phone || "",
                        relationship: selectedEmployee.emergencyContact?.relationship || "",
                        },
                        status: selectedEmployee.status || "ACTIVE",
                        notes: selectedEmployee.notes || "",
                    });

                    setIsEditing(true);
                    setFormError("");
                    setShowForm(true);
                    }}
                    className="px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm font-medium hover:bg-indigo-700"
                >
                    Edit Employee
                </button>

                {/* Delete Employee Button */}
                <button
                    type="button"
                    onClick={() => setEmployeeToDelete(selectedEmployee)}
                    className="px-4 py-2 bg-red-600 text-white rounded-lg text-sm font-medium hover:bg-red-700"
                >
                    Delete Employee
                </button>

                <button
                    type="button"
                    onClick={() => setSelectedEmployee(null)}
                    className="text-slate-500 hover:text-red-600 text-sm font-medium"
                >
                    Close
                </button>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <div>
                <p className="text-sm text-slate-500">Full Name</p>
                <p className="font-semibold text-slate-800">
                {selectedEmployee.name}
                </p>
            </div>

            <div>
                <p className="text-sm text-slate-500">Employee Code</p>
                <p className="font-semibold text-slate-800">
                {selectedEmployee.employeeCode}
                </p>
            </div>

            <div>
                <p className="text-sm text-slate-500">Designation</p>
                <p className="font-semibold text-slate-800">
                {selectedEmployee.designation}
                </p>
            </div>

            <div>
                <p className="text-sm text-slate-500">Department</p>
                <p className="font-semibold text-slate-800">
                {selectedEmployee.department || "—"}
                </p>
            </div>

            <div>
                <p className="text-sm text-slate-500">Phone</p>
                <p className="font-semibold text-slate-800">
                {selectedEmployee.phone}
                </p>
            </div>

            <div>
                <p className="text-sm text-slate-500">Email</p>
                <p className="font-semibold text-slate-800">
                {selectedEmployee.email || "—"}
                </p>
            </div>

            <div>
                <p className="text-sm text-slate-500">Monthly Salary</p>
                <p className="font-semibold text-slate-800">
                {selectedEmployee.salary != null
                    ? `₹${selectedEmployee.salary}`
                    : "—"}
                </p>
            </div>

            <div>
                <p className="text-sm text-slate-500">Status</p>
                <p className="font-semibold text-slate-800">
                {selectedEmployee.status}
                </p>
            </div>

            <div>
                <p className="text-sm text-slate-500">Joining Date</p>
                <p className="font-semibold text-slate-800">
                {selectedEmployee.joiningDate
                    ? new Date(selectedEmployee.joiningDate).toLocaleDateString("en-IN")
                    : "—"}
                </p>
            </div>

            <div className="md:col-span-2 lg:col-span-3">
                <p className="text-sm text-slate-500">Skills</p>
                <p className="font-semibold text-slate-800">
                {selectedEmployee.skills?.join(", ") || "—"}
                </p>
            </div>

            <div className="md:col-span-2 lg:col-span-3">
                <p className="text-sm text-slate-500">Notes</p>
                <p className="font-semibold text-slate-800">
                {selectedEmployee.notes || "—"}
                </p>
            </div>
            </div>
        </div>
        )}

      {/* Employee Directory */}
        <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
        <div className="p-6 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
            <h2 className="text-lg font-semibold text-slate-800">
            Employee Directory
            </h2>

            <p className="text-sm text-slate-500 mt-1">
            {filteredEmployees.length} employee(s) found
            </p>
        </div>

        <input
            type="text"
            placeholder="Search name, code, phone..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full sm:w-72 px-4 py-2.5 border border-slate-200 rounded-lg text-sm outline-none focus:ring-2 focus:ring-indigo-500"
        />
        </div>

        {loading ? (
            <div className="p-8 text-center text-slate-500">
            Loading employees...
            </div>
        ) : error ? (
            <div className="p-8 text-center text-red-500">
            {error}
            </div>
        ) : employees.length === 0 ? (
            <div className="p-8 text-center text-slate-500">
            No employees found.
            </div>
        ) : (
            <div>
            <div className="overflow-x-auto">
            <table className="w-full text-left">
                <thead className="bg-slate-50 border-b border-slate-200">
                <tr>
                    <th className="px-5 py-4 text-sm font-semibold text-slate-600">
                    Employee
                    </th>
                    <th className="px-5 py-4 text-sm font-semibold text-slate-600">
                    Employee Code
                    </th>
                    <th className="px-5 py-4 text-sm font-semibold text-slate-600">
                    Designation
                    </th>
                    <th className="px-5 py-4 text-sm font-semibold text-slate-600">
                    Department
                    </th>
                    <th className="px-5 py-4 text-sm font-semibold text-slate-600">
                    Phone
                    </th>
                    <th className="px-5 py-4 text-sm font-semibold text-slate-600">
                    Status
                    </th>
                </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                {currentEmployees.map((employee) => (
                    <tr key={employee._id} className="hover:bg-slate-50">
                    <td className="px-5 py-4">
                        <div className="font-semibold text-slate-800">
                        <button
                            type="button"
                            onClick={() => setSelectedEmployee(employee)}
                            className="font-semibold text-slate-800 hover:text-indigo-600 transition-colors text-left"
                            >
                            {employee.name}
                        </button>
                        </div>
                        <div className="text-sm text-slate-500">
                        {employee.email || "No email"}
                        </div>
                    </td>

                    <td className="px-5 py-4 text-sm text-slate-600">
                        {employee.employeeCode}
                    </td>

                    <td className="px-5 py-4 text-sm text-slate-600">
                        {employee.designation}
                    </td>

                    <td className="px-5 py-4 text-sm text-slate-600">
                        {employee.department}
                    </td>

                    <td className="px-5 py-4 text-sm text-slate-600">
                        {employee.phone}
                    </td>

                    <td className="px-5 py-4">
                        <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                        employee.status === "ACTIVE"
                            ? "bg-green-100 text-green-700"
                            : employee.status === "ON_LEAVE"
                            ? "bg-orange-100 text-orange-700"
                            : "bg-slate-100 text-slate-700"
                        }`}>
                        {employee.status.replace("_", " ")}
                        </span>
                    </td>
                    </tr>
                ))}
                </tbody>
            </table>
            </div>

            {/* Pagination Controls */}
            <div className="flex items-center justify-between px-4 py-4 border-t border-slate-200">
            <p className="text-sm text-slate-500">
                Showing {filteredEmployees.length === 0 ? 0 : startIndex + 1}
                {" "}to{" "}
                {Math.min(startIndex + employeesPerPage, filteredEmployees.length)}
                {" "}of {filteredEmployees.length} employees
            </p>

            <div className="flex items-center gap-2">
                <label className="text-sm text-slate-500">
                    Rows:
                </label>

                <select
                    value={employeesPerPage}
                    onChange={(e) => {
                    setEmployeesPerPage(Number(e.target.value));
                    setCurrentPage(1);
                    }}
                    className="px-2 py-2 border border-slate-300 rounded-lg text-sm outline-none focus:ring-2 focus:ring-indigo-500"
                >
                    <option value={10}>10</option>
                    <option value={25}>25</option>
                    <option value={50}>50</option>
                </select>
            </div>

            <div className="flex items-center gap-2">
                <button
                type="button"
                onClick={() => setCurrentPage((prev) => prev - 1)}
                disabled={currentPage === 1}
                className="px-3 py-2 border border-slate-300 rounded-lg text-sm disabled:opacity-40 disabled:cursor-not-allowed hover:bg-slate-50"
                >
                Previous
                </button>

                <span className="text-sm text-slate-600 px-2">
                Page {currentPage} of {Math.max(totalPages, 1)}
                </span>

                <button
                type="button"
                onClick={() => setCurrentPage((prev) => prev + 1)}
                disabled={currentPage >= totalPages}
                className="px-3 py-2 border border-slate-300 rounded-lg text-sm disabled:opacity-40 disabled:cursor-not-allowed hover:bg-slate-50"
                >
                Next
                </button>
            </div>
            </div>
            </div>
        )}
        </div>
    </div>
  );
}

export default Employees;