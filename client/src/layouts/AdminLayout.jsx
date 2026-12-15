
import { useState } from "react";
import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";
import Quotations from "../pages/Quotations";
import Dashboard from "../pages/Dashboard";
import Invoices from "../pages/Invoices";
import Customers from "../pages/Customers";
import Employees from "../pages/Employees";
import Attendance from "../pages/Attendance";

function AdminLayout({ user, onLogout }) {
  const [activePage, setActivePage] = useState("Dashboard");
  const [open, setOpen] = useState(false);

  const renderPage = () => {
    switch (activePage) {
      case "Dashboard":
        return <Dashboard setActivePage={setActivePage} />;

      case "Customers":
        return <Customers />;

      case "Quotations":
        return <Quotations />;

      case "Invoices":
        return <Invoices />;

      case "Employees":
        return <Employees />;
      
      case "Attendance":
        return <Attendance />;

      default:
        return <Dashboard setActivePage={setActivePage} />;
    }
  };

  return (
    <div className="flex min-h-screen bg-slate-50">
      <Sidebar
        activePage={activePage}
        setActivePage={setActivePage}
        open={open}
        setOpen={setOpen}
      />

      <div className="min-w-0 flex-1">
        <Navbar
          activePage={activePage}
          setOpen={setOpen}
          user={user}
          onLogout={onLogout}
        />

        <main className="p-4 sm:p-6 lg:p-8">
          {renderPage()}
        </main>
      </div>
    </div>
  );
}

export default AdminLayout;
