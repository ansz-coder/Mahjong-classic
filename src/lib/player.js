import { createContext, useCallback, useContext, useEffect, useState } from "react";
import axios from "axios";
import { useAuth, useUser, useClerk } from "@clerk/react";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;
const GUEST_KEY = "mj13_guest_token";
const Ctx = createContext(null);

export const PlayerProvider = ({ children }) => {
  const { isLoaded, isSignedIn, getToken } = useAuth();
  const { user } = useUser();
  const { signOut } = useClerk();
  const [guestToken, setGuestToken] = useState(() => localStorage.getItem(GUEST_KEY));
  const [player, setPlayer] = useState(null);
  const [loading, setLoading] = useState(true);

  const headers = useCallback(async () => {
    if (isSignedIn) {
      const h = { Authorization: `Bearer ${await getToken()}` };
      if (user?.fullName || user?.firstName) h["X-Display-Name"] = encodeURIComponent(Array.from(user.fullName || user.firstName).slice(0, 24).join(""));
      return h;
    }
    if (guestToken) return { "X-Guest-Token": guestToken };
    return {};
  }, [isSignedIn, getToken, guestToken, user]);

  const api = useCallback(async (method, path, data) => {
    const res = await axios({ method, url: `${API}${path}`, data, headers: await headers(), timeout: 8000 });
    return res.data;
  }, [headers]);

  const refresh = useCallback(async () => {
    if (!isSignedIn && !guestToken) { setPlayer(null); setLoading(false); return null; }
    try {
      const p = await api("get", "/me");
      setPlayer(p);
      return p;
    } catch (e) {
      if (!isSignedIn && e?.response?.status === 401) { localStorage.removeItem(GUEST_KEY); setGuestToken(null); }
      setPlayer(null);
      return null;
    } finally { setLoading(false); }
  }, [api, isSignedIn, guestToken]);

  useEffect(() => { if (isLoaded) refresh(); }, [isLoaded, isSignedIn, guestToken]); // eslint-disable-line

  const loginGuest = async (name) => {
    const res = await axios.post(`${API}/guest`, { name });
    localStorage.setItem(GUEST_KEY, res.data.token);
    setGuestToken(res.data.token);
    setPlayer(res.data.player);
  };

  const logout = async () => {
    localStorage.removeItem(GUEST_KEY);
    setGuestToken(null);
    setPlayer(null);
    if (isSignedIn) await signOut();
  };

  return (
    <Ctx.Provider value={{ player, setPlayer, loading: loading || !isLoaded, api, refresh, loginGuest, logout, isSignedIn }}>
      {children}
    </Ctx.Provider>
  );
};

export const usePlayer = () => useContext(Ctx);
export const errMsg = (e) => e?.response?.data?.detail || e?.message || "Error";
