import { createTheme, responsiveFontSizes } from "@mui/material/styles";

const _theme = createTheme({
    typography: {
        fontFamily: "var(--font-raleway)",
        h3: {
            fontWeight: 400,
            fontSize: "48px",
            lineHeight: 1.1,
        },
        h5: {
            fontWeight: 600,
            fontSize: "24px",
            lineHeight: 1.25,
        },
        h6: {
            fontWeight: 600,
            fontSize: "20px",
            lineHeight: 1.3,
        },
        body1: {
            fontWeight: 400,
            fontSize: "16px",
            lineHeight: 1.5,
        },
        subtitle1: {
            fontWeight: 400,
            fontSize: "16px",
            lineHeight: 1.4,
        },
        body2: {
            fontWeight: 400,
            fontSize: "12px",
            lineHeight: 1.5,
        },
        caption: {
            fontWeight: 400,
            fontSize: "12px",
            lineHeight: 1.3,
        },
        overline: {
            fontWeight: 700,
            fontSize: "10px",
            lineHeight: 1.4,
            textTransform: "uppercase",
            letterSpacing: 0,
        }
    },

    palette: {
        mode: "light",
        primary: {
            main: "#015B94",
            dark: "#06467C",
            light: "#98BEF9",
            contrastText: "#FFFFFF",
        },
        secondary: {
            main: "#FFCA28",
            dark: "#FFB300",
            light: "#FFE082",
            contrastText: "#06467C",
        },
        text: {
            primary: "#000000",
            secondary: "#666666",
            disabled: "#9E9E9E",
        },
        background: {
            default: "#E9ECEF",
            paper: "#FFFFFF",
        },
        divider: "#D9D9D9",
        action: {
            hover: "#F5F5F5",
            selected: "#E0E0E0",
            disabled: "#BDBDBD",
            disabledBackground: "#E0E0E0",
            focus: "#CCE0F5",
            active: "#015B94",
            hoverOpacity: 0.08,
            selectedOpacity: 0.16,
            disabledOpacity: 0.38,
            focusOpacity: 0.12,
            activatedOpacity: 0.24,
        },
    },

    shape: {
        borderRadius: 4
    },

    spacing: 4,

    breakpoints: {
        values: {
            // xs: 0,    // mui breakpoints
            // sm: 600,
            // md: 900,
            // lg: 1200,
            // xl: 1536,
            xs: 0,      // tailwind breakpoints
            sm: 640,
            md: 768,
            lg: 1024,
            xl: 1280,
        },
    },

    components: {
        MuiButtonBase: {
            defaultProps: {
                disableRipple: true,
            },
        },
    },
});

export const theme = responsiveFontSizes(_theme);