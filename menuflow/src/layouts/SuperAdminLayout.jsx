import { useState } from 'react';
import { NavLink, Outlet, Link, useNavigate } from 'react-router-dom';
import {
  Globe,
  Store,
  CreditCard,
  Sliders,
  LogOut,
  Menu,
  X,
  ArrowLeftRight,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import Badge from '../components/ui/Badge';

const SUPER_NAV = [
  { to: '/super-admin', label: 'Platform Overview', icon: Globe, end: true },
  { to: '/super-admin/restaurants', label: 'Restaurants', icon: Store },
  { to: '/super-admin/plans', label: 'Subscription Plans', icon: CreditCard },
  { to: '/super-admin/settings', label: 'Platform Settings', icon: Sliders },
];

export default function SuperAdminLayout() {
  const { profile, memberships, signOut } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();

  const handleSignOut = async () => {
    await signOut();
    navigate('/login');
  };

  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      <div className="px-4 h-14 flex items-center justify-between border-b border-gray-200/70">
        <Link to="/super-admin" className="flex items-center gap-2.5">
          <div className="h-7 w-7 rounded-lg bg-blue-600 text-white flex items-center justify-center font-bold text-xs">
            M
          </div>
          <span className="font-display font-bold text-sm tracking-tight text-gray-900">
            MenuFlow
          </span>
        </Link>
        <Badge color="indigo" className="text-[10px] uppercase tracking-wider">
          Super
        </Badge>
      </div>

      <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
        {SUPER_NAV.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-gray-900 text-white shadow-subtle'
                    : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
                }`
              }
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span>{item.label}</span>
            </NavLink>
          );
        })}

        {memberships.length > 0 && (
          <div className="pt-4 mt-4 border-t border-gray-200/70">
            <NavLink
              to="/admin"
              className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-100 transition-colors"
            >
              <ArrowLeftRight className="h-4 w-4 shrink-0" />
              <span>Restaurant Admin</span>
            </NavLink>
          </div>
        )}
      </nav>

      <div className="p-3 border-t border-gray-200/70">
        <div className="flex items-center justify-between px-2 py-1.5">
          <div className="min-w-0">
            <p className="text-xs font-semibold text-gray-900 truncate">
              {profile?.full_name || 'Super Admin'}
            </p>
            <p className="text-[11px] text-gray-500 truncate">{profile?.email}</p>
          </div>
          <button
            onClick={handleSignOut}
            className="p-1.5 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 transition-colors"
            title="Sign out"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F8F9FA] flex">
      <aside className="hidden lg:block w-60 bg-white border-r border-gray-200/80 shrink-0 sticky top-0 h-screen">
        <SidebarContent />
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-gray-950/30 backdrop-blur-[1px]"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative z-10 w-64 bg-white h-full border-r border-gray-200 shadow-elevated">
            <button
              onClick={() => setMobileOpen(false)}
              className="absolute top-3.5 right-3 p-1.5 rounded-lg text-gray-500 hover:bg-gray-100"
              aria-label="Close navigation"
            >
              <X className="h-4 w-4" />
            </button>
            <SidebarContent />
          </aside>
        </div>
      )}

      <div className="flex-1 min-w-0 flex flex-col">
        <header className="lg:hidden h-14 bg-white border-b border-gray-200/80 px-4 flex items-center justify-between sticky top-0 z-30">
          <button
            onClick={() => setMobileOpen(true)}
            className="p-1.5 rounded-lg text-gray-600 hover:bg-gray-100"
            aria-label="Open navigation"
          >
            <Menu className="h-5 w-5" />
          </button>
          <span className="font-display font-semibold text-sm text-gray-900">
            MenuFlow Super Admin
          </span>
          <div className="w-8" />
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
