import {createFileRoute, Link,} from '@tanstack/react-router'
import {getBaseUrl} from "../../../config.ts";
import type {Tenant} from "../../../types/tenants.ts";
import {fetchAuthenticated} from "../../../auth.ts";
import type {Dataset} from "../../../types/datasets.ts";
import {Anchor, Button, Paper, Table, Text} from "@mantine/core";
import {IconPlus} from "@tabler/icons-react";
import PageHeader from "../../../components/PageHeader.tsx";

interface LoaderData {
    datasets: Dataset[]
    tenant: Tenant
}

export const Route = createFileRoute('/$tenant/datasets/')({
    loader: async ({context}): Promise<LoaderData> => {
        const tenant = context.tenant
        console.log(context)
        const res = await fetchAuthenticated(`${getBaseUrl()}/api/admin/tenants/${encodeURIComponent(tenant.name)}/datasets`)
        return {datasets: (await res.json()).datasets as Dataset[], tenant: tenant}
    },
    component: RouteComponent,
})

function RouteComponent() {

    const {datasets, tenant}  = Route.useLoaderData()

    return (
        <>
            <PageHeader title="Datasets"
                        actions={<Button renderRoot={(props) =>
                                    <Link {...props} to="/$tenant/new_dataset" params={{tenant: tenant.name}}/>}
                                                     leftSection={<IconPlus size={16}/>}>Add dataset</Button>} />
            {datasets.length === 0 ? (
                <Paper>
                    <Text>{tenant.name} has no datasets yet. Add one to make it searchable.</Text>
                </Paper>
            ) : (
                <Paper p={0}>
                    <Table.ScrollContainer minWidth={480} type="native">
                    <Table highlightOnHover verticalSpacing="sm" horizontalSpacing="lg">
                        <Table.Thead>
                            <Table.Tr>
                                <Table.Th>Name</Table.Th>
                                <Table.Th>Data type</Table.Th>
                                <Table.Th>ES index</Table.Th>
                            </Table.Tr>
                        </Table.Thead>
                        <Table.Tbody>
                            {datasets.map((dataset) => (
                                <Table.Tr key={dataset.name}>
                                    <Table.Td>
                                        <Anchor renderRoot={(props) => <Link {...props} to="/$tenant/datasets/$dataset" params={{tenant: tenant.name, dataset: dataset.name}}/>} fw={600}>
                                            {dataset.name}
                                        </Anchor>
                                    </Table.Td>
                                    <Table.Td>{dataset.data_type}</Table.Td>
                                    <Table.Td c="dimmed">{dataset.es_index}</Table.Td>
                                </Table.Tr>
                            ))}
                        </Table.Tbody>
                    </Table>
                    </Table.ScrollContainer>
                </Paper>
            )}
        </>
    )
}
