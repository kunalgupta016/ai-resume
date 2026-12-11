import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';

export default function Layout() {
  return (
    <div className="min-h-screen bg-[#FAF9F6] dark:bg-surface-950 text-[#1C1917] dark:text-surface-100">
      <Sidebar />
      <main className="lg:ml-68 lg:pl-64 min-h-screen">
        <div className="max-w-5xl mx-auto px-4 sm:px-8 lg:px-12 py-8 pt-20 lg:pt-10">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
