import * as React from 'react'
import {Link, Outlet, createRootRouteWithContext, useRouter} from '@tanstack/react-router'
import type {QueryClient} from "@tanstack/react-query";
import type {Tenant} from "../types/tenants.ts";
import {Button, Container, Group, Paper, Stack, Text, Title} from "@mantine/core";

interface RouterContext {
    queryClient: QueryClient,
    tenant: Tenant
}

export const Route = createRootRouteWithContext<RouterContext>()({
  component: RootComponent,

    errorComponent: ({error, reset}) => {
        const router = useRouter()
        const message = error instanceof Error ? error.message : String(error)
        const unreachable = /failed to fetch|networkerror|load failed/i.test(message)

        return (
            <Container size={600} my={40}>
                <Paper withBorder p="xl" radius="md">
                    <Stack>
                        <Title order={2} c="red">Something went wrong</Title>
                        <Text>
                            {message}
                            {unreachable && " — could not reach the backend. Check that it is running and the domain is configured."}
                        </Text>
                        <Group>
                            <Button onClick={async () => {
                                await router.invalidate(); reset();
                            }}>Try again</Button>
                            <Button component={Link} to="/" variant="default">Home</Button>
                        </Group>
                    </Stack>
                </Paper>
            </Container>
        )
    }
})

function RootComponent() {
  return (
    <React.Fragment>
      <Outlet />
    </React.Fragment>
  )
}