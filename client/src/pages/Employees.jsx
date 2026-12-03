import { useEffect, useState } from "react";
import { getEmployees } from "../services/employeeService";
function Employees() {
    const [employees, setEmployees] = useState([]);
    const [search, setSearch] = useState("");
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

    useEffect(() => {
    fetchEmployees();
    }, []);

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
      </div>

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
                {filteredEmployees.map((employee) => (
                    <tr key={employee._id} className="hover:bg-slate-50">
                    <td className="px-5 py-4">
                        <div className="font-semibold text-slate-800">
                        {employee.name}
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
        )}
        </div>
    </div>
  );
}

export default Employees;