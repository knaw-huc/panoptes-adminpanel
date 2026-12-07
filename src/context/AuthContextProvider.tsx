import {getBaseUrl} from "../config.ts";
import AuthContext from "./AuthContext.ts";
import {type ReactNode, useCallback, useContext, useState} from "react";
import {flushSync} from "react-dom";
import {SESSION_USER_KEY} from "../auth.ts";

// The session cookie is HttpOnly, so it can't be read here. We remember who logged in instead;
// fetchAuthenticated clears this when the backend answers 401 (session expired or missing).
const AuthProvider = ({children}: { children: ReactNode }) => {
    const [userName, setUserName] = useState<string | null>(() => localStorage.getItem(SESSION_USER_KEY));

    const login = useCallback(async (username: string, password: string) => {
        const data = new FormData();

        data.append("username", username);
        data.append("password", password);

        const response = await fetch(`${getBaseUrl()}/api/auth/login`, {
            method: 'POST',
            body: data,
            credentials: 'include'
        });
        if (!response.ok) {
            throw new Error("Unable to login");
        }

        localStorage.setItem(SESSION_USER_KEY, username);

        flushSync(() => {
            setUserName(username);
        });
    }, []);

    const logout = useCallback(async () => {
        await fetch(`${getBaseUrl()}/api/auth/logout`, {
            method: 'POST',
            credentials: 'include'
        });
        localStorage.removeItem(SESSION_USER_KEY);
        localStorage.setItem("login_message", "You are logged out.");
        flushSync(() => {
            setUserName(null);
        });
    }, []);

    return (
        <AuthContext.Provider value={{ userName, isAuthenticated: !!userName, login, logout }}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const ctx = useContext(AuthContext);
    if (!ctx) {
        throw new Error('useAuth must be used within AuthProvider');
    }
    return ctx;
}

export default AuthProvider;
