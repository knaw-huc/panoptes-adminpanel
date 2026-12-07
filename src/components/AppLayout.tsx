import type {ReactNode} from "react";
import {Link, useMatch, useNavigate} from "@tanstack/react-router";
import {useQuery} from "@tanstack/react-query";
import {useDisclosure} from "@mantine/hooks";
import {AppShell, Box, Burger, Divider, Group, Menu, ScrollArea, UnstyledButton} from "@mantine/core";
import {
    IconBuildings,
    IconChartDots3,
    IconChevronDown,
    IconLogout,
    IconPlus,
    IconSettings,
    IconUsers
} from "@tabler/icons-react";
import {fetchAuthenticated} from "../auth.ts";
import {useAuth} from "../context/AuthContextProvider.tsx";
import {getBaseUrl} from "../config.ts";
import type {TenantsResponse} from "../types/tenants.ts";
import {LinksGroup} from "./NavbarLinksGroup.tsx";
import classes from "./AppLayout.module.css";

const AppLayout = ({children}: { children: ReactNode }) => {
    const [navOpened, {toggle: toggleNav}] = useDisclosure();
    const navigate = useNavigate();
    const {logout} = useAuth();
    const tenantMatch = useMatch({from: '/$tenant', shouldThrow: false});
    const tenant = tenantMatch?.loaderData?.tenant;
    const datasets = tenantMatch?.loaderData?.datasets ?? [];

    const {data: tenants = []} = useQuery({
        queryKey: ['tenants'],
        queryFn: async () => {
            const res = await fetchAuthenticated(`${getBaseUrl()}/api/admin/tenants`)
            return ((await res.json()) as TenantsResponse).tenants
        },
    });

    const signOut = async () => {
        await logout()
        navigate({to: "/login"})
    }

    const tenantNav = tenant ? [
        { label: "General", link: "/$tenant", params: { tenant: tenant.name }, icon: IconSettings },
        {
            label: "Datasets",
            icon: IconChartDots3,
            initiallyOpened: true,
            link: "/$tenant/datasets",
            params: {tenant: tenant.name},
            links: datasets.map(dataset => ({
                label: dataset.name,
                link: "/$tenant/datasets/$dataset",
                params: {tenant: tenant.name, dataset: dataset.name}
            }))
        },
        { label: "Add dataset", link: "/$tenant/new_dataset", params: {tenant: tenant.name}, icon: IconPlus },
        { label: "Users", link: "/$tenant/users", params: {tenant: tenant.name}, icon: IconUsers },
    ] : []

    return (
        <AppShell header={{height: 56}}
                  navbar={{width: 260, breakpoint: 'sm', collapsed: {mobile: !navOpened}}}
                  padding={{base: "md", sm: "xl"}}>
            <AppShell.Header className={classes.header}>
                <Group h="100%" px="md" justify="space-between" wrap="nowrap">
                    <Group gap="lg" wrap="nowrap">
                        <Burger opened={navOpened} onClick={toggleNav} hiddenFrom="sm" size="sm" color="white"
                                aria-label="Toggle navigation"/>
                        <Link to="/" className={classes.linkSpan}>
                            Panoptes <span className={classes.linkSpanSub}>admin</span>
                        </Link>

                        <Menu position="bottom-start" width={240}>
                            <Menu.Target>
                                <UnstyledButton className={classes.switcher} aria-label="Switch tenant">
                                    <Group gap={6} wrap="nowrap">
                                        {tenant
                                            ? tenant.name
                                            : <span className={classes.switcherPlaceholder}>Choose a tenant</span>}
                                        <IconChevronDown size={18} stroke={1.75}/>
                                    </Group>
                                </UnstyledButton>
                            </Menu.Target>
                            <Menu.Dropdown>
                                {tenants.map(t => (
                                    <Menu.Item key={t.name}
                                               renderRoot={(props) =>
                                                   <Link {...props} to="/$tenant" params={{tenant: t.name}}/>}
                                               fw={t.name === tenant?.name ? 600 : undefined}>
                                        {t.name}
                                    </Menu.Item>
                                ))}
                                {tenants.length > 0 && <Menu.Divider/>}
                                <Menu.Item component={Link}
                                           to="/create-tenant"
                                           leftSection={<IconPlus size={16}/>}>
                                    Create tenant
                                </Menu.Item>
                            </Menu.Dropdown>
                        </Menu>
                    </Group>
                    <UnstyledButton className={classes.signOut} onClick={signOut} aria-label="Sign out">
                        <Group gap={6} wrap="nowrap">
                            <IconLogout size={16}/>
                            <Box visibleFrom="xs">Sign out</Box>
                        </Group>
                    </UnstyledButton>
                </Group>
            </AppShell.Header>
            <AppShell.Navbar className={classes.navbar}>
                <ScrollArea>
                    <LinksGroup label="Tenants" link="/" icon={IconBuildings}/>
                    <LinksGroup label="Admin users" link="/existing-users" icon={IconUsers}/>
                    {tenant && <>
                        <Divider my="md"/>
                        {tenantNav.map(item => <LinksGroup {...item} key={item.label}/>)}
                    </>}
                </ScrollArea>
            </AppShell.Navbar>
            <AppShell.Main className={classes.main}>
                <div className={classes.content}>{children}</div>
            </AppShell.Main>
        </AppShell>
    );
}

export default AppLayout;
