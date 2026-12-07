import {createFileRoute, useNavigate} from '@tanstack/react-router'
import {useState} from "react";
import {useAuth} from "../context/AuthContextProvider.tsx";
import {Alert, Button, Checkbox, Container, Paper, PasswordInput, Text, TextInput, Title} from "@mantine/core";

import classes from './login.module.css'

export const Route = createFileRoute('/login')({
    component: RouteComponent,
})

function RouteComponent() {

    const [username, setUsername] = useState(() => localStorage.getItem("remembered_user") ?? '')
    const [password, setPassword] = useState('')
    const [remember, setRemember] = useState(() => localStorage.getItem("remembered_user") !== null)
    const [error, setError] = useState('')
    const message = localStorage.getItem("login_message")
    const navigate = useNavigate();
    const auth = useAuth();

    async function handleSubmit(e: { preventDefault: () => void; }) {
        e.preventDefault();

        try {
            await auth.login(username, password);
        } catch {
            setError("Invalid username or password")
            return false;
        }

        if (remember) {
            localStorage.setItem("remembered_user", username)
        } else {
            localStorage.removeItem("remembered_user")
        }

        const redirect = localStorage.getItem("login_redirect")

        localStorage.removeItem("login_message")
        if (redirect) {
            localStorage.removeItem("login_redirect")
            navigate({ to: redirect });
            return false;
        }
        navigate({ to: "/" });
    }

    return <div className={classes.page}>
        <Container size={400} pt={96}>
            <Text className={classes.wordmark}>Panoptes <span className={classes.wordmarkSub}>admin</span></Text>
            <Paper mt="lg" p="xl" shadow="md" withBorder={false}>
                <Title order={1} size="h2">Sign in</Title>
                {message && <Text className={classes.subtitle}>{message}</Text>}
                <form onSubmit={handleSubmit}>
                    <TextInput value={username} onChange={e => setUsername(e.target.value)} label={"Username"} required mt={"lg"} autoComplete="username" />
                    <PasswordInput value={password} onChange={e => setPassword(e.target.value)} label={"Password"} required mt={"md"} autoComplete="current-password" />
                    <Checkbox mt="md" label="Remember username" checked={remember} onChange={e => setRemember(e.currentTarget.checked)} />
                    {error && <Alert color='red' className={classes.alert}>{error}</Alert>}
                    <Button type={"submit"} fullWidth mt={"xl"}>Sign in</Button>
                </form>
            </Paper>
        </Container>
    </div>
}
