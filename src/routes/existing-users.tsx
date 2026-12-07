import {createFileRoute, Link} from '@tanstack/react-router'
import {fetchAuthenticated} from "../auth.ts";
import {getBaseUrl} from "../config.ts";
import {useQuery} from "@tanstack/react-query";
import {Alert, Button, Loader, Paper, Table} from "@mantine/core";
import {IconPlus} from "@tabler/icons-react";
import PageHeader from "../components/PageHeader.tsx";

export const Route = createFileRoute('/existing-users')({
  component: RouteComponent,
});

function RouteComponent() {
  const {data: users, isLoading, error} = useQuery({
      queryKey: ['users'],
      queryFn: async () => {
          const response = await fetchAuthenticated(`${getBaseUrl()}/api/auth/users`);
          if (!response.ok) {
              throw new Error('failed to fetch users.');
          }
          return response.json();
      }
  })

    return (
        <>
            <PageHeader
                title="Admin users"
                description="People who can sign in to this panel."
                actions={<Button component={Link}
                                 to="/create-user" leftSection={<IconPlus size={16}/>}>Create user</Button>} />
            {isLoading && <Loader size="sm"/>}
            {error && <Alert color="red" title="Could not load users">Reload the page to try again.</Alert>}
            {users && (
                <Paper p={0}>
                    <Table verticalSpacing="sm" horizontalSpacing="lg">
                        <Table.Thead>
                            <Table.Tr><Table.Th>Username</Table.Th></Table.Tr>
                        </Table.Thead>
                        <Table.Tbody>
                            {users.map((username: string) => (
                                <Table.Tr key={username}><Table.Td>{username}</Table.Td></Table.Tr>
                            ))}
                        </Table.Tbody>
                    </Table>
                </Paper>
            )}
        </>
    );
}
