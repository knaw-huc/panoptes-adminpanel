import {createFileRoute, useBlocker, useRouter} from '@tanstack/react-router'
import {getBaseUrl} from "../../../../config.ts";
import type {Facet} from "../../../../types/facets.ts";
import {FacetData} from "../../../../components/facets/FacetData.tsx";
import {fetchAuthenticated} from "../../../../auth.ts";
import {Button, Group, Title} from "@mantine/core";
import {useContext, useState} from "react";
import {TenantContext} from "../../../../context/TenantContext.ts";
import {notifications} from "@mantine/notifications";
import {FacetMetadataContext} from "../../../../context/FacetMetadataContext.ts";
import {SortableList} from "../../../../components/sortableList/SortableList.tsx";

interface LoaderData {
    facets: Facet[]
    facetTypes: string[]
    fieldNames: string[]
}

export const Route = createFileRoute('/$tenant/datasets/$dataset/facets')({
    loader: async ({context, params}): Promise<LoaderData> => {
        const tenant = context.tenant
        const res = await fetchAuthenticated(`${getBaseUrl()}/api/admin/tenants/${encodeURIComponent(tenant.name)}/datasets/${encodeURIComponent(params.dataset)}/facets`);
        const facettypes_res = await fetchAuthenticated(`${getBaseUrl()}/api/admin/facettypes`);

        return {
            facets: (await res.json())["facets"] as Facet[],
            facetTypes: (await facettypes_res.json())["facetTypes"] as string[],
            fieldNames: []
        }
    },
    component: RouteComponent,
});

function RouteComponent() {
    const {facets, facetTypes, fieldNames} = Route.useLoaderData()
    const {dataset} = Route.useParams()
    const router = useRouter()
    const tenant = useContext(TenantContext)

    const [facetList, setFacetsList] = useState<Facet[]>(facets)
    const [counter, setCounter] = useState(0)
    const [saveLoading, setSaveLoading] = useState(false)
    const [hasChanges, setHasChanges] = useState<boolean>(false)

    useBlocker({
        shouldBlockFn: () => {
            if (!hasChanges) return false

            const shouldLeave = confirm("You have unsaved changes. Are you sure you want to leave?")
            return !shouldLeave
        }
    })

    async function save() {
        const newFacets = facetList
            .filter((f: Facet) => f.deleted !== true)
            .map((f: Facet, i: number) => {
            return {...f, order: i, dataset_name: dataset, new: undefined}
        })

        setSaveLoading(true)

        const response = await fetchAuthenticated(`${getBaseUrl()}/api/admin/tenants/${encodeURIComponent(tenant.name)}/datasets/${encodeURIComponent(dataset)}/facets`, {
            method: 'PUT',
            headers: {
                "Accept": "application/json",
                "Content-Type": "application/json"
            },
            body: JSON.stringify(newFacets)
        })

        if (response.status === 200) {
            await router.invalidate({sync: true})
            setHasChanges(false);
            setCounter(counter + 1);
            setFacetsList(newFacets);
            notifications.show({
                title: "Saved",
                message: "Your changes to the facets have been saved.",
                color: "green",
                position: "top-right"
            });
            setSaveLoading(false);
        } else {
            notifications.show({
                title: "Error",
                message: "Something went wrong",
                color: "red",
                position: "top-right"
            });
            setSaveLoading(false);
        }
    }

    return <div key={counter}>
        <Group justify={"space-between"} mb="md">
            <Title order={2}>Facets</Title>
            <Button loading={saveLoading} onClick={save} disabled={!hasChanges}>Save</Button>
        </Group>
        <FacetMetadataContext value={{types: facetTypes, fieldNames: fieldNames}}>
            <SortableList key={counter + "_" + facets.length} addLabel={"Add facet"} formComponent={FacetData} items={facetList} onChange={(items) => {
                setHasChanges(true)
                setFacetsList(items as Facet[])
            }} />
        </FacetMetadataContext>
    </div>
}
