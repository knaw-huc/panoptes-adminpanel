import {createFileRoute, Link} from '@tanstack/react-router'
import {useForm} from "@tanstack/react-form";
import {Button, Card, Container, Paper, Stack, TextInput, Title} from "@mantine/core";
import {fetchAuthenticated} from "../auth.ts";
import {getBaseUrl} from "../config.ts";
import {actionErrorNotification, saveResponseNotification} from "../notifications.ts";

const DOMAIN_RE = /^(?=.{1,253}$)(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+(?:[a-z]{2,63}|xn--[a-z0-9-]{1,59})$/i;
const NAME_RE = /^[a-z_-]*$/;

export interface TenantValues {
    name: string
    domain: string
}

export const Route = createFileRoute('/create-tenant')({
    component: RouteComponent,
})

function RouteComponent() {
    const form = useForm({
            defaultValues: {
                name: '',
                domain: '',
            } satisfies TenantValues,
            onSubmit: async ({value}) => {
                const payload = {
                    name: value.name,
                    domain: value.domain
                }

                try {
                    const response = await fetchAuthenticated(`${getBaseUrl()}/api/admin/tenants`, {
                        method: 'POST',
                        headers: {
                            'Content-Type': 'application/json'
                        },
                        body: JSON.stringify(payload),
                    })

                    await saveResponseNotification(response, `Tenant "${value.name}" has been created.`)
                } catch (error) {
                    actionErrorNotification(error)
                }
            }
        }
    )
    return (
        <Container size={600} my="lg">
            <Paper bd="1px solid var(--mantine-color-gray-5)" p="md" radius="xl">
                <form onSubmit={(e) => {
                    e.preventDefault();
                    e.stopPropagation()
                    form.handleSubmit()
                }}
                >
                    <Stack gap="sm">
                        <Title order={1} size="xl">
                            Create a new tenant:
                        </Title>
                        {/*tenant name*/}
                        {/*<form.Field*/}
                        {/*    name="name"*/}
                        {/*    children={(field) => (*/}
                        {/*        <TextInput*/}
                        {/*            label="tenant name"*/}
                        {/*            required*/}
                        {/*            value={field.state.value}*/}
                        {/*            onChange={(e) => field.handleChange(e.target.value)}*/}
                        {/*        />*/}
                        {/*    )}*/}
                        {/*/>*/}

                        <form.Field
                            name="name"
                            validators={{
                                onChange: ({value}) =>
                                    !NAME_RE.test(value) ? 'only lowercase, underscores and hyphens allowed'
                                                : undefined
                            }}
                            children={(field) => (
                                <TextInput
                                    label="tenant name (only lowercase, underscores and hyphens allowed)"
                                    required
                                    value={field.state.value ?? ''}
                                    error={field.state.meta.errors.join(',')}
                                    onChange={(e) => {
                                        field.handleChange(e.target.value);
                                    }}
                                />
                            )}
                        />

                        {/*<form.Field*/}
                        {/*    name="domain"*/}
                        {/*    children={(field) => (*/}
                        {/*        <TextInput*/}
                        {/*            label="tenant domain"*/}
                        {/*            required*/}
                        {/*            value={field.state.value}*/}
                        {/*            onChange={(e) => field.handleChange(e.target.value)}*/}
                        {/*        />*/}
                        {/*    )}/>*/}
                        <form.Field
                            name="domain"
                            validators={{
                                onChange: ({value}) =>
                                    !DOMAIN_RE.test(value) ? 'only lowercase and dots allowed'
                                                : undefined
                            }}
                            children={(field) => (
                                <TextInput
                                    label="tenant domain (only lowercase and dots allowed)"
                                    required
                                    value={field.state.value ?? ''}
                                    error={field.state.meta.errors.join(',')}
                                    onChange={(e) => {
                                        field.handleChange(e.target.value);
                                    }}
                                />
                            )}
                        />
                        <Button type="submit" mt="md">
                            Save
                        </Button>
                    </Stack>
                </form>
            </Paper>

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

        </Container>

    )
}
