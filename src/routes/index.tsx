import {createFileRoute, Link, redirect} from '@tanstack/react-router'
import {getBaseUrl} from "../config.ts";
import type {TenantsResponse} from "../types/tenants.ts";
import {fetchAuthenticated} from "../auth.ts";
import {Anchor, Button, Paper, Table, Text} from "@mantine/core";
import {IconPlus, IconTrash} from "@tabler/icons-react";
import PageHeader from "../components/PageHeader.tsx";
import type {AuthContext} from "../context/AuthContext.ts";

export const Route = createFileRoute('/')({
    loader: async (): Promise<TenantsResponse> => {
        const res = await fetchAuthenticated(`${getBaseUrl()}/api/admin/tenants`)
        return res.json()
    },
    component: RouteComponent,
    beforeLoad: ({ context }: { context: AuthContext, location: Location }) => {
        if (!context.auth.isAuthenticated) {
            throw redirect({ to: '/login' });
        }
    }
})

function RouteComponent() {
    const {tenants} = Route.useLoaderData();

    return (
        <>
            <PageHeader
                title="Tenants"
                description="Each tenant is a search portal on its own domain, with its own datasets."
                actions={<Button component={Link} to="/create-tenant"
                                 leftSection={<IconPlus size={16}/>}>Create tenant</Button>} />;
            {tenants.length === 0 ? (
                <Paper>
                    <Text>No tenants yet. Create one to start configuring datasets.</Text>
                </Paper>
            ) : (
                <Paper p={0}>
                    <Table.ScrollContainer minWidth={480} type="native">
                    <Table highlightOnHover verticalSpacing="sm" horizontalSpacing="lg">
                        <Table.Thead>
                            <Table.Tr>
                                <Table.Th>Name</Table.Th>
                                <Table.Th>Domain</Table.Th>
                                <Table.Th>Actions</Table.Th>
                            </Table.Tr>
                        </Table.Thead>
                        <Table.Tbody>
                            {tenants.map((tenant) => (
                                <Table.Tr key={tenant._id}>
                                    <Table.Td>
                                        <Anchor renderRoot={(props) => <Link {...props} to="/$tenant" params={{tenant: tenant.name}}/>} fw={600}>
                                            {tenant.name}
                                        </Anchor>
                                    </Table.Td>
                                    <Table.Td c="dimmed">{tenant.domain}</Table.Td>
                                    <Table.Td>
                                        <IconTrash aria-label='Delete tenant' onClick={() => {

                                        }}/>
                                    </Table.Td>
                                </Table.Tr>
                            ))}
                        </Table.Tbody>
                    </Table>
                    </Table.ScrollContainer>
                </Paper>
            )}
        </>
    );
}
