import {Autocomplete, Button, Container, Group, Paper, Select, Stack, Switch, Text, TextInput} from "@mantine/core";
import type {ReactFormExtendedApi} from "@tanstack/react-form";
import {useQuery} from "@tanstack/react-query";
import {fetchAuthenticated} from "../auth.ts";
import type {DatasetFormValues} from "../types/datasets.ts";
import {getBaseUrl} from "../config.ts";
import {responseErrorMessage} from "../notifications.ts";

type SettingsFormProps = {
    form: ReactFormExtendedApi<DatasetFormValues, undefined, undefined, undefined, undefined, undefined, undefined, undefined, undefined, undefined, undefined, undefined>;
};

const fetchESIndices = async (): Promise<string[]> => {
    const result = await fetchAuthenticated(`${getBaseUrl()}/api/admin/indices`)
    if (!result.ok) {
        throw new Error(await responseErrorMessage(result))
    }
    const data = await result.json();

    return data.indices as string[];

}

export function SettingsForm({form}: SettingsFormProps) {
    const indicesResult = useQuery({
        queryKey: ['indices'],
        queryFn: fetchESIndices,
    })
    const indices = indicesResult.data;
    return (
        <Container size={600} my="lg">
            <Paper bd="1px solid var(--mantine-color-gray-5)" p="md" radius="xl">
                <form
                    onSubmit={(e) => {
                        e.preventDefault()
                        e.stopPropagation()
                        form.handleSubmit()
                    }}>
                    <Stack gap="sm">
                        {/*Name*/}
                        <form.Field
                            name="name"
                            children={(field) => (
                                <TextInput
                                    label="name"
                                    required
                                    value={field.state.value}
                                    onChange={(e) =>
                                                        field.handleChange(e.target.value)}
                                />
                            )}
                        />
                        {/* tenant_name */}
                        <form.Field
                            name="tenant_name"
                            children={(field) => (
                                <TextInput
                                    label="tenant_name"
                                    // required
                                    value={field.state.value}
                                    onChange={(e) =>
                                                    field.handleChange(e.target.value)}
                                />
                            )}
                        />
                        {/*detail id*/}
                        <form.Field
                            name="detail_id"
                            children={(field) => (
                                <TextInput
                                    label="detail_id"
                                    required
                                    value={field.state.value}
                                    onChange={(e) =>
                                                    field.handleChange(e.target.value)}
                                />
                            )}
                        />
                        {/*data type*/}
                        <form.Field
                            name="data_type"
                            children={(field) => (
                                <>
                                    <Select
                                        label="data type"
                                        required
                                        placeholder="select a data type"
                                        data={['elasticsearch', 'cmdi']}
                                        value={field.state.value}
                                        onChange={(value) => field.handleChange(value ?? '')}
                                    />

                                    {/*show data configuration only when 'cmdi' is selected*/}
                                    {field.state.value === 'cmdi' && (
                                        <Stack gap="sm" mt="sm">
                                            <Paper bd="1px solid var(--mantine-color-gray-2)" p="md" radius="md">
                                                <h5>data configuration (only for cmdi)</h5>
                                                <form.Field
                                                    name="data_configuration.id_property"
                                                    children={(sub) => (
                                                        <TextInput
                                                            label="id property"
                                                            value={sub.state.value}
                                                            onChange={(e) =>
                                                                        sub.handleChange(e.target.value)}
                                                        />
                                                    )}
                                                />
                                                <form.Field
                                                    name="data_configuration.base_url"
                                                    children={(sub) => (
                                                        <TextInput
                                                            label="base url"
                                                            value={sub.state.value}
                                                            onChange={(e) =>
                                                                            sub.handleChange(e.target.value)}
                                                        />
                                                    )}
                                                />

                                                <form.Field
                                                    name="s3"
                                                    children={(field) => (
                                                        <Stack gap="sm" mt="md">
                                                            <Switch
                                                                label="s3"
                                                                checked={field.state.value}
                                                                onChange={(e) => field.handleChange(e.currentTarget.checked)}
                                                            />

                                                            {field.state.value && (
                                                                <Stack gap="sm" mt="md">
                                                                    <form.Field
                                                                        name="data_configuration.s3_key_id"
                                                                        children={(sub) => (
                                                                            <TextInput
                                                                                label="s3 key id"
                                                                                value={sub.state.value}
                                                                                onChange={(e) => sub.handleChange(e.target.value)}

                                                                            />
                                                                        )}
                                                                    />

                                                                    <form.Field
                                                                        name="data_configuration.s3_endpoint"
                                                                        children={(sub) => (
                                                                            <TextInput
                                                                                label="s3 endpoint"
                                                                                value={sub.state.value}
                                                                                onChange={(e) => sub.handleChange(e.target.value)}

                                                                            />
                                                                        )}
                                                                    />

                                                                    <form.Field
                                                                        name="data_configuration.s3_secret"
                                                                        children={(sub) => (
                                                                            <TextInput
                                                                                label="s3 secret"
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
                                                                label="auth"
                                                                checked={field.state.value}
                                                                onChange={(e) => field.handleChange(e.currentTarget.checked)}
                                                            />

                                                            {field.state.value && (
                                                                <Stack gap="sm" mt="md">
                                                                    <form.Field
                                                                        name="data_configuration.auth.username"
                                                                        children={(sub) => (
                                                                            <TextInput
                                                                                label="auth username"
                                                                                value={sub.state.value}
                                                                                onChange={(e) => sub.handleChange(e.target.value)}

                                                                            />
                                                                        )}
                                                                    />

                                                                    <form.Field
                                                                        name="data_configuration.auth.password"
                                                                        children={(sub) => (
                                                                            <TextInput
                                                                                label="auth password"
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
                                            </Paper>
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


                        <h5> select ES index </h5>
                        <form.Field
                            name="es_index"

                            children={(field) => (
                                <Autocomplete
                                    label="ES index"
                                    placeholder="select an index"
                                    value={field.state.value ?? ""}
                                    onChange={(value) => field.handleChange(value)}
                                    data={indices ?? []}

                                />
                            )}
                        />
                        {indicesResult.error && (
                            <Text c="red" size="sm">Could not load the ES indices: {indicesResult.error.message}</Text>
                        )}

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
                                            <span>metadata</span>
                                            <Button
                                                variant="outline"
                                                // onClick={() => field.pushValue({key: '', value: ''})}>
                                                onClick={() => {
                                                    const current = field.state.value;
                                                    const newKey = `key_${Object.keys(current).length + 1}`;
                                                    field.handleChange({...current, [newKey]: ''})
                                                }}>
                                                add row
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

                        <Button type="submit" mt="md">
                            Save
                        </Button>

                    </Stack>
                </form>
            </Paper>

            {/*<Button component={Link} to="/" variant="subtle" size="xs">*/
            }
            {/*    return home*/
            }
            {/*</Button>*/
            }

        </Container>


    )
}