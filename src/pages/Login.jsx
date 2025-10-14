import { useState } from "react";
import { useAuth } from "../state/AuthContext.jsx";

export default function Login() {
  const { login } = useAuth();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [msg, setMsg] = useState(null);

  const onSubmit = async (e) => {
    e.preventDefault();
    setMsg(null);
    try { 
      await login(username, password); 
    } catch (e2) { 
      setMsg(e2.message || "Login failed"); 
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
      <div className="w-full max-w-lg bg-white rounded-2xl shadow-xl p-6">
        <div className="text-center mb-6">
          <h1 className="text-2xl font-semibold text-gray-800 mb-2">Login</h1>
          <p className="text-xs text-gray-600">Please enter your login and password</p>
        </div>

        <div className="bg-blue-50 border border-blue-200 rounded-xl p-3 mb-4">
          <p className="text-xs text-blue-700 text-center">
            Demo Accounts: <span className="font-normal">admin/admin123, therapist/therapist123, clerk/clerk123</span>
          </p>
        </div>

        <form onSubmit={onSubmit} className="space-y-6">
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">
              Username
            </label>
            <input 
              value={username} 
              onChange={e => setUsername(e.target.value)} 
              className="w-full px-3 py-2 text-sm border-2 border-gray-300 rounded-xl focus:outline-none focus:ring-4 focus:ring-blue-500 focus:border-blue-500"
              placeholder="Enter your username"
              required 
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">
              Password
            </label>
            <input 
              type="password" 
              value={password} 
              onChange={e => setPassword(e.target.value)} 
              className="w-full px-3 py-2 text-sm border-2 border-gray-300 rounded-xl focus:outline-none focus:ring-4 focus:ring-blue-500 focus:border-blue-500"
              placeholder="Enter your password"
              required 
            />
          </div>
          
          <button 
            type="submit"
            className="w-full bg-[#4a6fa5] text-white py-2 px-4 rounded-xl hover:bg-blue-900 focus:outline-none focus:ring-4 focus:ring-blue-500 text-sm font-bold shadow-lg transition-all duration-200"
          >
            LOGIN
          </button>
        </form>
        
        {msg && (
          <div className="mt-4 p-2 bg-red-50 border-2 border-red-200 rounded-xl">
            <p className="text-red-700 text-sm text-center font-medium">
              {msg}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}