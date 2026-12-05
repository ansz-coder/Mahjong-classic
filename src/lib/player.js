import { createContext, useCallback, useContext, useEffect, useState } from "react";
import axios from "axios";

const API = process.env.REACT_APP_BACKEND_URL ? `${process.env.REACT_APP_BACKEND_URL}/api` : "";
const GUEST_KEY = "mj13_guest_token";
const LOCAL_PLAYER_KEY = "mj13_local_player";
const Ctx = createContext(null);

export const PlayerProvider = ({ children }) => {
  const [guestToken, setGuestToken] = useState(() => localStorage.getItem(GUEST_KEY));
  const [player, setPlayer] = useState(() => {
    try {
      const saved = localStorage.getItem(LOCAL_PLAYER_KEY);
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [loading, setLoading] = useState(false);

  const headers = useCallback(async () => {
    if (guestToken) return { "X-Guest-Token": guestToken };
    return {};
  }, [guestToken]);

  const api = useCallback(async (method, path, data) => {
    if (!API) throw new Error("Offline mode");
    const res = await axios({ method, url: `${API}${path}`, data, headers: await headers(), timeout: 5000 });
    return res.data;
  }, [headers]);

  const refresh = useCallback(async () => {
    if (!guestToken) {
      setLoading(false);
      return player;
    }
    try {
      const p = await api("get", "/me");
      setPlayer(p);
      localStorage.setItem(LOCAL_PLAYER_KEY, JSON.stringify(p));
      return p;
    } catch {
      return player;
    } finally {
      setLoading(false);
    }
  }, [api, guestToken, player]);

  useEffect(() => {
    refresh();
  }, []); // eslint-disable-line

  const loginGuest = async (name) => {
    const cleanName = (name || "Player").trim() || "Player";
    try {
      if (API) {
        const res = await axios.post(`${API}/guest`, { name: cleanName }, { timeout: 5000 });
        localStorage.setItem(GUEST_KEY, res.data.token);
        localStorage.setItem(LOCAL_PLAYER_KEY, JSON.stringify(res.data.player));
        setGuestToken(res.data.token);
        setPlayer(res.data.player);
        return;
      }
    } catch {}
    const localPlayer = {
      id: "local_" + Date.now(),
      name: cleanName,
      display_name: cleanName,
      coins: 1000,
      wins: 0,
      games_played: 0,
    };
    const localToken = "local_token_" + Date.now();
    localStorage.setItem(GUEST_KEY, localToken);
    localStorage.setItem(LOCAL_PLAYER_KEY, JSON.stringify(localPlayer));
    setGuestToken(localToken);
    setPlayer(localPlayer);
  };

  const logout = async () => {
    localStorage.removeItem(GUEST_KEY);
    localStorage.removeItem(LOCAL_PLAYER_KEY);
    setGuestToken(null);
    setPlayer(null);
  };

  return (
    <Ctx.Provider value={{ player, setPlayer, loading, api, refresh, loginGuest, logout, isSignedIn: false }}>
      {children}
    </Ctx.Provider>
  );
};

export const usePlayer = () => useContext(Ctx);
export const errMsg = (e) => e?.response?.data?.detail || e?.message || "Error";
