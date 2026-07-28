import { create } from 'zustand';
import { User } from '../types';
import api from '../hooks/api';

interface AuthState {
    user: User | null;
    token: string | null;
    isLoggedIn: boolean;
    loading: boolean;
    login: (phone: string, code?: string, nickname?: string) => Promise<void>;
    logout: () => void;
    fetchUser: () => Promise<void>;
    updateProfile: (data: Partial<User>) => Promise<void>;
}

export const useAuthStore = create<AuthState>((set, get) => ({
    user: null,
    token: localStorage.getItem('token'),
    isLoggedIn: !!localStorage.getItem('token'),
    loading: false,

    login: async (phone, code, nickname) => {
        set({ loading: true });
        try {
            const res: any = await api.post('/auth/login', { phone, code, nickname });
            localStorage.setItem('token', res.token);
            set({ user: res.user, token: res.token, isLoggedIn: true, loading: false });
        } catch (err: any) {
            set({ loading: false });
            throw err;
        }
    },

    logout: () => {
        localStorage.removeItem('token');
        set({ user: null, token: null, isLoggedIn: false });
    },

    fetchUser: async () => {
        if (!get().token) return;
        try {
            const res: any = await api.get('/auth/me');
            set({ user: res.user, isLoggedIn: true });
        } catch {
            get().logout();
        }
    },

    updateProfile: async (data) => {
        await api.put('/auth/profile', data);
        get().fetchUser();
    },
}));
