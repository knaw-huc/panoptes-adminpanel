import {notifications} from "@mantine/notifications";
import {isRedirect} from "@tanstack/react-router";

export function savedNotification(message: string) {
    notifications.show({
        title: "Saved",
        message: message,
        color: "green",
        position: "top-right"
    })
}

export function errorNotification(message: string) {
    notifications.show({
        title: "Error",
        message: message,
        color: "red",
        position: "top-right"
    })
}

/**
 * Extracts a human readable message from a failed backend response.
 * The backend (FastAPI) reports errors as {"detail": "..."}, or as a list
 * of validation errors for 422 responses.
 */
export async function responseErrorMessage(response: Response): Promise<string> {
    try {
        const body = await response.json()
        const detail = body?.detail
        if (typeof detail === "string" && detail.length > 0) {
            return detail
        }
        if (Array.isArray(detail)) {
            const messages = detail
                .map((error: {msg?: string}) => error?.msg)
                .filter((msg): msg is string => Boolean(msg))
            if (messages.length > 0) {
                return messages.join(", ")
            }
        }
    } catch {
        // response body was not JSON
    }
    return `Request failed with status ${response.status}`
}

export async function saveResponseNotification(response: Response, message: string) {
    if (response.status === 200) {
        savedNotification(message)
    } else {
        const detail = await responseErrorMessage(response)
        console.error(detail)
        errorNotification(detail)
    }
}

/**
 * Handles errors thrown from event handlers (save buttons, form submits).
 * Redirect errors (not logged in / session expired) are only caught by the
 * router inside loaders, so in handlers we navigate to the login page manually.
 */
export function actionErrorNotification(error: unknown) {
    if (isRedirect(error)) {
        window.location.assign("/login")
        return
    }
    console.error(error)
    errorNotification(error instanceof Error && error.message ? error.message : "Something went wrong")
}