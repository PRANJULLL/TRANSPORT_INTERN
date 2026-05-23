import { useEffect, useRef } from 'react';
import { io } from 'socket.io-client';

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000';

export const useSocket = (onGpsUpdate, onShipmentUpdate) => {
  const socketRef = useRef(null);

  useEffect(() => {
    // Establish connection
    socketRef.current = io(SOCKET_URL);

    socketRef.current.on('connect', () => {
      console.log('[Socket] Connected to server');
    });

    // Wire up event listeners if provided
    if (onGpsUpdate) {
      socketRef.current.on('gpsUpdate', onGpsUpdate);
    }

    if (onShipmentUpdate) {
      socketRef.current.on('shipmentUpdate', onShipmentUpdate);
    }

    // Clean up on unmount
    return () => {
      if (socketRef.current) {
        socketRef.current.disconnect();
        console.log('[Socket] Disconnected from server');
      }
    };
  }, [onGpsUpdate, onShipmentUpdate]);

  return socketRef.current;
};

export default useSocket;
