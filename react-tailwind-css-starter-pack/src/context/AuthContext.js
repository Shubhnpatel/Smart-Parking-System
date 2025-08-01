import { createContext, useState, useEffect, useCallback } from "react";

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem("token") || null);
  const [timeLeft, setTimeLeft] = useState(0);

  const logout = useCallback((navigate) => {
    setUser(null);
    setToken(null);
    setTimeLeft(0);
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    localStorage.removeItem("expirationTime");
    navigate("/login"); // ✅ Now `navigate` is passed from the component
  }, []);

  useEffect(() => {
    if (token) {
      const storedUser = JSON.parse(localStorage.getItem("user"));
      setUser(storedUser);

      const expirationTime = localStorage.getItem("expirationTime");
      if (expirationTime) {
        const remaining = Math.max(0, Math.floor((expirationTime - Date.now()) / 1000));
        setTimeLeft(remaining);
      }

      const timerInterval = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            clearInterval(timerInterval);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);

      return () => clearInterval(timerInterval);
    }
  }, [token]);

  const login = (userData, token) => {
    setUser(userData);
    setToken(token);
    localStorage.setItem("token", token);
    localStorage.setItem("user", JSON.stringify(userData));

    // Set expiration time for 3 minutes
    const expirationTime = Date.now() + 900 * 1000;
    localStorage.setItem("expirationTime", expirationTime);
    setTimeLeft(180);
  };

  return (
    <AuthContext.Provider value={{ user, token, login, logout, timeLeft }}>
      {children}
    </AuthContext.Provider>
  );
};
