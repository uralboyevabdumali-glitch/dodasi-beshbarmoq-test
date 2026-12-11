import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { getDemoDb, enrichRestaurant } from '../lib/demoStore';

const AuthContext = createContext(null);
const DEMO_AUTH_KEY = 'menuflow_demo_auth_role';

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null);
  const [profile, setProfile] = useState(null);
  const [memberships, setMemberships] = useState([]);
  const [activeRestaurantId, setActiveRestaurantId] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadDemoContext = useCallback((roleOverride = null) => {
    const savedRole = roleOverride || localStorage.getItem(DEMO_AUTH_KEY);
    if (!savedRole) {
      setSession(null);
      setProfile(null);
      setMemberships([]);
      setActiveRestaurantId(null);
      setLoading(false);
      return;
    }

    const db = getDemoDb();
    const demoMemberships = db.restaurants.map((r) => ({
      id: `mem-${r.id}`,
      role: 'restaurant_admin',
      restaurant_id: r.id,
      restaurants: enrichRestaurant(r, db),
    }));

    setSession({ user: { id: 'demo-user', email: 'admin@menuflow.uz' } });
    setProfile({
      id: 'demo-user',
      email: 'admin@menuflow.uz',
      full_name: savedRole === 'super_admin' ? 'Super Admin' : 'Caravan Bistro Admin',
      phone: '+998 90 123 45 67',
      platform_role: savedRole === 'super_admin' ? 'super_admin' : 'user',
    });
    setMemberships(demoMemberships);
    const storedId = localStorage.getItem('menuflow_active_restaurant');
    const match = demoMemberships.find((m) => m.restaurant_id === storedId);
    setActiveRestaurantId(match ? match.restaurant_id : demoMemberships[0]?.restaurant_id || null);
    setLoading(false);
  }, []);

  const loadUserContext = useCallback(async (currentSession) => {
    if (!isSupabaseConfigured) {
      loadDemoContext();
      return;
    }
    if (!currentSession?.user) {
      setProfile(null);
      setMemberships([]);
      setActiveRestaurantId(null);
      setLoading(false);
      return;
    }

    try {
      const userId = currentSession.user.id;
      const [{ data: profileData }, { data: memberData }] = await Promise.all([
        supabase.from('profiles').select('*').eq('id', userId).maybeSingle(),
        supabase
          .from('restaurant_members')
          .select(`
            id,
            role,
            restaurant_id,
            restaurants (
              *,
              subscriptions (
                status,
                subscription_plans (*)
              )
            )
          `)
          .eq('user_id', userId),
      ]);

      setProfile(profileData || null);
      const validMemberships = (memberData || []).filter((m) => m.restaurants);
      setMemberships(validMemberships);

      if (validMemberships.length > 0) {
        const storedId = localStorage.getItem('menuflow_active_restaurant');
        const match = validMemberships.find((m) => m.restaurant_id === storedId);
        setActiveRestaurantId(match ? match.restaurant_id : validMemberships[0].restaurant_id);
      } else {
        setActiveRestaurantId(null);
      }
    } catch (err) {
      console.error('Failed to load user context:', err);
    } finally {
      setLoading(false);
    }
  }, [loadDemoContext]);

  useEffect(() => {
    if (!isSupabaseConfigured) {
      loadDemoContext();
      return;
    }

    supabase.auth.getSession().then(({ data: { session: initialSession } }) => {
      setSession(initialSession);
      loadUserContext(initialSession);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
      loadUserContext(nextSession);
    });

    return () => subscription.unsubscribe();
  }, [loadUserContext, loadDemoContext]);

  const selectRestaurant = (restaurantId) => {
    setActiveRestaurantId(restaurantId);
    localStorage.setItem('menuflow_active_restaurant', restaurantId);
  };

  const refreshContext = () => {
    if (!isSupabaseConfigured) {
      loadDemoContext();
      return Promise.resolve();
    }
    return loadUserContext(session);
  };

  const signIn = async (email, password, demoRole = 'super_admin') => {
    if (!isSupabaseConfigured) {
      localStorage.setItem(DEMO_AUTH_KEY, demoRole);
      loadDemoContext(demoRole);
      return { user: { id: 'demo-user', email: email || 'admin@menuflow.uz' } };
    }
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw error;
    return data;
  };

  const signOut = async () => {
    if (!isSupabaseConfigured) {
      localStorage.removeItem(DEMO_AUTH_KEY);
      localStorage.removeItem('menuflow_active_restaurant');
      setSession(null);
      setProfile(null);
      setMemberships([]);
      setActiveRestaurantId(null);
      return;
    }
    await supabase.auth.signOut();
    localStorage.removeItem('menuflow_active_restaurant');
    setSession(null);
    setProfile(null);
    setMemberships([]);
    setActiveRestaurantId(null);
  };

  const activeMembership = memberships.find((m) => m.restaurant_id === activeRestaurantId) || null;
  const activeRestaurant = activeMembership?.restaurants || null;
  const activePlan = activeRestaurant?.subscriptions?.[0]?.subscription_plans || activeRestaurant?.subscriptions?.subscription_plans || null;
  const isSuperAdmin = profile?.platform_role === 'super_admin';

  return (
    <AuthContext.Provider
      value={{
        session,
        user: session?.user || null,
        profile,
        memberships,
        activeRestaurant,
        activeRestaurantId,
        activeRole: activeMembership?.role || null,
        activePlan,
        isSuperAdmin,
        loading,
        signIn,
        signOut,
        selectRestaurant,
        refreshContext,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
