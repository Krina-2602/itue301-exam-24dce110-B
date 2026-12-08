import { useState } from 'react';
import { AuthContext } from './useAuth';

const AUTH_STORAGE_KEY = 'swiftparcel_auth';

function loadStoredAuth() {
  try {
    const raw = localStorage.getItem(AUTH_STORAGE_KEY);
    if (!raw) return { customer: null, token: null, role: null };
    const parsed = JSON.parse(raw);
    return {
      customer: parsed.customer || null,
      token: parsed.token || null,
      role: parsed.role || parsed.customer?.role || null,
    };
  } catch {
    return { customer: null, token: null, role: null };
  }
}

export function AuthProvider({ children }) {
  const [auth, setAuth] = useState(loadStoredAuth);

  const login = (customerOrPayload, maybeToken, maybeRole) => {
    const nextAuth =
      typeof customerOrPayload === 'object' &&
      customerOrPayload !== null &&
      'token' in customerOrPayload
        ? {
            customer: customerOrPayload.customer || null,
            token: customerOrPayload.token,
            role:
              customerOrPayload.role ||
              customerOrPayload.customer?.role ||
              'customer',
          }
        : {
            customer: customerOrPayload,
            token: maybeToken,
            role: maybeRole || customerOrPayload?.role || 'customer',
          };

    setAuth(nextAuth);
    localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(nextAuth));
  };

  const logout = () => {
    const empty = { customer: null, token: null, role: null };
    setAuth(empty);
    localStorage.removeItem(AUTH_STORAGE_KEY);
  };

  return (
    <AuthContext.Provider
      value={{
        customer: auth.customer,
        token: auth.token,
        role: auth.role,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
