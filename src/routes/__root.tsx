import {Outlet, createRootRouteWithContext, useMatchRoute} from '@tanstack/react-router'
import type {QueryClient} from "@tanstack/react-query";
import type {Tenant} from "../types/tenants.ts";
import AppLayout from "../components/AppLayout.tsx";
import type {AuthState} from "../context/AuthContext.ts";

interface RouterContext {
    queryClient: QueryClient,
    tenant: Tenant,
    auth: AuthState,
}

export const Route = createRootRouteWithContext<RouterContext>()({
  component: RootComponent
});

function RootComponent() {
  const matchRoute = useMatchRoute()

  if (matchRoute({to: '/login'})) {
    return <Outlet />
  }

  return (
    <AppLayout>
      <Outlet />
    </AppLayout>
  );
}
