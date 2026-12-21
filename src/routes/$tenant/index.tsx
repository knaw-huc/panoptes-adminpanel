import { createFileRoute } from '@tanstack/react-router'
import {useContext} from "react";
import {TenantContext} from "../../context/TenantContext.ts";
import {Paper, Stack, Text, Title} from "@mantine/core";

export const Route = createFileRoute('/$tenant/')({

    component: RouteComponent,
})


function RouteComponent() {
    const tenant = useContext(TenantContext)


    return (
        <Stack gap="md">
            <Title order={2}>Tenant: {tenant.name}</Title>
            <Paper withBorder radius="md" p="lg" maw={480}>
                <Text size="sm" c="dimmed">Domain</Text>
                <Text fw={500}>{tenant.domain}</Text>
            </Paper>
        </Stack>
    )
}