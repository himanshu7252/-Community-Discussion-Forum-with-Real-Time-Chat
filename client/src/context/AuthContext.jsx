import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import {
  getCurrentUser,
  getNotifications,
  loginUser,
  markAllNotificationsRead,
  markNotificationRead,
  registerUser,
} from '../services/api';
import { connectSocket, disconnectSocket } from '../sockets/socket';

const AuthContext = createContext(null);

const TOKEN_KEY = 'communityForumToken';
const USER_KEY = 'communityForumUser';

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState('');
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [socket, setSocket] = useState(null);

  const syncNotifications = async (authToken) => {
    const response = await getNotifications(authToken);
    setNotifications(response.notifications || []);
  };

  useEffect(() => {
    const bootstrap = async () => {
      const savedToken = localStorage.getItem(TOKEN_KEY);
      const savedUser = localStorage.getItem(USER_KEY);

      if (!savedToken) {
        setLoading(false);
        return;
      }

      try {
        if (savedUser) {
          setUser(JSON.parse(savedUser));
          setToken(savedToken);
          await syncNotifications(savedToken);
        } else {
          const response = await getCurrentUser(savedToken);
          setUser(response.user);
          setToken(savedToken);
          localStorage.setItem(USER_KEY, JSON.stringify(response.user));
          await syncNotifications(savedToken);
        }
      } catch (error) {
        localStorage.removeItem(TOKEN_KEY);
        localStorage.removeItem(USER_KEY);
        setUser(null);
        setToken('');
        setNotifications([]);
      } finally {
        setLoading(false);
      }
    };

    bootstrap();
  }, []);

  useEffect(() => {
    if (!user || !token) {
      return undefined;
    }

    const client = connectSocket();
    client.emit('register_user', { userId: user._id });

    const handleNotification = (notification) => {
      setNotifications((previous) => [notification, ...previous]);
    };

    client.off('notification:new', handleNotification);
    client.on('notification:new', handleNotification);
    setSocket(client);

    return () => {
      client.off('notification:new', handleNotification);
    };
  }, [user, token]);

  const login = async (credentials) => {
    const response = await loginUser(credentials);
    localStorage.setItem(TOKEN_KEY, response.token);
    localStorage.setItem(USER_KEY, JSON.stringify(response.user));
    setToken(response.token);
    setUser(response.user);
    await syncNotifications(response.token);
    return response.user;
  };

  const register = async (payload) => {
    const response = await registerUser(payload);
    localStorage.setItem(TOKEN_KEY, response.token);
    localStorage.setItem(USER_KEY, JSON.stringify(response.user));
    setToken(response.token);
    setUser(response.user);
    await syncNotifications(response.token);
    return response.user;
  };

  const logout = () => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    disconnectSocket();
    setUser(null);
    setToken('');
    setSocket(null);
    setNotifications([]);
  };

  const refreshNotifications = async () => {
    if (token) {
      await syncNotifications(token);
    }
  };

  const readNotification = async (notificationId) => {
    if (!token) {
      return;
    }

    await markNotificationRead(notificationId, token);
    setNotifications((previous) =>
      previous.map((notification) =>
        notification._id === notificationId ? { ...notification, read: true } : notification
      )
    );
  };

  const readAllNotifications = async () => {
    if (!token) {
      return;
    }

    await markAllNotificationsRead(token);
    setNotifications((previous) => previous.map((notification) => ({ ...notification, read: true })));
  };

  const unreadCount = useMemo(
    () => notifications.filter((notification) => !notification.read).length,
    [notifications]
  );

  const value = {
    user,
    token,
    socket,
    notifications,
    unreadCount,
    loading,
    login,
    register,
    logout,
    refreshNotifications,
    readNotification,
    readAllNotifications,
    setNotifications,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => useContext(AuthContext);
