import {createFileRoute, Link, useParams, useRouter} from '@tanstack/react-router'
import {useForm} from "@tanstack/react-form";
import {fetchAuthenticated} from "../../auth.ts";
import {useEffect} from "react";
import {Button, Group, Paper, Stack, TextInput} from "@mantine/core";
import {useQueryClient} from "@tanstack/react-query";
import {saveResponseNotification} from "../../notifications.ts";
import {getBaseUrl} from "../../config.ts";
import PageHeader from "../../components/PageHeader.tsx";

export const Route = createFileRoute('/$tenant/edit-tenant')({
  component: RouteComponent,
})

export interface TenantValues {
    name: string
    domain: string
}

function RouteComponent() {

    const params = useParams({from: '/$tenant/edit-tenant'});
    const tenant = params.tenant;
    const router = useRouter();
    const queryClient = useQueryClient();

    console.log('logging tenant........', tenant);

    const form = useForm({
        defaultValues: {
            name: '',
            domain: '',
        } satisfies TenantValues,
        onSubmit: async ({value}) => {
            console.log('sending payload to backend..', JSON.stringify(value, null, 2));

            const payload = {
                name: value.name,
                domain: value.domain
            };

            try {
                console.log('loggimg the valiue...', value);
                const response = await fetchAuthenticated(`${getBaseUrl()}/api/admin/tenants/${encodeURIComponent(tenant)}`, {
                    method:'PUT',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify(payload)
                });
                saveResponseNotification(response, "Your changes to the tenant have been saved.");
                if(!response.ok) {
                    throw new Error('failed to save tenant');
                }
                // Show the new domain everywhere, including the tenant switcher
                await queryClient.invalidateQueries({queryKey: ['tenants']});
                await router.invalidate();
                const result = await response.json();
                console.log('result', result);
            } catch (error) {
                console.log('error', error);
            }
        }

    })

    useEffect(() => {
        if (!tenant) {
            return console.log('no tenant');
        }

        async function getTenant() {
            try {
                const response = await fetchAuthenticated(`${getBaseUrl()}/api/admin/tenants/${encodeURIComponent(tenant)}`)
                if (!response.ok) {
                    throw new Error('tenant not found');
                }
                const currentTenant: TenantValues = await response.json();
                form.setFieldValue('name', currentTenant.name);
                form.setFieldValue('domain', currentTenant.domain);
            }
            catch(error) {
                console.error('error loading tenant', error);
            }
        }
        getTenant();
    }, [tenant, form]);

  return (

      <>
          <PageHeader title="Edit tenant"/>
          <Paper maw={560}>
              <form onSubmit={(e) => {
                  e.preventDefault();
                  e.stopPropagation()
                  form.handleSubmit()
              }}>
                  <Stack gap="md">
                      <form.Field
                          name="name"
                          children={(field) => (
                              <TextInput
                                  label="Name"
                                  description="The name is also the name of the tenant's database, so it cannot be changed."
                                  readOnly
                                  variant="filled"
                                  value={field.state.value ?? ''}
                              />
                          )}
                      />

                      <form.Field
                          name="domain"
                          validators={{
                              onChange: ({value}) =>
                                  !/^[a-z.]*$/.test(value)
                              // ? 'only lowercase and dots allowed'
                              // : undefined
                          }}
                          children={(field) => (
                              <TextInput
                                  label="Domain"
                                  description="Lowercase letters and dots only."
                                  required
                                  value={field.state.value ?? ''}
                                  error={field.state.meta.errors.join(',')}
                                  onChange={(e) => {
                                      const newValue = e.target.value;

                                      if (/^[a-z.]*$/.test(newValue)) {
                                          field.handleChange(newValue)}}}
                              />
                          )}
                      />

                      <Group>
                          <Button type="submit">Save changes</Button>
                          <Button renderRoot={(props) => <Link {...props} to="/$tenant" params={{tenant}}/>} variant="default">Cancel</Button>
                      </Group>
                  </Stack>
              </form>
          </Paper>
      </>
  )
}
