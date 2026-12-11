import { Outlet } from 'react-router-dom';

export default function CustomerLayout() {
  return (
    <div className="min-h-screen bg-[#F8F9FA] text-gray-900 flex flex-col">
      <main className="flex-1 w-full">
        <Outlet />
      </main>
      <footer className="py-6 text-center text-xs text-gray-400 border-t border-gray-200/60 bg-white">
        Powered by <span className="font-semibold text-gray-600">MenuFlow</span> • Digital Dining
      </footer>
    </div>
  );
}
