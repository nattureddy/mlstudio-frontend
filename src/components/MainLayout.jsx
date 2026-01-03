import React from 'react';
import Sidebar from './Sidebar';
import { Outlet } from 'react-router-dom';

export default function MainLayout() {
  return (
    <div className="flex min-h-screen h-screen overflow-hidden">
      <div className="sticky top-0 h-full">
        <Sidebar />
      </div>
      <main className="flex-grow h-full overflow-y-auto p-6 bg-gradient-to-b from-black to-gray-900 text-white">
        <Outlet />
      </main>
    </div>
  );
}
