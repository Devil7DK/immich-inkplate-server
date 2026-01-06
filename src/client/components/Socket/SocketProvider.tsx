import type React from 'react';
import { type PropsWithChildren, useEffect, useMemo } from 'react';
import { io } from 'socket.io-client';

import { useAuth } from '../Authentication';
import { SocketContext } from './SocketContext';

export const SocketProvider: React.FC<PropsWithChildren> = ({ children }) => {
  const { user } = useAuth();

  const socket = useMemo(() => {
    return io({ autoConnect: false });
  }, []);

  useEffect(() => {
    if (!user) {
      return;
    }

    socket.on('connect', () => {
      console.log('Socket connected:', socket.id);
    });

    socket.on('disconnect', (reason) => {
      console.log('Socket disconnected:', reason);
    });

    socket.connect();

    return () => {
      socket.disconnect();
    };
  }, [socket, user]);

  return (
    <SocketContext.Provider value={socket}>{children}</SocketContext.Provider>
  );
};
