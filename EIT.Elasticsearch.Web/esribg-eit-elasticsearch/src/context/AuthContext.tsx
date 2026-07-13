import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
  ReactNode,
} from "react";
import { setAuthContext } from "../utils/fetchAuthGlobal";

interface UserOrganization {
  id: string | null;
  name: string | null;
  idCode: string | null;
  nationality: string | null;
  type: {
    id: string | null;
    name: string | null;
  };
}

interface UserInfo {
  userId: string | null;
  username: string | null;
  fullName: string | null;
  email: string | null;
  contactData: string | null;
  roles: string[];
  permissions: string[];
  organization: UserOrganization;
}

export interface AuthContextType {
  user: UserInfo | null;
  loading: boolean;
  isAuthenticated: boolean;
  login: () => void;
  logout: () => void;
  refreshUser: () => Promise<void>;
  hasRole: (role: string) => boolean;
  hasPermission: (perm: string) => boolean;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  loading: true,
  isAuthenticated: false,
  login: () => { },
  logout: () => { },
  refreshUser: async () => { },
  hasRole: () => false,
  hasPermission: () => false,
});

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<UserInfo | null>(null);
  const [loading, setLoading] = useState(true);

  const API_URL = window.config?.API_URL;
  const LOGIN_URL = `${API_URL}/auth/login`;
  const LOGOUT_URL = `${API_URL}/auth/logout`;
  const USER_INFO_URL = `${API_URL}/api/user`;

  const fetchUserInfo = useCallback(async () => {
    setLoading(true);
    try {
      const response = await fetch(USER_INFO_URL, {
        credentials: "include",
      });

      if (response.ok) {
        const data = await response.json();
        setUser(data.user);
      } else {
        setUser(null);
      }
    } catch (err) {
      console.error("Failed to fetch user info", err);
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, [USER_INFO_URL]);

  useEffect(() => {
    fetchUserInfo();
  }, [fetchUserInfo]);

  useEffect(() => {
    if (!loading) {
      setAuthContext({
        user,
        loading,
        isAuthenticated: !!user,
        login,
        logout,
        refreshUser: fetchUserInfo,
        hasRole,
        hasPermission,
      });
    }
  }, [user, loading, fetchUserInfo]);

  const login = () => {
    window.location.href = LOGIN_URL;
  };

  const logout = () => {
    window.location.href = LOGOUT_URL;
  };

  const hasRole = (role: string) => user?.roles?.includes(role) ?? false;

  const hasPermission = (perm: string) =>
    user?.permissions?.includes(perm) ?? false;

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isAuthenticated: !!user,
        login,
        logout,
        refreshUser: fetchUserInfo,
        hasRole,
        hasPermission,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);