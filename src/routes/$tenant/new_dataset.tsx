import {createFileRoute} from '@tanstack/react-router'
import {useForm} from '@tanstack/react-form'
import {SettingsForm} from "../../components/SettingsForm.tsx";
import type {DatasetFormValues} from "../../types/datasets.ts";
import {getTenantUrl} from "../../config.ts";
import {useContext} from "react";
import {TenantContext} from "../../context/TenantContext.ts";
import {fetchAuthenticated} from "../../auth.ts";
import {actionErrorNotification, saveResponseNotification} from "../../notifications.ts";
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
                const response = await fetchAuthenticated(`${getTenantUrl(tenant)}/api/admin/datasets`,{
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify(payload),
                })
                await saveResponseNotification(response, `Dataset "${value.name}" has been created.`)
            } catch (error) {
                actionErrorNotification(error)
            }
        }
    })

    return (
        <SettingsForm form={form}/>
    )
}
