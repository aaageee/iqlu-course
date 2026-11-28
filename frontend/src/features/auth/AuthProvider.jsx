import { useState } from "react";
import { login as apiLogin } from "../../lib/api";
import { getStoredUser, saveSession, clearSession } from "../../lib/auth";
import { AuthContext } from "./context";

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => getStoredUser());

  async function signIn(email, password) {
    const data = await apiLogin(email, password);
    saveSession(data.token, data.user);
    setUser(data.user);
    return data.user;
  }

  function signOut() {
    clearSession();
    setUser(null);
  }

  return (
    <AuthContext.Provider value={{ user, signIn, signOut }}>{children}</AuthContext.Provider>
  );
}
