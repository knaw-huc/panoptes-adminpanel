import {createFileRoute} from '@tanstack/react-router'
import {useForm} from '@tanstack/react-form'
import {SettingsForm} from "../../components/SettingsForm.tsx";
import type {DatasetFormValues} from "../../types/datasets.ts";
import {getBaseUrl} from "../../config.ts";
import {fetchAuthenticated} from "../../auth.ts";
import {useContext} from "react";
import {TenantContext} from "../../context/TenantContext.ts";
import {notifications} from "@mantine/notifications";
import PageHeader from "../../components/PageHeader.tsx";
export const Route = createFileRoute('/$tenant/new_dataset')({
    component: RouteComponent,
})

function RouteComponent() {

    const tenant = useContext(TenantContext)

    const form = useForm<DatasetFormValues, undefined, undefined, undefined, undefined, undefined, undefined, undefined, undefined, undefined, undefined, undefined>({
        defaultValues: {
            name: '',
            tenant_name: '',
            data_type: '',
            detail_id: '',
            es_index: '',
            s3: false,
            authentication_option: false,
            data_configuration: {
                id_property: '',
                base_url: '',
                s3_endpoint: '',
                s3_key_id: '',
                s3_secret: '',
                auth: {
                    username: '',
                    password: '',
                },
            },
            metadata: {}
        } satisfies DatasetFormValues,
        onSubmit: async ({value}) => {
            const payload = {
                name: value.name,
                tenant_name: value.tenant_name,
                data_type: value.data_type,
                detail_id: value.detail_id,
                data_configuration: value.data_configuration,
                es_index: value.es_index,
                metadata: value.metadata,
            }

            try {
                const response = await fetchAuthenticated(`${getBaseUrl()}/api/admin/tenants/${encodeURIComponent(tenant.name)}/datasets`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify(payload),
                });
                if (!response.ok) {
                    throw new Error('Failed to save dataset');
                }
                notifications.show({
                    title: "Dataset created",
                    message: `Dataset '${value.name}' was created successfully.`,
                    color: "green",
                    position: "top-right"
                });
            } catch (error) {
                notifications.show({
                    title: "Dataset not created",
                    message: `An error occurred while creating dataset: ${error}`,
                    color: "red",
                    position: "top-right"
                });
            }
        }
    })

    return (<>
        <PageHeader title="Add dataset" description={`Adds a dataset to ${tenant.name}. Configure its facets and properties after saving.`}/>
        <SettingsForm form={form}/>
    </>);
}
