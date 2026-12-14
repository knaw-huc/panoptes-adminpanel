import {createFileRoute, Link} from '@tanstack/react-router'
import {useForm} from "@tanstack/react-form";
import {Button, Card, Container, Paper, Stack, TextInput, Title} from "@mantine/core";
import {fetchAuthenticated} from "../auth.ts";
import {getBaseUrl, isValidHostname, NAME_RE} from "../config.ts";
import {actionErrorNotification, saveResponseNotification} from "../notifications.ts";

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
                }}>
                    <Stack gap="sm">
                        <Title order={1} size="xl">
                            Create a new tenant:
                        </Title>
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
                        <form.Field
                            name="domain"
                            validators={{
                                onChange: ({value}) =>
                                    !isValidHostname(value) ? 'enter a valid lowercase hostname' : undefined
                            }}
                            children={(field) => (
                                <TextInput
                                    label="tenant domain (lowercase hostname)"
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
                <Card component={Link} to="/">
                    <Button size="xs" mt="md">
                        return home
                    </Button>
                </Card>
            </Stack>
        </Container>
    )
}
