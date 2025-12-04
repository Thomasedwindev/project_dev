import { supabase } from './supabase/client';

export interface User {
  id: string;
  email: string;
  name: string;
}

export async function registerUser(
  email: string,
  password: string,
  name: string
): Promise<{ user: User | null; error: string | null }> {
  try {
    const { data: authData, error: authError } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          name,
        },
        emailRedirectTo: undefined,
      },
    });

    if (authError) {
      console.error('Registration error:', authError);
      return { user: null, error: authError.message };
    }

    if (!authData.user) {
      return { user: null, error: 'Registration failed' };
    }

    const user: User = {
      id: authData.user.id,
      email: authData.user.email!,
      name,
    };

    return { user, error: null };
  } catch (error) {
    console.error('Registration exception:', error);
    return {
      user: null,
      error: error instanceof Error ? error.message : 'Registration failed. Please check your connection.'
    };
  }
}

export async function loginUser(
  email: string,
  password: string
): Promise<{ user: User | null; error: string | null }> {
  try {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      return { user: null, error: error.message };
    }

    if (!data.user) {
      return { user: null, error: 'Login failed' };
    }

    const { data: profile } = await supabase
      .from('profiles')
      .select('name')
      .eq('id', data.user.id)
      .maybeSingle();

    const user: User = {
      id: data.user.id,
      email: data.user.email!,
      name: profile?.name || 'User',
    };

    return { user, error: null };
  } catch (error) {
    return { user: null, error: 'Login failed' };
  }
}

export async function logoutUser(): Promise<void> {
  await supabase.auth.signOut();
}

export async function getCurrentUser(): Promise<User | null> {
  try {
    const { data: { user: authUser } } = await supabase.auth.getUser();

    if (!authUser) return null;

    const { data: profile } = await supabase
      .from('profiles')
      .select('name')
      .eq('id', authUser.id)
      .maybeSingle();

    return {
      id: authUser.id,
      email: authUser.email!,
      name: profile?.name || 'User',
    };
  } catch {
    return null;
  }
}

export function onAuthStateChange(callback: (user: User | null) => void) {
  const { data: { subscription } } = supabase.auth.onAuthStateChange(
    (event, session) => {
      (() => {
        if (session?.user) {
          supabase
            .from('profiles')
            .select('name')
            .eq('id', session.user.id)
            .maybeSingle()
            .then(({ data: profile }) => {
              callback({
                id: session.user.id,
                email: session.user.email!,
                name: profile?.name || 'User',
              });
            });
        } else {
          callback(null);
        }
      })();
    }
  );

  return subscription;
}
