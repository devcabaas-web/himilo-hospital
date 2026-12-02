import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { AppState, Platform } from 'react-native';
import { useNetInfo } from '@react-native-community/netinfo';
import type { Session } from '@biltme/backend';
import { bilt } from '@/lib/bilt';
import { api, HospitalError, message, type Profile } from '@/lib/himilo';

type State = {
  profile: Profile | null;
  session: Session | null;
  loading: boolean;
  error: string;
  offline: boolean;
  refresh: () => void;
  logout: () => Promise<void>;
};
const Context = createContext<State | null>(null);
export function HospitalSession({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [ready, setReady] = useState(false);
  const [lookup, setLookup] = useState<{ key: string; profile: Profile | null; error: string }>({
    key: '',
    profile: null,
    error: '',
  });
  const [revision, setRevision] = useState(0);
  const net = useNetInfo();
  const offline = net.isConnected === false || net.isInternetReachable === false;
  const refresh = useCallback(() => setRevision((n) => n + 1), []);
  useEffect(() => {
    const {
      data: { subscription },
    } = bilt.auth.onAuthStateChange((event, s) => {
      setSession(s);
      setReady(true);
      if (event === 'SIGNED_OUT') setLookup({ key: '', profile: null, error: '' });
    });
    const sub = AppState.addEventListener('change', (s) => {
      if (s === 'active') {
        if (Platform.OS !== 'web') void bilt.auth.startAutoRefresh();
        refresh();
      } else if (Platform.OS !== 'web') void bilt.auth.stopAutoRefresh();
    });
    return () => {
      subscription.unsubscribe();
      sub.remove();
    };
  }, [refresh]);
  const userId = session?.user.id;
  const key = userId ? `${userId}:${revision}` : '';
  useEffect(() => {
    if (!key || offline) return undefined;
    let current = true;
    void api<Profile>('me')
      .then((profile) => {
        if (current) setLookup({ key, profile, error: '' });
      })
      .catch((e: unknown) => {
        if (!current) return;
        setLookup({ key, profile: null, error: message(e) });
        if (e instanceof HospitalError && e.key === 'session')
          void bilt.auth.signOut({ scope: 'local' });
      });
    return () => {
      current = false;
    };
  }, [key, offline]);
  const logout = useCallback(async () => {
    await api('logout');
    const { error } = await bilt.auth.signOut({ scope: 'local' });
    if (error) throw error;
  }, []);
  const profile = lookup.profile?.id === userId ? lookup.profile : null;
  const loading = !ready || !!(session && !offline && !profile && lookup.key !== key);
  const error = offline
    ? 'Offline. Reconnect to verify staff access.'
    : lookup.key === key
      ? lookup.error
      : '';
  const value = useMemo(
    () => ({ profile, session, refresh, logout, loading, error, offline }),
    [profile, session, refresh, logout, loading, error, offline],
  );
  return <Context.Provider value={value}>{children}</Context.Provider>;
}
export function useHospital() {
  const state = useContext(Context);
  if (!state) throw Error('Missing hospital session');
  return state;
}
