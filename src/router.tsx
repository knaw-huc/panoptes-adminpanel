import {createRouter} from "@tanstack/react-router";
import {routeTree} from "./routeTree.gen.ts";
import {QueryClient} from "@tanstack/react-query";

export const queryClient = new QueryClient();
export function getRouter() {
    return createRouter({
        routeTree,
        context: {
            queryClient: queryClient,
            tenant: undefined!,
            auth: undefined!,
        },
        defaultPreload: 'intent',
        defaultStaleTime: 5000,
        scrollRestoration: true,
    });
}

declare module '@tanstack/react-router' {
    interface Register {
        router: ReturnType<typeof getRouter>
    }
}

