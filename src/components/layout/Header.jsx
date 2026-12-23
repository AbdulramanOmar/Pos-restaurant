import { Menu, Bell, LogOut } from "lucide-react";
import { useAuth } from "../../context/AuthContext";

export default function Header({ title, onMenuClick }) {
  const { user, logout } = useAuth();

  return (
    <header className="bg-white border-b border-slate-100 sticky top-0 z-30">
      <div className="flex items-center justify-between px-4 lg:px-8 py-4">
        <div className="flex items-center gap-3">
          <button
            onClick={onMenuClick}
            className="lg:hidden p-2 rounded-lg text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
          >
            <Menu className="w-5 h-5" />
          </button>
          <h1 className="text-xl font-bold text-slate-800">{title}</h1>
        </div>

        <div className="flex items-center gap-2">
          <button className="p-2 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer relative">
            <Bell className="w-5 h-5" />
          </button>

          <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-50">
            <div className="w-7 h-7 bg-red-600 rounded-lg flex items-center justify-center text-xs font-bold text-white">
              {user?.name?.charAt(0) || "م"}
            </div>
            <span className="text-sm font-medium text-slate-700">
              {user?.name || "المستخدم"}
            </span>
          </div>

          <button
            onClick={logout}
            className="lg:hidden p-2 rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-50 transition-colors cursor-pointer"
          >
            <LogOut className="w-5 h-5" />
          </button>
        </div>
      </div>
    </header>
  );
}
