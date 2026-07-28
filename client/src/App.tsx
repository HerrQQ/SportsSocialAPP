import { useEffect } from 'react';
import { useAuthStore } from './store/authStore';
import AppRouter from './AppRouter';

export default function App() {
    const { fetchUser, token } = useAuthStore();

    useEffect(() => {
        if (token) fetchUser();
    }, []);

    return <AppRouter />;
}
