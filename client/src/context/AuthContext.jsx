import { createContext, useContext, useEffect, useState } from 'react';
import { ADMIN_TOKEN_KEY, api, CUSTOMER_TOKEN_KEY } from '../api/client.js';
import { getSavedLiveLocation, saveLiveLocationLocal } from '../utils/location.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  // Completely isolated sessions:
  // - `user` is strictly for customers on the storefront (orenfold_token)
  // - `admin` is strictly for store owners on /admin (orenfold_admin_token)
  const [user, setUser] = useState(null);
  const [admin, setAdmin] = useState(null);
  const [loading, setLoading] = useState(true);
  const [liveLocation, setLiveLocation] = useState(() => getSavedLiveLocation());

  useEffect(() => {
    const customerToken = localStorage.getItem(CUSTOMER_TOKEN_KEY);
    const adminToken = localStorage.getItem(ADMIN_TOKEN_KEY);

    const tasks = [];

    if (customerToken) {
      tasks.push(
        api
          .getMe('customer')
          .then((res) => {
            // If an old admin token was saved inside the customer slot, clear it
            // so the public storefront never displays the admin account as a shopper.
            if (res.user?.role === 'admin') {
              localStorage.removeItem(CUSTOMER_TOKEN_KEY);
              if (!adminToken) {
                localStorage.setItem(ADMIN_TOKEN_KEY, customerToken);
                setAdmin(res.user);
              }
              setUser(null);
            } else {
              setUser(res.user);
              if (res.user?.location?.displayName) {
                setLiveLocation(res.user.location);
                saveLiveLocationLocal(res.user.location);
              }
            }
          })
          .catch(() => {
            localStorage.removeItem(CUSTOMER_TOKEN_KEY);
            setUser(null);
          })
      );
    }

    if (adminToken) {
      tasks.push(
        api
          .getMe('admin')
          .then((res) => {
            if (res.user?.role === 'admin') {
              setAdmin(res.user);
            } else {
              localStorage.removeItem(ADMIN_TOKEN_KEY);
              setAdmin(null);
            }
          })
          .catch(() => {
            localStorage.removeItem(ADMIN_TOKEN_KEY);
            setAdmin(null);
          })
      );
    }

    Promise.all(tasks).finally(() => setLoading(false));
  }, []);

  async function login(email, password) {
    const res = await api.login({ email, password });
    if (res.user?.role === 'admin') {
      localStorage.setItem(ADMIN_TOKEN_KEY, res.token);
      setAdmin(res.user);
    } else {
      localStorage.setItem(CUSTOMER_TOKEN_KEY, res.token);
      setUser(res.user);
      if (res.user?.location?.displayName) {
        setLiveLocation(res.user.location);
        saveLiveLocationLocal(res.user.location);
      }
    }
    return res.user;
  }

  async function register({ name, email, password, phone = '', location = null }) {
    const res = await api.register({ name, email, password, phone, location });
    localStorage.setItem(CUSTOMER_TOKEN_KEY, res.token);
    setUser(res.user);
    if (res.user?.location?.displayName) {
      setLiveLocation(res.user.location);
      saveLiveLocationLocal(res.user.location);
    }
    return res.user;
  }

  async function saveLocation(location) {
    setLiveLocation(location);
    saveLiveLocationLocal(location);
    if (user) {
      try {
        const res = await api.updateLocation(location);
        setUser(res.user);
        return res.user;
      } catch {
        // Keep local copy if offline
      }
    }
    return null;
  }

  function logout() {
    localStorage.removeItem(CUSTOMER_TOKEN_KEY);
    setUser(null);
  }

  function adminLogout() {
    localStorage.removeItem(ADMIN_TOKEN_KEY);
    setAdmin(null);
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        admin,
        loading,
        liveLocation,
        login,
        register,
        saveLocation,
        logout,
        adminLogout,
        isAdmin: admin?.role === 'admin',
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
