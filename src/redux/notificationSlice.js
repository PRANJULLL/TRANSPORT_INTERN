import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  notifications: [
    {
      id: 1,
      title: 'Database Loaded',
      message: 'Systems initialized with standard vehicle fleet data.',
      type: 'info',
      timestamp: new Date().toISOString(),
      read: false,
    },
  ],
  unreadCount: 1,
};

const notificationSlice = createSlice({
  name: 'notifications',
  initialState,
  reducers: {
    addNotification: (state, action) => {
      const newNotif = {
        id: Date.now(),
        title: action.payload.title,
        message: action.payload.message,
        type: action.payload.type || 'info', // 'info', 'warning', 'success', 'error'
        timestamp: new Date().toISOString(),
        read: false,
      };
      state.notifications.unshift(newNotif);
      state.unreadCount += 1;
    },
    markAllRead: (state) => {
      state.notifications.forEach((n) => (n.read = true));
      state.unreadCount = 0;
    },
    clearNotifications: (state) => {
      state.notifications = [];
      state.unreadCount = 0;
    },
  },
});

export const { addNotification, markAllRead, clearNotifications } = notificationSlice.actions;
export default notificationSlice.reducer;
