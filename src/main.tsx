// Mantine's styles must load before any component CSS modules, or they override them
import '@mantine/core/styles.css';
import '@mantine/notifications/styles.css'
import '@mantine/code-highlight/styles.css';
import './index.scss';
import ReactDOM from 'react-dom/client'
import {RouterProvider} from '@tanstack/react-router'
import {QueryClientProvider} from "@tanstack/react-query";
import {MantineProvider} from "@mantine/core";
import {Notifications} from "@mantine/notifications";
import {CodeHighlightAdapterProvider} from "@mantine/code-highlight";
import {getRouter, queryClient} from "./router.tsx";
import {shikiAdapter} from "./shiki.ts";
import {theme} from "./theme.ts";
import AuthContextProvider, {useAuth} from "./context/AuthContextProvider.tsx";

const router = getRouter();

function InnerApp() {
    const auth = useAuth();
    return <RouterProvider router={router} context={{auth}} />;
}

function App() {
    return (<QueryClientProvider client={queryClient}>
        <MantineProvider theme={theme}>
            <CodeHighlightAdapterProvider adapter={shikiAdapter}>
                <Notifications />
                <AuthContextProvider>
                    <InnerApp />
                </AuthContextProvider>
            </CodeHighlightAdapterProvider>
        </MantineProvider>
    </QueryClientProvider>);
}

const rootElement = document.getElementById('root')!;
if (!rootElement) {
    throw new Error('Missing #root element')
}
ReactDOM.createRoot(rootElement).render(<App/>);
