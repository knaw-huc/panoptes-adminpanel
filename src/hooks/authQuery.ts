import {isRedirect, useNavigate} from "@tanstack/react-router";
import {useEffect} from "react";

/** React Query types this as Error; a redirect is actually a Response, hence no message. */
export const noRetryOnRedirect = (failureCount: number, error: Error) =>
    !isRedirect(error) && failureCount < 3

/** Navigates to the login page when a query failed because the session expired. */
export function useRedirectToLogin(error: unknown) {
    const navigate = useNavigate()

    useEffect(() => {
        if (isRedirect(error)) {
            navigate({to: "/login"})
        }
    }, [error, navigate])
}