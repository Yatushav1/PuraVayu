import { create } from 'zustand';
import { persist } from 'zustand/middleware';

const useAuthStore = create(
  persist(
    (set, get) => ({
      user: null,
      userProfile: null,
      isAuthenticated: false,
      loading: false,
      error: null,

      setUser: (user) => set({ user, isAuthenticated: !!user }),
      setUserProfile: (profile) => set({ userProfile: profile }),
      setLoading: (loading) => set({ loading }),
      setError: (error) => set({ error }),
      
      logout: () => set({ 
        user: null, 
        userProfile: null, 
        isAuthenticated: false,
        error: null 
      }),

      updateEcoPoints: (points) => set((state) => ({
        userProfile: state.userProfile 
          ? { ...state.userProfile, ecoPoints: (state.userProfile.ecoPoints || 0) + points }
          : null
      })),
    }),
    {
      name: 'puravayu-auth',
      partialize: (state) => ({ 
        user: state.user, 
        userProfile: state.userProfile,
        isAuthenticated: state.isAuthenticated 
      }),
    }
  )
);

export default useAuthStore;
