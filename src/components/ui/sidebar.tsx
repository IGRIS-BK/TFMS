import { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { supabase } from "../../lib/supabase";
import {
  LayoutDashboard,
  LogOut,
  Menu,
  Users,
  Store,
  Archive,
  MapPin, // ✅ TODA ICON
} from "lucide-react";
import { Button } from "@/components/ui/button";

export default function Sidebar() {
  const navigate = useNavigate();
  const location = useLocation();
  const [collapsed, setCollapsed] = useState(false);

  async function logout() {
    const { error } = await supabase.auth.signOut();

    if (error) {
      console.error("Logout failed:", error.message);
      return;
    }

    navigate("/login");
  }

  const isActive = (path: string) => location.pathname === path;

  return (
    <aside
      className={`h-screen flex flex-col shrink-0 z-30 transition-all duration-300
      bg-gradient-to-b from-[#d94a4a] via-[#c0392b] to-[#8e1b1b] text-white shadow-2xl
      ${collapsed ? "w-20" : "w-64"}`}
    >
      {/* HEADER */}
      <div className="p-5 flex items-center justify-between border-b border-white/20">
        {!collapsed && (
          <div>
            <h2 className="text-lg font-bold tracking-wide">
              Admin<span className="text-white/80">Tricycle</span>
            </h2>
            <p className="text-[10px] text-red-100 mt-1">
              Management System
            </p>
          </div>
        )}

        <button
          onClick={() => setCollapsed(!collapsed)}
          className="p-2 rounded-lg bg-red-600 border border-white/80
          shadow-[0_4px_12px_rgba(255,255,255,0.25)]
          hover:bg-red-500 hover:shadow-[0_6px_16px_rgba(255,255,255,0.35)]
          transition"
        >
          <Menu className="h-5 w-5 text-white" />
        </button>
      </div>

      {/* NAV */}
      <nav className="flex flex-col gap-3 px-3 py-4 flex-1 overflow-y-auto">
        
        {/* Dashboard */}
        <Button
          variant="ghost"
          className={`w-full justify-start gap-3 rounded-xl font-medium transition-all
          border border-white/70
          ${
            isActive("/")
              ? "bg-red-600 text-white shadow-[0_6px_18px_rgba(255,255,255,0.25)]"
              : "bg-red-500 text-white hover:bg-red-600 hover:shadow-[0_6px_16px_rgba(255,255,255,0.18)]"
          }`}
          onClick={() => navigate("/")}
        >
          <LayoutDashboard className="h-5 w-5" />
          {!collapsed && "Dashboard"}
        </Button>

        {/* Drivers */}
        <Button
          variant="ghost"
          className={`w-full justify-start gap-3 rounded-xl font-medium transition-all
          border border-white/70
          ${
            isActive("/drivers")
              ? "bg-red-600 text-white shadow-[0_6px_18px_rgba(255,255,255,0.25)]"
              : "bg-red-500 text-white hover:bg-red-600 hover:shadow-[0_6px_16px_rgba(255,255,255,0.18)]"
          }`}
          onClick={() => navigate("/drivers")}
        >
          <Users className="h-5 w-5" />
          {!collapsed && "Operators"}
        </Button>

        {/* Franchise */}
        <Button
          variant="ghost"
          className={`w-full justify-start gap-3 rounded-xl font-medium transition-all
          border border-white/70
          ${
            isActive("/franchises")
              ? "bg-red-600 text-white shadow-[0_6px_18px_rgba(255,255,255,0.25)]"
              : "bg-red-500 text-white hover:bg-red-600 hover:shadow-[0_6px_16px_rgba(255,255,255,0.18)]"
          }`}
          onClick={() => navigate("/franchises")}
        >
          <Store className="h-5 w-5" />
          {!collapsed && "Franchise Records"}
        </Button>

        {/* ✅ TODA */}
        <Button
          variant="ghost"
          className={`w-full justify-start gap-3 rounded-xl font-medium transition-all
          border border-white/70
          ${
            isActive("/toda")
              ? "bg-red-600 text-white shadow-[0_6px_18px_rgba(255,255,255,0.25)]"
              : "bg-red-500 text-white hover:bg-red-600 hover:shadow-[0_6px_16px_rgba(255,255,255,0.18)]"
          }`}
          onClick={() => navigate("/toda")}
        >
          <MapPin className="h-5 w-5" />
          {!collapsed && "TODA"}
        </Button>

        {/* Archives */}
        <Button
          variant="ghost"
          className={`w-full justify-start gap-3 rounded-xl font-medium transition-all
          border border-white/70
          ${
            isActive("/archives")
              ? "bg-red-600 text-white shadow-[0_6px_18px_rgba(255,255,255,0.25)]"
              : "bg-red-500 text-white hover:bg-red-600 hover:shadow-[0_6px_16px_rgba(255,255,255,0.18)]"
          }`}
          onClick={() => navigate("/archives")}
        >
          <Archive className="h-5 w-5" />
          {!collapsed && "Cancel Franchise"}
        </Button>
      </nav>

      {/* LOGOUT */}
      <div className="p-4 border-t border-white/20">
        <Button
          variant="ghost"
          className="w-full justify-start gap-3 rounded-xl border border-white/70
          bg-red-500 text-white hover:bg-red-600
          shadow-[0_4px_14px_rgba(255,255,255,0.18)]
          transition"
          onClick={logout}
        >
          <LogOut className="h-4 w-4" />
          {!collapsed && "Logout"}
        </Button>
      </div>
    </aside>
  );
}