import {createFileRoute, Link,} from '@tanstack/react-router'
import {getTenantUrl} from "../../../config.ts";
import type {Tenant} from "../../../types/tenants.ts";
import {fetchAuthenticated} from "../../../auth.ts";
import type {Dataset} from "../../../types/datasets.ts";
import {responseErrorMessage} from "../../../notifications.ts";
import {Badge, Button, Card, Group, Paper, Stack, Text, Title} from "@mantine/core";



interface LoaderData {
    datasets: Dataset[]
    tenant: Tenant
}

export const Route = createFileRoute('/$tenant/datasets/')({
    loader: async ({context}): Promise<LoaderData> => {
        const tenant = context.tenant
        console.log(context)
        const res = await fetchAuthenticated(`${getTenantUrl(tenant)}/api/datasets`)
        if (!res.ok) {
            throw new Error(`Could not load the datasets for "${tenant.name}": ${await responseErrorMessage(res)}`)
        }
        return {datasets: await res.json() as Dataset[], tenant: tenant}
    },
    component: RouteComponent,
})

function RouteComponent() {

    const {datasets, tenant}  = Route.useLoaderData()

    return (
        <Stack gap="md">
            <Group justify="space-between">
                <Title order={2}>Datasets</Title>
                <Text c="dimmed" size="sm">{datasets.length === 1 ? "1 dataset" : `${datasets.length} datasets`}</Text>
            </Group>

            {datasets.length === 0 && (
                <Paper withBorder radius="md" p="xl">
                    <Stack gap="md">
                        <Text c="dimmed">This tenant has no datasets yet.</Text>
                        <Link to="/$tenant/new_dataset" params={{tenant: tenant.name}}>
                            <Button w="fit-content">
                                Add the first dataset
                            </Button>
                        </Link>
                    </Stack>
                </Paper>
            )}

            {datasets.map((dataset) => (
                <Link key={dataset.name} to="/$tenant/datasets/$dataset" params={{tenant: tenant.name, dataset: dataset.name}}>
                    <Card withBorder radius="md" padding="lg">
                        <Group justify="space-between" align="flex-start">
                            <div>
                                <Text fw={600} size="lg">{dataset.name}</Text>
                                {dataset.data_configuration.id_property && (
                                    <Text size="sm" c="dimmed" mt={4}>id property: {dataset.data_configuration.id_property}</Text>
                                )}
                                {dataset.data_configuration.base_url && (
                                    <Text size="sm" c="dimmed">base url: {dataset.data_configuration.base_url}</Text>
                                )}
                            </div>
                            <Badge variant="light" size="sm">{dataset.data_type}</Badge>
                        </Group>
                    </Card>
                </Link>
            ))}
        </Stack>
    )
}
