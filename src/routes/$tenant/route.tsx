import {Outlet, createFileRoute, redirect} from '@tanstack/react-router'
import {getBaseUrl} from "../../config.ts";
import type {Tenant} from "../../types/tenants.ts";
import {TenantContext} from "../../context/TenantContext.ts";
import {fetchAuthenticated} from "../../auth.ts";
import {Alert} from "@mantine/core";
import type {Dataset} from "../../types/datasets.ts";

export const Route = createFileRoute('/$tenant') ({
    beforeLoad: async ({context: {queryClient, auth}, params: {tenant}}) => {

        if (!auth.isAuthenticated) {
            throw redirect({ to: '/login', search: { redirect: location.href } });
        }

        const res = await fetchAuthenticated(`${getBaseUrl()}/api/admin/tenants`);
        const tenants = (await res.json()).tenants as Tenant[];
        const tenantObj: Tenant | undefined = tenants.find(t => t.name === tenant);
        if (!tenantObj) {
            throw new Error(`Tenant '${tenant}' not found`);
        }

        let domainError = false;
        let datasets: Dataset[] = [];

        try {
            datasets = await queryClient.ensureQueryData({
                queryKey: ['datasets', tenantObj.name],
                queryFn: async () => {
                    const datasetsResponse = await fetchAuthenticated(`${getBaseUrl()}/api/admin/tenants/${encodeURIComponent(tenantObj.name)}/datasets`)
                    if (!datasetsResponse.ok) {
                        throw new Error('Failed to fetch datasets')
                    }
                    return (await datasetsResponse.json()).datasets as Dataset[]

                },
                retry: false,
                staleTime: 1000 * 60 * 5
            });
        } catch (err) {
            domainError = true
            datasets = []
            console.log(err)
        }

        return {
            tenant: tenantObj,
            tenants,
            datasets,
            domainError
        };
    },

    loader: async ({context}) => ({
        tenants: context.tenants,
        tenant: context.tenant,
        datasets: context.datasets,
        domainError: context.domainError,
    }),
    component: RouteComponent,
})

function RouteComponent() {
    const {tenant, domainError} = Route.useLoaderData()

    return (
        <TenantContext value={tenant}>
            {domainError && (
                <Alert variant="light" color="yellow" title="Could not load datasets" mb="lg">
                    The datasets of <strong>{tenant.name}</strong> could not be loaded. Reload the page to try again.
                </Alert>
            )}
            <Outlet />
        </TenantContext>
    )
}
