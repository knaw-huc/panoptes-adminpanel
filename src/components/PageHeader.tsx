import type {ReactNode} from "react";
import {Group, Stack, Text, Title} from "@mantine/core";

interface PageHeaderProps {
    title: ReactNode
    description?: ReactNode
    actions?: ReactNode
}

const PageHeader = ({title, description, actions}: PageHeaderProps) => {
    return (
        <Group justify="space-between" align="flex-end" mb="lg" wrap="nowrap">
            <Stack gap={4}>
                <Title order={1}>{title}</Title>
                {description && <Text c="dimmed" size="sm">{description}</Text>}
            </Stack>
            {actions && <Group gap="sm">{actions}</Group>}
        </Group>
    );
}

export default PageHeader;
