import { NavLink, useNavigate } from 'react-router-dom';
import { LayoutDashboard, Users, LogOut } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';

const navigation = [
  {
    label: 'Overview',
    path: '/dashboard',
    icon: LayoutDashboard,
  },
  {
    label: 'Crowd Entries',
    path: '/dashboard/entries',
    icon: Users,
  },
];

export default function Sidebar() {
  const { logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  return (
    <aside
      className="
        flex min-h-screen min-h-[100dvh] w-full shrink-0 flex-col
        bg-[#123b43] text-white

        md:sticky md:top-0
        md:h-screen md:h-[100dvh]
        md:min-h-0 md:w-64
      "
    >
      {/* Brand */}
      <div className="flex h-20 shrink-0 items-center border-b border-white/10 px-6">
        <div>
          <h1 className="text-xl font-bold tracking-wider">KLOUDSPOT</h1>
          <p className="mt-1 text-[10px] uppercase tracking-[0.2em] text-teal-200">Crowd Intelligence</p>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex gap-2 overflow-x-auto p-3 md:flex-1 md:flex-col md:overflow-y-auto md:p-4">
        {navigation.map(({ label, path, icon: Icon }) => (
          <NavLink
            key={path}
            to={path}
            end={path === '/dashboard'}
            className={({ isActive }) =>
              `flex shrink-0 items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium transition-colors ${
                isActive ? 'bg-teal-700 text-white' : 'text-slate-300 hover:bg-white/10 hover:text-white'
              }`
            }
          >
            <Icon size={19} />
            {label}
          </NavLink>
        ))}
      </nav>

      {/* Desktop logout */}
      <div className="hidden shrink-0 border-t border-white/10 p-4 md:block">
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center gap-3 rounded-lg px-4 py-3 text-sm text-slate-300 transition hover:bg-white/10 hover:text-white"
        >
          <LogOut size={19} />
          Logout
        </button>
      </div>

      {/* Mobile logout */}
      <button
        type="button"
        onClick={handleLogout}
        className="flex shrink-0 items-center gap-2 border-t border-white/10 px-5 py-3 text-sm text-slate-300 hover:bg-white/10 md:hidden"
      >
        <LogOut size={18} />
        Logout
      </button>
    </aside>
  );
}
