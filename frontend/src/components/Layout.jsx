import React, { useState } from 'react';
import Sidebar from './Sidebar';
import Navbar from './Navbar';

const Layout = ({ children }) => {
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen bg-bg-main flex">
      {/* Sidebar navigation */}
      <Sidebar
        isOpen={mobileSidebarOpen}
        onClose={() => setMobileSidebarOpen(false)}
      />

      {/* Main body wrapper */}
      <div className="flex-1 flex flex-col md:pl-[250px]">
        {/* Top bar header */}
        <Navbar onMenuClick={() => setMobileSidebarOpen(true)} />

        {/* Content container */}
        <main className="flex-1 pt-[70px] p-4 md:p-8 overflow-y-auto">
          <div className="max-w-[1400px] mx-auto w-full animate-fade-in">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
};

export default Layout;
