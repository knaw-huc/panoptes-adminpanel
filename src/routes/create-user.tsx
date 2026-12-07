import {createFileRoute, Link} from '@tanstack/react-router'
import {useForm} from "@tanstack/react-form";
import {Button, Group, Paper, PasswordInput, Stack, TextInput} from "@mantine/core";
import {fetchAuthenticated} from "../auth.ts";
import {getBaseUrl} from "../config.ts";
import PageHeader from "../components/PageHeader.tsx";

export interface UserValues {
    username: string;
    password_hash: string;
}

export const Route = createFileRoute('/create-user')({
    component: RouteComponent,
});

function RouteComponent() {
    const form = useForm<UserValues>({
            defaultValues: {
                username: '',
                password_hash: '',
            },
            onSubmit: async ({value}) => {
                const payload = {
                    username: value.username,
                    password_hash: value.password_hash
                };

                try {
                    const response = await fetchAuthenticated(`${getBaseUrl()}/api/auth/users`, {
                        method: 'POST',
                        headers: {
                            'Content-Type': 'application/json'
                        },
                        body: JSON.stringify(payload),
                    })

                    if (!response.ok) {
                        throw new Error('......failed to save user......')
                    }

                    const result = await response.json()
                    console.log('succes', result)
                } catch (error) {
                    console.log('error:....', error)
                }
            }
        }
    )

    return (
        <>
            <PageHeader title="Create admin user" description="Admin users can sign in to this panel and manage every tenant."/>
            <Paper maw={480}>
                <form onSubmit={(e) => {
                    e.preventDefault();
                    e.stopPropagation()
                    form.handleSubmit()
                }}>
                    <Stack gap="md">
                        <form.Field
                            name="username"
                            children={(field) => (
                                <TextInput
                                    label="Username"
                                    required
                                    value={field.state.value}
                                    onChange={(e) => field.handleChange(e.target.value)}
                                    />
                                )}
                        />
                        <form.Field
                            name="password_hash"
                            children={(field) => (
                                <PasswordInput
                                    label="Password"
                                    required
                                    value={field.state.value}
                                    onChange={(e) => field.handleChange(e.target.value)}
                                />
                            )}
                        />
                        <Group>
                            <Button type="submit">Create user</Button>
                            <Button component={Link} to="/existing-users" variant="default">Cancel</Button>
                        </Group>
                    </Stack>
                </form>
            </Paper>
        </>
    );
}
