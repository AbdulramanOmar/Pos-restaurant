import { NavLink, useLocation } from "react-router-dom";
import {
  LayoutDashboard,
  Monitor,
  ClipboardList,
  Package,
  FolderTree,
  BarChart3,
  LogOut,
  ChefHat,
  Printer,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";

const navItems = [
  { path: "/dashboard", label: "لوحة التحكم", icon: LayoutDashboard },
  { path: "/pos", label: "نقاط البيع", icon: Monitor },
  { path: "/orders", label: "الطلبات", icon: ClipboardList },
  { path: "/products", label: "المنتجات", icon: Package },
  { path: "/categories", label: "التصنيفات", icon: FolderTree },
  { path: "/reports", label: "التقارير", icon: BarChart3 },
  { path: "/print-settings", label: "الطباعة", icon: Printer },
];

export default function Sidebar() {
  const { logout, user } = useAuth();
  const location = useLocation();

  return (
    <aside className="hidden lg:flex flex-col w-64 bg-slate-900 text-white h-screen sticky top-0">
      {/* Logo */}
      <div className="flex items-center gap-3 px-6 py-5 border-b border-slate-700/50">
        <div className="w-10 h-10 bg-red-600 rounded-xl flex items-center justify-center">
          <ChefHat className="w-6 h-6 text-white" />
        </div>
        <div>
          <h1 className="text-base font-bold">نقاط البيع</h1>
          <p className="text-xs text-slate-400">إدارة المطعم</p>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {navItems.map((item) => {
          const isActive =
            location.pathname === item.path ||
            (item.path !== "/dashboard" &&
              location.pathname.startsWith(item.path));

          return (
            <NavLink
              key={item.path}
              to={item.path}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 group ${
                isActive
                  ? "bg-red-600 text-white shadow-lg shadow-red-600/25"
                  : "text-slate-300 hover:bg-slate-800 hover:text-white"
              }`}
            >
              <item.icon
                className={`w-5 h-5 transition-transform duration-200 ${
                  isActive ? "" : "group-hover:scale-110"
                }`}
              />
              {item.label}
            </NavLink>
          );
        })}
      </nav>

      {/* User & Logout */}
      <div className="px-3 py-4 border-t border-slate-700/50">
        <div className="flex items-center gap-3 px-4 py-2 mb-2">
          <div className="w-8 h-8 bg-red-700 rounded-lg flex items-center justify-center text-sm font-bold">
            {user?.name?.charAt(0) || "م"}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-white truncate">
              {user?.name || "المستخدم"}
            </p>
            <p className="text-xs text-slate-400 truncate">
              {user?.role === "admin" ? "مدير" : "كاشير"}
            </p>
          </div>
        </div>
        <button
          onClick={logout}
          className="flex items-center gap-3 w-full px-4 py-3 rounded-xl text-sm font-medium text-slate-300 hover:bg-red-600/20 hover:text-red-400 transition-all duration-200 cursor-pointer"
        >
          <LogOut className="w-5 h-5" />
          تسجيل الخروج
        </button>
      </div>
    </aside>
  );
}

export { navItems };
