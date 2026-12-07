import {createFileRoute, useRouter} from '@tanstack/react-router'
import {fetchAuthenticated} from "../../../../auth.ts";
import {getBaseUrl} from "../../../../config.ts";
import {type SortableItem, SortableList} from "../../../../components/sortableList/SortableList.tsx";
import {useContext, useState} from "react";
import type {ResultProperty} from "../../../../types/properties.ts";
import {ResultPropertyData} from "../../../../components/result-properties/ResultPropertyData.tsx";
import {Button, Group, Title} from "@mantine/core";
import {TenantContext} from "../../../../context/TenantContext.ts";
import {saveResponseNotification} from "../../../../notifications.ts";

interface LoaderData {
    resultProperties: ResultProperty[]
}

export const Route = createFileRoute(
    '/$tenant/datasets/$dataset/result-properties',
)({
    loader: async ({context, params}): Promise<LoaderData> => {
        const tenant = context.tenant
        console.log(context)
        const res = await fetchAuthenticated(`${getBaseUrl()}/api/admin/tenants/${encodeURIComponent(tenant.name)}/datasets/${encodeURIComponent(params.dataset)}/result-properties`)

        return {
            resultProperties: (await res.json())["result_properties"] as ResultProperty[],
        }
    },
    component: RouteComponent,
})

function RouteComponent() {
    const {dataset} = Route.useParams()
    const {resultProperties} = Route.useLoaderData()
    const [properties, setProperties] = useState<ResultProperty[]>(resultProperties)
    const [saveLoading, setSaveLoading] = useState(false)
    const [hasChanges, setHasChanges] = useState<boolean>(false)

    const router = useRouter()
    const tenant = useContext(TenantContext)

    async function save() {
        setSaveLoading(true)

        const newProperties = properties
            .filter((f: ResultProperty) => f.deleted !== true)
            .map((f: ResultProperty, i: number) => {
                return {...f, order: i, dataset_name: dataset, new: undefined}
            })

        const response = await fetchAuthenticated(`${getBaseUrl()}/api/admin/tenants/${encodeURIComponent(tenant.name)}/datasets/${encodeURIComponent(dataset)}/result-properties`, {
            method: 'PUT',
            headers: {
                "Accept": "application/json",
                "Content-Type": "application/json"
            },
            body: JSON.stringify(newProperties)
        })

        saveResponseNotification(response, "Your changes to the result properties have been saved.")

        if (response.status === 200) {
            await router.invalidate({sync: true})
            setHasChanges(false)

            // Needed because invalidate doesn't rerender, it only changes the state values...
            // setCounter(counter + 1)
            setProperties(newProperties)
        }

        setSaveLoading(false)
    }

    function onChange(newProperties: SortableItem[]) {
        setProperties(newProperties as ResultProperty[])
        setHasChanges(true)
    }

    return <div>
        <Group justify={"space-between"} mb="md">
            <Title order={2}>Result properties</Title>
            <Button loading={saveLoading} onClick={save} disabled={!hasChanges}>Save</Button>
        </Group>
        <SortableList addLabel={"Add property"} formComponent={ResultPropertyData} items={properties} onChange={onChange} />
    </div>
}
