import {createFileRoute, useParams} from '@tanstack/react-router'
// import {DatasetFormValues} from "../../new_dataset.tsx";
import {useForm} from "@tanstack/react-form";
import {useContext, useEffect} from "react";
import { SettingsForm} from "../../../../components/SettingsForm.tsx";
import type {DatasetFormValues} from "../../../../types/datasets.ts";
import {getTenantUrl} from "../../../../config.ts";
import {TenantContext} from "../../../../context/TenantContext.ts";
import {useQuery} from "@tanstack/react-query";
import {fetchAuthenticated} from "../../../../auth.ts";
import {actionErrorNotification, responseErrorMessage, saveResponseNotification} from "../../../../notifications.ts";
import {Alert} from "@mantine/core";
import {noRetryOnRedirect, useRedirectToLogin} from "../../../../hooks/authQuery.ts";
import {isRedirect} from "@tanstack/react-router";

export const Route = createFileRoute('/$tenant/datasets/$dataset/')({
    component: RouteComponent,
})

// eslint-disable-next-line react-refresh/only-export-components
function RouteComponent() {
    const params = useParams({from: '/$tenant/datasets/$dataset'})
    const dataset = params.dataset
    const tenant = useContext(TenantContext)

    console.log('logging ... dataset:', dataset)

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

            // metadata: [{key: '', value: ''}],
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
                const response = await fetchAuthenticated(`${getTenantUrl(tenant)}/api/datasets/${encodeURIComponent(dataset)}`, {
                    method: 'PUT',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify(payload)
                })

                await saveResponseNotification(response, `Dataset "${value.name}" has been updated.`)
            } catch (error) {
                actionErrorNotification(error)
            }

        }
    })

    const {data, error} = useQuery({
        queryKey: ['dataset', dataset],
        queryFn: async () => {
            if (!dataset) return null
            const response = await fetchAuthenticated(`${getTenantUrl(tenant)}/api/datasets/${encodeURIComponent(dataset)}`)
            if (!response.ok) throw new Error(await responseErrorMessage(response))
            return response.json()
        },
        retry: noRetryOnRedirect,
    })

    useRedirectToLogin(error)

    useEffect(() => {
        if (data) {
            form.setFieldValue('name', data.name)
            form.setFieldValue('tenant_name', data.tenant_name)
            form.setFieldValue('data_type', data.data_type)
            form.setFieldValue('detail_id', data.detail_id)
            form.setFieldValue('data_configuration', data.data_configuration)
            form.setFieldValue('es_index', data.es_index)
            form.setFieldValue('metadata', data.metadata)
        }
    }, [dataset, form, tenant, data])

    return (
        <>
            {error && !isRedirect(error) && (
                <Alert variant="light" color="red" title="Could not load the dataset" mb="md">
                    {error instanceof Error ? error.message : "Failed to load dataset."}
                </Alert>
            )}
            <SettingsForm
                form={form}/>
        </>
    )
}
