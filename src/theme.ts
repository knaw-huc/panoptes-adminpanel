import {createTheme, type MantineColorsTuple} from "@mantine/core";

const ink: MantineColorsTuple = [
    "#eef3f8",
    "#dbe4ee",
    "#b5c7da",
    "#8ca8c5",
    "#6a8db2",
    "#527ba6",
    "#3f6894",
    "#2f5479",
    "#22405f",
    "#172c43",
]

export const theme = createTheme({
    primaryColor: "ink",
    primaryShade: 7,
    colors: {ink},
    fontFamily: '"Public Sans", system-ui, sans-serif',
    headings: {
        fontFamily: '"Public Sans", system-ui, sans-serif',
        fontWeight: "600",
        sizes: {
            h1: {fontSize: "1.75rem", lineHeight: "1.25"},
            h2: {fontSize: "1.375rem", lineHeight: "1.3"},
            h3: {fontSize: "1.125rem", lineHeight: "1.35"},
        },
    },
    defaultRadius: "sm",
    components: {
        Paper: {defaultProps: {withBorder: true, p: "lg"}},
    },
})
