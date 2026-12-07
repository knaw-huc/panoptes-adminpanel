import {getRouteApi} from "@tanstack/react-router";


const routeApi = getRouteApi('/');

export const SESSION_USER_KEY = "session_user";

function goToLogin(message: string) {
    localStorage.removeItem(SESSION_USER_KEY)
    localStorage.setItem("login_message", message)
    localStorage.setItem("login_redirect", window.location.pathname)

    throw routeApi.redirect({
        to: "/login",
    });
}

export async function fetchAuthenticated(input: RequestInfo | URL, init: RequestInit = {}) {
    const response = await fetch(input, {...init, credentials: 'include'});

    if (response.status === 401) {
        goToLogin("Your session has expired. Please log in again.");
    }

    return response;
}
