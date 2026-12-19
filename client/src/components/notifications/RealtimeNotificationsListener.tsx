import type { NotificationDTO } from '@devconnect/shared';
import { Bell, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { io, type Socket } from 'socket.io-client';
import { useQueryClient } from '@tanstack/react-query';
import { useAuth } from '@/context/AuthContext';
import { SOCKET_URL } from '@/lib/api';

interface ToastItem {
  id: string;
  title: string;
  message: string;
}

export function RealtimeNotificationsListener() {
  const { isAuthenticated, user } = useAuth();
  const queryClient = useQueryClient();
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  useEffect(() => {
    if (!isAuthenticated || !user) return;

    const socket: Socket = io(SOCKET_URL, {
      withCredentials: true,
      transports: ['websocket', 'polling'],
    });

    socket.on('notification:new', (notification: NotificationDTO) => {
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      queryClient.invalidateQueries({ queryKey: ['connections'] });
      queryClient.invalidateQueries({ queryKey: ['developers'] });
      queryClient.invalidateQueries({ queryKey: ['profile'] });

      const toastId = `${notification.id}-${Date.now()}`;
      setToasts((prev) => [
        {
          id: toastId,
          title: notification.actor.name,
          message: notification.message,
        },
        ...prev.slice(0, 3),
      ]);

      window.setTimeout(() => {
        setToasts((prev) => prev.filter((item) => item.id !== toastId));
      }, 5000);
    });

    return () => {
      socket.disconnect();
    };
  }, [isAuthenticated, user, queryClient]);

  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-4 right-4 z-50 flex w-full max-w-sm flex-col gap-2 px-4 sm:px-0">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className="glass-card flex items-start gap-3 border-indigo-500/30 p-3.5 shadow-xl dark:shadow-glow"
        >
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-indigo-500/15 text-indigo-600 dark:text-indigo-400">
            <Bell className="h-4 w-4" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-semibold text-zinc-900 dark:text-white">
              {toast.title}
            </p>
            <p className="mt-0.5 text-xs text-zinc-600 dark:text-zinc-300">
              {toast.message}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setToasts((prev) => prev.filter((t) => t.id !== toast.id))}
            className="text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200"
            aria-label="Dismiss notification"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      ))}
    </div>
  );
}
