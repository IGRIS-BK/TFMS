import { BrowserRouter, Route, Routes } from "react-router-dom";
import Sidebar from "./components/sidebar-temp";
import Dashboard from "./pages/DashboardTemp";
import LoginTemp from "./pages/LoginTemp";
import FranchiseTemp from "./pages/FranchisesTemp";
import ProtectedRoute from "./components/ProtectedRoute";

const App: React.FC = () => {
  return (
    <BrowserRouter>
      <Routes>
        {/* Login */}
        <Route path="/login" element={<LoginTemp />} />

        {/* Dashboard */}
        <Route
          path="/"
          element={
            <ProtectedRoute>
              <div className="flex min-h-screen">
                <Sidebar />
                <div className="flex-1">
                  <Dashboard />
                </div>
              </div>
            </ProtectedRoute>
          }
        />

        {/* Franchises */}
        <Route
  path="/franchises"
  element={
    <ProtectedRoute>
      <div className="flex min-h-screen">
        <Sidebar />
        <div className="flex-1">
          <FranchiseTemp />
        </div>
      </div>
    </ProtectedRoute>
  }
/>
      </Routes>
    </BrowserRouter>
  );
};

export default App;
