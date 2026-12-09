import {createFileRoute, Link} from '@tanstack/react-router'
import {fetchAuthenticated} from "../auth.ts";
import {getBaseUrl} from "../config.ts";
import {responseErrorMessage} from "../notifications.ts";
import {useQuery} from "@tanstack/react-query";
import {Button, Card, List, Loader, Stack, Text} from "@mantine/core";

export const Route = createFileRoute('/existing-users')({
  component: RouteComponent,
})

function RouteComponent() {
  const {data: users, isLoading, error} = useQuery({
      queryKey: ['users'],
      queryFn: async () => {
          const response = await fetchAuthenticated(`${getBaseUrl()}/api/auth/users`)
          if (!response.ok) throw new Error(await responseErrorMessage(response))
          return response.json() as Promise<string[]>
      }
  })

    if (isLoading) return <Loader size="xl" />
    if (error) return <Text c="red">Could not load the users: {error.message}</Text>

    return (
        <div>
            <Text fw={700} size="xl">Existing users</Text>
            <List>
                {users?.map((username) => (
                    <List.Item key={username}>{username}</List.Item>
                ))}
            </List>

            <Stack gap="sm">
                <Card
                    // withBorder
                    // padding="sm"
                    // radius="xs"
                    component={Link}
                    to="/"
                >
                    <Button size="xs" mt="md">
                        return home

                    </Button>
                </Card>
            </Stack>

        </div>
    )
}
