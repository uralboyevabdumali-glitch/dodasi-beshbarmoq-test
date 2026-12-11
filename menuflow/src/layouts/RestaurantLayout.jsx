import { useState } from 'react';
import { NavLink, Outlet, Link, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  UtensilsCrossed,
  FolderKanban,
  ShoppingBag,
  QrCode,
  BarChart3,
  Settings,
  UserCircle,
  LogOut,
  Menu,
  X,
  ExternalLink,
  ShieldCheck,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import Badge from '../components/ui/Badge';

const NAV_ITEMS = [
  { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/admin/orders', label: 'Orders', icon: ShoppingBag },
  { to: '/admin/menu', label: 'Menu Items', icon: UtensilsCrossed },
  { to: '/admin/categories', label: 'Categories', icon: FolderKanban },
  { to: '/admin/tables', label: 'Tables & QR', icon: QrCode },
  { to: '/admin/analytics', label: 'Analytics', icon: BarChart3 },
  { to: '/admin/settings', label: 'Restaurant', icon: Settings },
  { to: '/admin/profile', label: 'Profile', icon: UserCircle },
];

export default function RestaurantLayout() {
  const {
    profile,
    memberships,
    activeRestaurant,
    activePlan,
    isSuperAdmin,
    selectRestaurant,
    signOut,
  } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();

  const handleSignOut = async () => {
    await signOut();
    navigate('/login');
  };

  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      <div className="px-4 h-14 flex items-center justify-between border-b border-gray-200/70">
        <Link to="/admin" className="flex items-center gap-2.5">
          <div className="h-7 w-7 rounded-lg bg-[#111827] text-white flex items-center justify-center font-bold text-xs">
            M
          </div>
          <span className="font-display font-bold text-sm tracking-tight text-gray-900">
            MenuFlow
          </span>
        </Link>
        {activePlan && (
          <Badge color="blue" className="text-[10px] uppercase tracking-wider">
            {activePlan.name}
          </Badge>
        )}
      </div>

      {memberships.length > 1 && (
        <div className="px-3 pt-3">
          <label className="block text-[11px] font-medium text-gray-400 uppercase tracking-wider mb-1 px-1">
            Workspace
          </label>
          <select
            value={activeRestaurant?.id || ''}
            onChange={(e) => selectRestaurant(e.target.value)}
            className="w-full rounded-lg border border-gray-200 bg-white px-2.5 py-1.5 text-xs font-medium text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
          >
            {memberships.map((m) => (
              <option key={m.restaurant_id} value={m.restaurant_id}>
                {m.restaurants.name}
              </option>
            ))}
          </select>
        </div>
      )}

      <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
        {NAV_ITEMS.map((item) => {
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

        {isSuperAdmin && (
          <div className="pt-4 mt-4 border-t border-gray-200/70">
            <NavLink
              to="/super-admin"
              className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium text-blue-600 hover:bg-blue-50 transition-colors"
            >
              <ShieldCheck className="h-4 w-4 shrink-0" />
              <span>Super Admin</span>
            </NavLink>
          </div>
        )}
      </nav>

      <div className="p-3 border-t border-gray-200/70 space-y-2">
        {activeRestaurant && (
          <a
            href={`/menu/${activeRestaurant.slug}`}
            target="_blank"
            rel="noreferrer"
            className="flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium text-gray-600 bg-gray-50 hover:bg-gray-100 border border-gray-200/70 transition-colors"
          >
            <span className="truncate">View Live Menu</span>
            <ExternalLink className="h-3.5 w-3.5 shrink-0" />
          </a>
        )}
        <div className="flex items-center justify-between px-2 py-1.5">
          <div className="min-w-0">
            <p className="text-xs font-semibold text-gray-900 truncate">
              {profile?.full_name || 'Restaurant Admin'}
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
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-60 bg-white border-r border-gray-200/80 shrink-0 sticky top-0 h-screen">
        <SidebarContent />
      </aside>

      {/* Mobile Drawer */}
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

      {/* Main Content */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="lg:hidden h-14 bg-white border-b border-gray-200/80 px-4 flex items-center justify-between sticky top-0 z-30">
          <button
            onClick={() => setMobileOpen(true)}
            className="p-1.5 rounded-lg text-gray-600 hover:bg-gray-100"
            aria-label="Open navigation"
          >
            <Menu className="h-5 w-5" />
          </button>
          <span className="font-display font-semibold text-sm text-gray-900 truncate">
            {activeRestaurant?.name || 'MenuFlow Admin'}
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
