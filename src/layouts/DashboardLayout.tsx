import React, { useState, useEffect } from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { io, Socket } from 'socket.io-client';
import { useAuth } from '@/context/AuthContext';
import Sidebar from '@/components/shared/Sidebar';
import TopBar from '@/components/shared/TopBar';

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000';

const DashboardLayout: React.FC = () => {
  const { user, isAuthenticated, isLoading, token } = useAuth();
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [socket, setSocket] = useState<Socket | null>(null);
  const [isSocketConnected, setIsSocketConnected] = useState(false);

  useEffect(() => {
    if (!isAuthenticated || !user || !token) return;

    const newSocket = io(SOCKET_URL, {
      auth: { userId: user.id, role: user.role },
      extraHeaders: { Authorization: `Bearer ${token}` },
      reconnectionAttempts: 5,
      reconnectionDelay: 2000,
    });

    newSocket.on('connect', () => {
      setIsSocketConnected(true);
      console.log('🔌 Socket.io connected:', newSocket.id);
    });

    newSocket.on('disconnect', () => {
      setIsSocketConnected(false);
    });

    setSocket(newSocket);

    return () => {
      newSocket.disconnect();
      setSocket(null);
    };
  }, [isAuthenticated, user, token]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#080810] flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-violet-500 to-purple-600 animate-pulse" />
          <p className="text-white/40 text-sm">Loading your workspace...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-[#080810]">
      <Sidebar
        isCollapsed={isSidebarCollapsed}
        onToggle={() => setIsSidebarCollapsed((prev) => !prev)}
      />
      <div className="flex flex-col flex-1 min-w-0 overflow-hidden">
        <TopBar isSocketConnected={isSocketConnected} />
        <main className="flex-1 overflow-y-auto p-6">
          <Outlet context={{ socket, isSocketConnected }} />
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;
