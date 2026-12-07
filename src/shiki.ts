import {createShikiAdapter} from "@mantine/code-highlight";

export async function loadShiki() {
    const { createHighlighter } = await import('shiki');
    return await createHighlighter({
        langs: ['tsx', 'scss', 'html', 'bash', 'json'],
        themes: [],
    });
}

export const shikiAdapter = createShikiAdapter(loadShiki);
