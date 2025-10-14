import React, { createContext, useContext, useEffect, useState } from "react";
import { bootstrapIfEmpty, KEYS } from "../store/storage.js";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => { 
    const initializeApp = async () => {
      try {
        // 等待数据初始化完成
        await bootstrapIfEmpty();
        
        // 检查本地存储中是否有已登录用户
        const savedUser = localStorage.getItem('currentUser');
        if (savedUser) {
          setUser(JSON.parse(savedUser));
        }
      } catch (error) {
        console.error('Initialization failed:', error);
      } finally {
        setLoading(false); // 确保加载状态结束
      }
    };

    initializeApp();
  }, []);

  const login = async (username, password) => {
    const users = JSON.parse(localStorage.getItem(KEYS.users) || "[]");
    const found = users.find(u => u.username === username && u.password === password);
    if (!found) throw new Error("Invalid username or password");
    
    const userData = { username: found.username, role: found.role };
    setUser(userData);
    localStorage.setItem('currentUser', JSON.stringify(userData));
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('currentUser');
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};