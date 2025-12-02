import { useContext } from 'react';
import { AuthContext } from './authContextStore';

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        console.warn('useAuth used outside of AuthProvider. Returning fallback values.');
        return {
            isAuthenticated: false,
            user: null,
            loading: false,
            onLogin: () => {},
            onLogout: async () => {},
        };
    }
    return context;
};
