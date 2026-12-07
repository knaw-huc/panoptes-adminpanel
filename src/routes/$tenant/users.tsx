import { createFileRoute } from '@tanstack/react-router'
import {Paper, Text} from "@mantine/core";
import PageHeader from "../../components/PageHeader.tsx";

export const Route = createFileRoute('/$tenant/users')({
  component: RouteComponent,
})

function RouteComponent() {
  return <>
    <PageHeader title="Users"/>
    <Paper>
      <Text c="dimmed">Users per tenant are not available yet. Admin users are managed under Admin users.</Text>
    </Paper>
  </>
}
