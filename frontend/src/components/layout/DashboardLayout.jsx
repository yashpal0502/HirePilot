import { useState } from "react";
import { Outlet } from "react-router-dom";

import Sidebar from "../dashboard/sidebar";
import DashboardTopbar from "../dashboard/DashboardTopbar";

const DashboardLayout = () => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  return (
    <div className="flex min-h-screen bg-slate-50">
      {/* Sidebar */}
      <Sidebar isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />

      {/* Main workspace */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top navigation */}
        <DashboardTopbar onMenuClick={() => setIsSidebarOpen(true)} />

        {/* Page content */}
        <main className="flex-1 p-5 sm:p-7 lg:p-9">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;
