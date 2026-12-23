
import { createContext, useContext, useEffect, useState } from 'react';
import supabase from '@/lib/supabase';

type AuthContextType = {
  userId: string | null;
  loading: boolean;
};

const AuthContext = createContext<AuthContextType>({
  userId: null,
  loading: true,
});

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [userId, setUserId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

    useEffect(() => {
    const client = supabase;

    if (!client) {
        setLoading(false);
        return;
    }

    const initAuth = async () => {
        const { data } = await client.auth.getSession();
        setUserId(data.session?.user.id ?? null);
        setLoading(false);
    };

    initAuth();

    const { data } = client.auth.onAuthStateChange((_, session) => {
        setUserId(session?.user.id ?? null);
    });

    return () => data.subscription.unsubscribe();
    }, []);

  return (
    <AuthContext.Provider value={{ userId, loading }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
