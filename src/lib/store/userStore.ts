/**
 * User / auth store stub.
 * Will hold: auth state, saved salary profile, notification prefs.
 * Server-side: user data fetched via server components, passed as props.
 */
export interface UserProfile {
  id: string;
  email: string;
  savedCompany: string | null;
  savedLevel: string | null;
  savedBase: number | null;
  currency: 'USD' | 'INR';
}

// Stub — implement with Zustand + Supabase Auth in auth phase.
export type UserStore = {
  user: UserProfile | null;
  isLoading: boolean;
};
