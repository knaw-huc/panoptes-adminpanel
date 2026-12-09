import {createFileRoute, Link} from '@tanstack/react-router'
import {getBaseUrl} from "../config.ts";
import type {TenantsResponse} from "../types/tenants.ts";
import {fetchAuthenticated} from "../auth.ts";
import {responseErrorMessage} from "../notifications.ts";
import {Button, Card, Group, Stack, Title, Text} from "@mantine/core";

export const Route = createFileRoute('/')({
    loader: async (): Promise<TenantsResponse> => {
        const res = await fetchAuthenticated(`${getBaseUrl()}/api/admin/tenants`)
        if (!res.ok) {
            throw new Error(`Could not load the tenants: ${await responseErrorMessage(res)}`)
        }
        return res.json()
    },
    component: RouteComponent,
})

function RouteComponent() {

    const {tenants} = Route.useLoaderData()

    return (
        <Stack gap="md">
            <Title order={1}>Home</Title>
            <Title order={2} c="dimmed">
                Datasets:
            </Title>

            <Stack gap="xs">
                {tenants.map((tenant) => (
                    <Link key={tenant._id} to="/$tenant" params={{tenant: tenant.name}}>
                    <Card withBorder padding="md" radius="md">
                        <Group justify="space-between" align="center">
                            <div>
                                <Text fw={600} size="xl">
                                    {tenant.name}
                                </Text>
                                <Text size="sm" c="dimmed">
                                    ID: {tenant._id}
                                </Text>
                            </div>

                            <Button size="md">View</Button>
                        </Group>

                    </Card>
                    </Link>
                ))}
            </Stack>
            {/*new tenant*/}
            <Stack gap="xs">

                <Card
                    withBorder
                    padding="md"
                    radius="md"
                    component={Link}
                    to="/create-tenant"
                >
                    <Group justify="space-between" align="center">
                        <div>
                            <Text fw={600} size="xl">
                                create new tenant
                            </Text>
                        </div>

                        <Button size="md">create new tenant</Button>
                    </Group>

                </Card>
            </Stack>

            {/*new user*/}
            <Stack gap="xs">
                <Card
                    withBorder
                    padding="md"
                    radius="md"
                    component={Link}
                    to="/create-user"
                >
                    <Group justify="space-between" align="center">
                        <div>
                            <Text fw={600} size="xl">
                                create new user
                            </Text>
                        </div>

                        <Button size="md">create new user</Button>
                    </Group>
                </Card>
            </Stack>


            {/*existing users*/}
            <Stack gap="xs">
                <Card
                    withBorder
                    padding="md"
                    radius="md"
                    component={Link}
                    to="/existing-users"
                >
                    <Group justify="space-between" align="center">
                        <div>
                            <Text fw={600} size="xl">
                                view existing users
                            </Text>
                        </div>

                        <Button size="md">view existing users</Button>
                    </Group>
                </Card>
            </Stack>

        </Stack>

    )
}


