import {createFileRoute, getRouteApi, Link} from '@tanstack/react-router'
import {useContext} from "react";
import {Anchor, Button, Paper, Table} from "@mantine/core";
import {IconPencil} from "@tabler/icons-react";
import {TenantContext} from "../../context/TenantContext.ts";
import PageHeader from "../../components/PageHeader.tsx";

export const Route = createFileRoute('/$tenant/')({
    component: RouteComponent,
});

const tenantRoute = getRouteApi('/$tenant')

function RouteComponent() {
    const tenant = useContext(TenantContext)
    const {datasets} = tenantRoute.useLoaderData()

    return <>
        <PageHeader
            title={tenant.name}
            actions={<Button renderRoot={(props) =>
                <Link {...props} to="/$tenant/edit-tenant" params={{tenant: tenant.name}}/>} variant="default"
                                 leftSection={<IconPencil size={16}/>}>Edit tenant</Button>}
        />
        <Paper p={0} maw={560}>
            <Table variant="vertical" layout="fixed" verticalSpacing="sm" horizontalSpacing="lg">
                <Table.Tbody>
                    <Table.Tr>
                        <Table.Th w={140}>Domain</Table.Th>
                        <Table.Td>{tenant.domain}</Table.Td>
                    </Table.Tr>
                    <Table.Tr>
                        <Table.Th>Datasets</Table.Th>
                        <Table.Td>
                            <Anchor renderRoot={(props) => <Link {...props} to="/$tenant/datasets" params={{tenant: tenant.name}}/>}>
                                {datasets.length === 1 ? "1 dataset" : `${datasets.length} datasets`}
                            </Anchor>
                        </Table.Td>
                    </Table.Tr>
                </Table.Tbody>
            </Table>
        </Paper>
    </>
}
