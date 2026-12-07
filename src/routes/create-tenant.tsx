import {createFileRoute, Link} from '@tanstack/react-router'
import {useForm} from "@tanstack/react-form";
import {Alert, Button, Group, Paper, Stack, TextInput} from "@mantine/core";
import {useMutation, useQueryClient} from "@tanstack/react-query";
import {fetchAuthenticated} from "../auth.ts";
import {getBaseUrl} from "../config.ts";
import {applyGenericError, applyServerErrors, errorToMessage, HttpError} from "../error/errorHandling.ts";
import PageHeader from "../components/PageHeader.tsx";

// Regular expressions for domain name and tenant name
const DOMAIN_RE = /^(?=.{1,253}$)(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+(?:[a-z]{2,63}|xn--[a-z0-9-]{1,59})$/i;
const NAME_RE = /^[a-z_-]*$/;

export interface TenantValues {
    name: string
    domain: string
}

// Mutation function for creating a tenant - https://tanstack.com/query/latest/docs/framework/react/guides/mutations
async function createTenant(payload: TenantValues) {
    const response = await fetchAuthenticated(`${getBaseUrl()}/api/admin/tenants`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(payload)
    });

    if (!response.ok) {
        throw new HttpError(response.status, await response.text());
    }

    return response.json();
}

// eslint-disable-next-line react-refresh/only-export-components
const CreateTenantComponent = () => {
    const queryClient = useQueryClient();
    const mutation = useMutation({
        mutationFn: createTenant,
        // Refresh the tenant switcher in the header
        onSuccess: () => queryClient.invalidateQueries({queryKey: ['tenants']}),
    });
    const form = useForm({
            defaultValues: {
                name: '',
                domain: '',
            } satisfies TenantValues,

            onSubmit: async ({value, formApi}) => {
                // Clear the error map, and especially the onServer bound errors
                formApi.setErrorMap({ onServer: undefined });

                // Do the mutation attempt
                try {
                   await mutation.mutateAsync(value);
                } catch (error) {
                    console.error(error);
                    // Handle error cases
                    if (error instanceof HttpError) {
                        applyServerErrors(formApi, 'onServer', error);
                    } else {
                        applyGenericError(formApi, 'onServer');
                    }
                }
            }
        }
    )

    return (
        <>
            <PageHeader title="Create tenant"/>
            <Paper maw={560}>
                <form onSubmit={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    form.handleSubmit();
                }}>
                    <Stack gap="md">
                        {/*
                          In general, Tanstack Forms handles errors pretty strangely.
                          The authors of Tanstack even admit to this:
                          -  https://github.com/TanStack/form/discussions/2107

                          They want to backport a V2 solution to V1, but the status is unclear yet.
                          - https://github.com/TanStack/form/issues/2188

                          So...one way forward would be to lift out more related to error handling. This might make
                          future refactorings in other components easier too.
                        */}
                        <form.Subscribe selector={(s) => s.errors}>
                            {(errors) => errors.length > 0 &&
                                <Alert color='red' title='Could not create tenant'>
                                {errors.map(errorToMessage).join(',')}
                            </Alert>}
                        </form.Subscribe>

                        {/* Perhaps we might use errors.length here too? I'm not sure currently */}
                        {mutation.isSuccess && <Alert color='green' title='Tenant created'>
                            <Link to="/$tenant" params={{tenant: mutation.data.name}}>Open {mutation.data.name}</Link> to add datasets.
                        </Alert>}

                        <form.Field
                            name="name"
                            validators={{
                                onChange: ({value}) =>
                                    !NAME_RE.test(value) ? 'Only lowercase, underscores and hyphens allowed' : undefined
                            }}
                            children={(field) => (
                                <TextInput
                                    label="Name"
                                    description="Lowercase letters, underscores and hyphens. Also the name of its database, so it cannot be changed later."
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
                                    !DOMAIN_RE.test(value) ? 'Invalid domain name' : undefined
                            }}
                            children={(field) => (
                                <TextInput
                                    label="Domain"
                                    description="The domain the tenant's search portal is served on, e.g. search.example.org"
                                    required
                                    value={field.state.value ?? ''}
                                    error={field.state.meta.errors.join(',')}
                                    onChange={(e) => {
                                        field.handleChange(e.target.value);
                                    }}
                                />
                            )}
                        />

                        <form.Subscribe selector={(s) => s.canSubmit}>
                            {(canSubmit) =>
                                (<Group><Button type="submit" disabled={!canSubmit}>Create tenant</Button></Group>)}
                        </form.Subscribe>
                    </Stack>
                </form>
            </Paper>
        </>
    )
}

export const Route = createFileRoute('/create-tenant')({
    component: CreateTenantComponent
});