import {Autocomplete, Button, Fieldset, Group, Paper, PasswordInput, Select, Stack, Switch, Text, TextInput} from "@mantine/core";
import type {ReactFormExtendedApi} from "@tanstack/react-form";
import {useQuery} from "@tanstack/react-query";
import {fetchAuthenticated} from "../auth.ts";
import type {DatasetFormValues} from "../types/datasets.ts";
import {getBaseUrl} from "../config.ts";

type SettingsFormProps = {
    form: ReactFormExtendedApi<DatasetFormValues, undefined, undefined, undefined, undefined, undefined, undefined, undefined, undefined, undefined, undefined, undefined>;
};

const fetchESIndices = async (): Promise<string[]> => {
    const result = await fetchAuthenticated(`${getBaseUrl()}/api/admin/indices`)
    const data = await result.json();
    console.log("api response.......", data);
    return data.indices as string[];
}

export function SettingsForm({form}: SettingsFormProps) {
    const indicesResult = useQuery({
        queryKey: ['indices'],
        queryFn: fetchESIndices,
    });
    const indices = indicesResult.data;

    return (
            <Paper maw={640}>
                <form
                    onSubmit={(e) => {
                        e.preventDefault()
                        e.stopPropagation()
                        form.handleSubmit()
                    }}>
                    <Stack gap="md">
                        {/*name*/}
                        <form.Field
                            name="name"
                            children={(field) => (
                                <TextInput
                                    label="Name"
                                    required
                                    value={field.state.value}
                                    onChange={(e) => field.handleChange(e.target.value)}
                                />
                            )}
                        />

                        <form.Field
                            name="tenant_name"
                            children={(field) => (
                                <TextInput
                                    label="Tenant name"
                                    // required
                                    value={field.state.value}
                                    onChange={(e) => field.handleChange(e.target.value)}
                                />
                            )}
                        />

                        <form.Field
                            name="detail_id"
                            children={(field) => (
                                <TextInput
                                    label="Detail ID field"
                                    required
                                    value={field.state.value}
                                    onChange={(e) => field.handleChange(e.target.value)}
                                />
                            )}
                        />

                        {/*data type*/}
                        <form.Field
                            name="data_type"
                            children={(field) => (
                                <>
                                    <Select
                                        label="Data type"
                                        required
                                        placeholder="Choose a data type"
                                        data={['elasticsearch', 'cmdi']}
                                        value={field.state.value}
                                        onChange={(value) => field.handleChange(value ?? '')}
                                    />

                                    {/*show data configuration only when 'cmdi' is selected*/}

                                    {field.state.value === 'cmdi' && (
                                        <Stack gap="sm" mt="sm">
                                            <Fieldset legend="CMDI data configuration">
                                            <Stack gap="md">
                                                <form.Field
                                                    name="data_configuration.id_property"
                                                    children={(sub) => (
                                                        <TextInput
                                                            label="ID property"
                                                            value={sub.state.value}
                                                            onChange={(e) => sub.handleChange(e.target.value)}
                                                        />
                                                    )}
                                                />

                                                <form.Field
                                                    name="data_configuration.base_url"
                                                    children={(sub) => (
                                                        <TextInput
                                                            label="Base URL"
                                                            value={sub.state.value}
                                                            onChange={(e) => sub.handleChange(e.target.value)}
                                                        />
                                                    )}
                                                />

                                                <form.Field
                                                    name="s3"
                                                    children={(field) => (
                                                        <Stack gap="sm" mt="md">
                                                            <Switch
                                                                label="Read from S3"
                                                                checked={field.state.value}
                                                                onChange={(e) => field.handleChange(e.currentTarget.checked)}
                                                            />

                                                            {field.state.value && (
                                                                <Stack gap="sm" mt="md">
                                                                    <form.Field
                                                                        name="data_configuration.s3_key_id"
                                                                        children={(sub) => (
                                                                            <TextInput
                                                                                label="S3 key ID"
                                                                                value={sub.state.value}
                                                                                onChange={(e) => sub.handleChange(e.target.value)}

                                                                            />
                                                                        )}
                                                                    />

                                                                    <form.Field
                                                                        name="data_configuration.s3_endpoint"
                                                                        children={(sub) => (
                                                                            <TextInput
                                                                                label="S3 endpoint"
                                                                                value={sub.state.value}
                                                                                onChange={(e) => sub.handleChange(e.target.value)}

                                                                            />
                                                                        )}
                                                                    />

                                                                    <form.Field
                                                                        name="data_configuration.s3_secret"
                                                                        children={(sub) => (
                                                                            <PasswordInput
                                                                                label="S3 secret"
                                                                                value={sub.state.value}
                                                                                onChange={(e) => sub.handleChange(e.target.value)}

                                                                            />
                                                                        )}
                                                                    />


                                                                </Stack>
                                                            )}
                                                        </Stack>

                                                    )}


                                                />

                                                <form.Field
                                                    name="authentication_option"
                                                    children={(field) => (
                                                        <Stack gap="sm" mt="md">
                                                            <Switch
                                                                label="Use authentication"
                                                                checked={field.state.value}
                                                                onChange={(e) => field.handleChange(e.currentTarget.checked)}
                                                            />

                                                            {field.state.value && (
                                                                <Stack gap="sm" mt="md">
                                                                    <form.Field
                                                                        name="data_configuration.auth.username"
                                                                        children={(sub) => (
                                                                            <TextInput
                                                                                label="Username"
                                                                                value={sub.state.value}
                                                                                onChange={(e) => sub.handleChange(e.target.value)}

                                                                            />
                                                                        )}
                                                                    />

                                                                    <form.Field
                                                                        name="data_configuration.auth.password"
                                                                        children={(sub) => (
                                                                            <PasswordInput
                                                                                label="Password"
                                                                                value={sub.state.value}
                                                                                onChange={(e) => sub.handleChange(e.target.value)}

                                                                            />
                                                                        )}
                                                                    />


                                                                </Stack>
                                                            )}
                                                        </Stack>

                                                    )}


                                                />

                                            </Stack>
                                            </Fieldset>

                                        </Stack>
                                    )}
                                </>
                            )}
                        />

                        {/*es_index*/}
                        {/*<form.Field*/}
                        {/*    name="es_index"*/}
                        {/*    children={(field) => (*/}
                        {/*        <Select*/}
                        {/*            label="elasticsearch index"*/}
                        {/*            required*/}
                        {/*            placeholder="select an elasticsearch index"*/}
                        {/*            data={['xxx', 'yyy', 'zzz']}*/}
                        {/*            value={field.state.value}*/}
                        {/*            onChange={(value) => field.handleChange(value ?? '')}*/}
                        {/*        />*/}
                        {/*    )}*/}
                        {/*/>*/}

                        {/*<form.Field*/}
                        {/*    name="es_index"*/}
                        {/*    children={(field) => (*/}
                        {/*        <TextInput*/}
                        {/*            label="es_index"*/}
                        {/*            required*/}
                        {/*            value={field.state.value}*/}
                        {/*            onChange={(e) => field.handleChange(e.target.value)}*/}
                        {/*        />*/}
                        {/*    )}*/}
                        {/*/>*/}


                        {/*<form.Field*/}
                        {/*    name="es_index"*/}

                        {/*    children={(field) => (*/}
                        {/*        <select*/}
                        {/*            value={field.state.value}*/}
                        {/*            onChange={(e) => field.handleChange(e.target.value)}*/}
                        {/*        >*/}
                        {/*            <option value=""> select an index</option>*/}
                        {/*            {indices?.map((indexName, index) => {*/}
                        {/*                // console.log("logging indexName...........", indexName);*/}
                        {/*                return (*/}
                        {/*                    <option key={index} value={indexName}>*/}
                        {/*                        {index}:{indexName}*/}
                        {/*                    </option>*/}
                        {/*                );*/}
                        {/*            })}*/}
                        {/*        </select>*/}
                        {/*    )}*/}
                        {/*/>*/}
                        <form.Field
                            name="es_index"

                            children={(field) => (
                                <Autocomplete
                                    label="ES index"
                                    placeholder="Choose an index"
                                    value={field.state.value ?? ""}
                                    onChange={(value) => field.handleChange(value)}
                                    data={indices?.map((indexName, indexId) => ({
                                        value: indexName, label: `${indexId}:${indexName}`,
                                    })) ?? []}

                                />
                            )}
                        />

                        {/*metadata array*/}
                        <form.Field
                            name="metadata"
                            // mode="array"
                            children={(field) => {

                                // const metadataValues = Array.isArray(field.state.value) ? field.state.value : [];
                                const entries = Object.entries(field.state.value);

                                return (
                                    <Stack gap="xs">
                                        <Group>
                                            <Text size="sm" fw={500}>Metadata</Text>
                                            <Button
                                                variant="outline"
                                                // onClick={() => field.pushValue({key: '', value: ''})}>
                                                onClick={() => {
                                                    const current = field.state.value;
                                                    const newKey = `key_${Object.keys(current).length + 1}`;
                                                    field.handleChange({...current, [newKey]: ''})
                                                }}
                                            >
                                                Add field
                                            </Button>
                                        </Group>


                                        {
                                            entries.map(([key, val], index) => (
                                                <Group key={index} grow>

                                                    <TextInput
                                                        value={key}
                                                        placeholder="key"
                                                        onChange={(e) => {
                                                            const newKey = e.target.value;
                                                            const current = {...field.state.value};
                                                            const valueHolder = current[key];
                                                            delete current[key]
                                                            current[newKey] = valueHolder;
                                                            field.handleChange(current);
                                                        }}
                                                    />

                                                    <TextInput
                                                        value={val}
                                                        placeholder="value"
                                                        onChange={(e) => {
                                                            const newValue = e.target.value;
                                                            field.handleChange({
                                                                ...field.state.value,
                                                                [key]: newValue
                                                            });
                                                        }}
                                                    />


                                                    {/*<form.Field*/}
                                                    {/*    name={`metadata[${index}].key`}*/}
                                                    {/*    children={(sub) => (*/}
                                                    {/*        <TextInput*/}
                                                    {/*            value={sub.state.value}*/}
                                                    {/*            placeholder="Key"*/}
                                                    {/*            onChange={(e) => sub.handleChange(e.target.value)}*/}
                                                    {/*        />*/}
                                                    {/*    )}*/}
                                                    {/*/>*/}

                                                    {/*<form.Field*/}
                                                    {/*    name={`metadata[${index}].value`}*/}
                                                    {/*    children={(sub) => (*/}
                                                    {/*        <TextInput*/}
                                                    {/*            value={sub.state.value}*/}
                                                    {/*            placeholder="Value"*/}
                                                    {/*            onChange={(e) => sub.handleChange(e.target.value)}*/}
                                                    {/*        />*/}
                                                    {/*    )}*/}
                                                    {/*/>*/}

                                                    <Button
                                                        color="red"
                                                        variant="outline"
                                                        // onClick={() => field.removeValue(index)}
                                                        onClick={() => {
                                                            const current = {...field.state.value};
                                                            delete current[key];
                                                            field.handleChange(current);
                                                        }}
                                                    >
                                                        Remove
                                                    </Button>
                                                </Group>
                                            ))
                                        }
                                    </Stack>
                                );
                            }}
                        />

                        <Group mt="sm">
                            <Button type="submit">Save dataset</Button>
                        </Group>

                    </Stack>
                </form>
            </Paper>
    );
}