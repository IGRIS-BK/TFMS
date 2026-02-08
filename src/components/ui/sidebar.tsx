import { useState } from "react"
import { useNavigate, useLocation } from "react-router-dom"
import { supabase } from "../../lib/supabaseClient"
import { LayoutDashboard, LogOut, Menu, Users, Store } from "lucide-react"
import { Button } from "@/components/ui/button"

export default function Sidebar() {
  const navigate = useNavigate()
  const location = useLocation()
  const [collapsed, setCollapsed] = useState(false)

  async function logout() {
    await supabase.auth.signOut()
    navigate("/login")
  }

  const isActive = (path: string) => location.pathname === path

  return (
    <aside
      className={`bg-white dark:bg-gray-800 shadow-xl border-r border-gray-100 flex flex-col shrink-0 z-30 transition-all duration-300 ${
        collapsed ? "w-20" : "w-64"
      }`}
    >
      {/* HEADER */}
      <div className="p-6 pb-4 flex items-center justify-between">
        {!collapsed && (
          <h2 className="text-xl font-bold text-gray-800 dark:text-white flex items-center gap-2">
            <LayoutDashboard className="h-6 w-6 text-blue-600" />
            AdminPanel
          </h2>
        )}

        <button
          onClick={() => setCollapsed(!collapsed)}
          className="p-2 rounded hover:bg-gray-100 dark:hover:bg-gray-700"
        >
          <Menu className="h-5 w-5 text-gray-600" />
        </button>
      </div>

      {/* NAV */}
      <nav className="flex flex-col gap-2 px-3 flex-1 overflow-y-auto">

        {/* Dashboard */}
        <Button
          variant={isActive("/") ? "secondary" : "ghost"}
          className={`justify-start w-full font-medium shadow-sm gap-3 ${
            isActive("/") ? "bg-blue-50 text-blue-700" : "text-gray-600 hover:bg-gray-100"
          }`}
          onClick={() => navigate("/")}
        >
          <LayoutDashboard className="h-5 w-5" />
          {!collapsed && "Dashboard"}
        </Button>

        {/* Drivers */}
        <Button
          variant={isActive("/drivers") ? "secondary" : "ghost"}
          className={`justify-start w-full font-medium shadow-sm gap-3 ${
            isActive("/drivers") ? "bg-black text-white" : "text-gray-600 hover:bg-gray-100"
          }`}
          onClick={() => navigate("/drivers")}
        >
          <Users className="h-5 w-5" />
          {!collapsed && "Drivers Directory"}
        </Button>

        {/* Franchise */}
        <Button
          variant={isActive("/franchises") ? "secondary" : "ghost"}
          className={`justify-start w-full font-medium shadow-sm gap-3 ${
            isActive("/franchises") ? "bg-black text-white" : "text-gray-600 hover:bg-gray-100"
          }`}
          onClick={() => navigate("/franchises")}
        >
          <Store className="h-5 w-5" />
          {!collapsed && "Franchise Records"}
        </Button>

      </nav>

      {/* LOGOUT */}
      <div className="p-4 border-t border-gray-100 bg-gray-50/50">
        <Button
          variant="destructive"
          className="w-full justify-start gap-3 shadow-sm"
          onClick={logout}
        >
          <LogOut className="h-4 w-4" />
          {!collapsed && "Logout"}
        </Button>
      </div>
    </aside>
  )
}
