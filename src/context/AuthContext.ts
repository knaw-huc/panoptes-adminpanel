import {createContext} from "react";

export interface AuthState {
    userName: string | null;
    isAuthenticated: boolean;
    login: (userName: string, password: string) => Promise<void>;
    logout: () => Promise<void>;
}

const AuthContext = createContext<AuthState | null>(null);

export default AuthContext;
