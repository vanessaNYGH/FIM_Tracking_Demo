import { Routes, Route, Navigate, Link } from "react-router-dom";
import { useAuth } from "./state/AuthContext.jsx";
import ProtectedRoute from "./components/ProtectedRoute.jsx";
import Login from "./pages/Login.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import InsertPatient from "./pages/InsertPatient.jsx";
import UpdatePatient from "./pages/UpdatePatient.jsx";
import EnterTherapy from "./pages/EnterTherapy.jsx";
import { useState } from "react";

export default function App() {
  const { user, logout } = useAuth();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen);
  };

  const closeMenu = () => {
    setIsMenuOpen(false);
  };

  return (
    <>
      {/* 移动端优化的 Header */}
      <header className="flex justify-between items-center bg-[#4a6fa5] text-white p-4 sm:p-4">
        {/* 品牌标识 */}
        <div className="font-bold tracking-wide">
          <Link to="/" className="text-white no-underline hover:text-blue-200 text-lg sm:text-xl">
            FIM Tracking Demo
          </Link>
        </div>
        
        {/* 桌面端导航 */}
        <nav className="hidden sm:flex items-center gap-4">
          {user && (
            <>
              <Link to="/dashboard" className="text-white no-underline text-sm hover:text-blue-200">
                Dashboard
              </Link>
              <Link to="/insert" className="text-white no-underline text-sm hover:text-blue-200">
                Insert Patient
              </Link>
              <Link to="/update" className="text-white no-underline text-sm hover:text-blue-200">
                Update Patient
              </Link>
              <Link to="/therapy" className="text-white no-underline text-sm hover:text-blue-200">
                Enter Therapy
              </Link>
              
              <span className="bg-blue-100 text-blue-800 rounded-full px-3 py-1 text-xs">
                {user.role}
              </span>
              
              <button 
                onClick={logout} 
                className="bg-blue-100 text-blue-800 border-0 rounded-lg px-3 py-1 text-sm cursor-pointer hover:bg-blue-200"
              >
                Logout
              </button>
            </>
          )}
        </nav>

        {/* 移动端汉堡菜单按钮 */}
        {user && (
          <button 
            onClick={toggleMenu}
            className="sm:hidden flex flex-col justify-center items-center w-10 h-10 bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors"
            aria-label="Toggle menu"
          >
            <span className={`w-6 h-0.5 bg-white transition-all duration-300 ${isMenuOpen ? 'rotate-45 translate-y-1.5' : ''}`}></span>
            <span className={`w-6 h-0.5 bg-white transition-all duration-300 mt-1.5 ${isMenuOpen ? 'opacity-0' : ''}`}></span>
            <span className={`w-6 h-0.5 bg-white transition-all duration-300 mt-1.5 ${isMenuOpen ? '-rotate-45 -translate-y-1.5' : ''}`}></span>
          </button>
        )}
      </header>

      {/* 移动端下拉菜单 */}
      {isMenuOpen && (
        <div className="sm:hidden fixed inset-0 z-50 bg-black bg-opacity-50" onClick={closeMenu}>
          <div 
            className="absolute top-16 right-4 bg-white rounded-lg shadow-xl p-4 min-w-[200px] animate-slideDown"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex flex-col gap-3">
              <Link 
                to="/dashboard" 
                className="flex items-center gap-3 text-gray-700 no-underline p-2 rounded hover:bg-blue-50 transition-colors"
                onClick={closeMenu}
              >
                <span>Dashboard</span>
              </Link>
              
              <Link 
                to="/insert" 
                className="flex items-center gap-3 text-gray-700 no-underline p-2 rounded hover:bg-blue-50 transition-colors"
                onClick={closeMenu}
              >
                <span>Insert Patient</span>
              </Link>
              
              <Link 
                to="/update" 
                className="flex items-center gap-3 text-gray-700 no-underline p-2 rounded hover:bg-blue-50 transition-colors"
                onClick={closeMenu}
              >
                <span>Update Patient</span>
              </Link>
              
              <Link 
                to="/therapy" 
                className="flex items-center gap-3 text-gray-700 no-underline p-2 rounded hover:bg-blue-50 transition-colors"
                onClick={closeMenu}
              >
                <span>Enter Therapy</span>
              </Link>
              
              <div className="border-t border-gray-200 pt-3 mt-2">
                <div className="flex items-center justify-between px-2 py-1">
                  <span className="text-sm text-gray-600">Role:</span>
                  <span className="bg-blue-100 text-blue-800 rounded-full px-2 py-1 text-xs">
                    {user.role}
                  </span>
                </div>
                
                <button 
                  onClick={() => {
                    closeMenu();
                    logout();
                  }}
                  className="flex items-center gap-3 w-full text-red-600 no-underline p-2 rounded hover:bg-red-50 transition-colors mt-2"
                >
                  <span>Logout</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 响应式主内容区 */}
      <main className="max-w-6xl mx-auto p-4 sm:p-6 w-full">
        <Routes>
          <Route path="/" element={user ? <Navigate to="/dashboard" /> : <Login />} />
          <Route element={<ProtectedRoute />}>
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/insert" element={<InsertPatient />} />
            <Route path="/update" element={<UpdatePatient />} />
            <Route path="/therapy" element={<EnterTherapy />} />
          </Route>
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </main>

      {/* 添加动画样式 */}
      <style jsx>{`
        @keyframes slideDown {
          from {
            opacity: 0;
            transform: translateY(-10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        .animate-slideDown {
          animation: slideDown 0.2s ease-out;
        }
      `}</style>
    </>
  );
}