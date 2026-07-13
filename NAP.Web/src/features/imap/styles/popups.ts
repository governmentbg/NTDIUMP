import { SxProps } from "@mui/material";
import { CSSProperties } from "react";

export const UI_COLOURS = {
    WHITE: "#fff",
    BLUE: "#015B94",
    YELLOW: "#FFCA28",
    MID_BLUE: "#03A9F4",
    LIGHT_BLUE: "#f5f7fb",
    LIGHT_GRAY: "#95979bff",
    LIGHT_GREY: "#D9D9D9",
    DARK_GREY: "#666666",
    GREEN: "#2e7d32",
    RED: "#c62828",
};

export const typeButtonPillSx: SxProps = {
    marginRight: "5px",
    display: "inline-flex",
    width: "1.8rem",
    height: "1.8rem",
};

export const typeAvatarPillSx: SxProps = {
    width: "1.8rem",
    height: "1.8rem",
    "& img": {
        objectFit: "scale-down"
    }
};

export const routePillSx: SxProps = {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    width: "3rem",
    height: "1.6rem",
    borderRadius: "15px",
    fontWeight: 700,
    userSelect: "none",
    padding: 0
};

export const routeRectPillSx: SxProps = {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    minWidth: "4rem",
    width: "fit-content",
    height: "1.6rem",
    borderRadius: "4px",
    fontWeight: 700,
    userSelect: "none",
    padding: 2
};

export const navButtonSx: SxProps = {
    backgroundColor: UI_COLOURS.BLUE,
    borderRadius: "4px",
    padding: 0,
    width: "2rem",
    height: "2rem",
    '&:hover': {
        backgroundColor: UI_COLOURS.YELLOW,
    }
};

export const navButtonMobileSx: SxProps = {
    backgroundColor: UI_COLOURS.BLUE,
    borderRadius: "4px",
    padding: 0,
    width: "2.5rem",
    height: "2.5rem",
    '&:hover': {
        backgroundColor: UI_COLOURS.YELLOW,
    }
};

export const panelWrapperCss: CSSProperties = {
    padding: "0 1em",
    minHeight: "30vh"
};

export const headerGridSx: SxProps = {
    display: "flex",
    padding: "5px 5px",
    marginBottom: "0.2em"
};

export const headerInnerStackSx: SxProps = {
    marginBottom: "0.3em",
    alignItems: "center"
};

export const contentOuterGridSx: SxProps = {
    display: "grid",
    gap: "0.2em",
    marginTop: 0
};

export const contentInnerGridSx: SxProps = {
    padding: "5px 5px",
    display: "flex",
    alignItems: "center",
    // gap: 12,
};

export const stopsLeftGridSx: SxProps = {
    display: "flex",
    alignItems: "center"
};

export const stopsRigthtGridSx: SxProps = {
    flex: 1,
    minWidth: 0
};

export const buttonsStackSx: SxProps = {
    padding: "0.5em 0"
};

export const pointsGridSx: SxProps = {
    display: "grid",
    height: "100%",
    marginRight: "0.3em",
    alignItems: "center",
    maxHeight: "40px"
};

export const parkingFacilitySx: SxProps = {
    height: "25px",
    width: "25px",
    padding: "5px",
    display: "flex",
    justifyContent: "center",
    borderRadius: "4px",
    marginTop: "2px !important",
    marginBottom: "2px !important",
    alignItems: "center"
};

export const parkingFacilitySvgCss: CSSProperties = {
    height: "15px",
    width: "15px"
};

export const badgeSx: SxProps = {
    "& span": {
        backgroundColor: UI_COLOURS.YELLOW,
        color: UI_COLOURS.BLUE,
        padding: 0,
        height: "15px",
        minWidth: "15px",
        fontSize: "0.65rem",
    }
};

export const eventTypeButtonSx: SxProps = {
    backgroundColor: UI_COLOURS.YELLOW,
    borderRadius: "4px",
    padding: "5px",
    width: "2rem",
    height: "2rem",
    '&:hover': {
        backgroundColor: UI_COLOURS.LIGHT_GREY,
    }
};

export const eventTypeButtonMobileSx: SxProps = {
    backgroundColor: UI_COLOURS.YELLOW,
    borderRadius: "4px",
    padding: "5px",
    width: "2.8rem",
    height: "2.8rem",
    '&:hover': {
        backgroundColor: UI_COLOURS.LIGHT_GREY,
    }
};

export const eventsLeftGridSx: SxProps = {
    display: "flex",
    alignItems: "center"
};

export const eventsRigthtGridSx: SxProps = {
    flex: 1,
    minWidth: 0,
    textAlign: "end"
};

export const textBoldBlueSx: SxProps = {
    color: UI_COLOURS.BLUE,
    fontWeight: 600
};

export const textBoldBlackSx: SxProps = {
    fontWeight: 600
};

export const textBolderBlueSx: SxProps = {
    color: UI_COLOURS.BLUE,
    fontWeight: 700
};

export const textBolderBlackSx: SxProps = {
    fontWeight: 700
};

export const eventSituationDetailsItemSx: SxProps = {
    px: 1.5,
    py: 1,
    justifyContent: "space-between",
    width: "100%"
};

export const rowStackWrapSx: SxProps = {
    alignItems: "center",
    justifyContent: "space-between",
    px: 1.5,
    py: 1,
    flexWrap: "wrap"
};

export const rowStackNoWrapSx: SxProps = {
    alignItems: "center",
    justifyContent: "space-between",
    px: 1.5,
    py: 1,
};

export const keyHalfRowSx: SxProps = {
    color: UI_COLOURS.BLUE,
    fontWeight: 700
};

export const valueHalfRowSx: SxProps = {
    display: "inline-block",
    color: UI_COLOURS.DARK_GREY,
    fontWeight: 600
};

export const keyFullRowSx: SxProps = {
    color: UI_COLOURS.BLUE,
    fontWeight: 700,
    flexBasis: "60%"
};

export const valueFullRowSx: SxProps = {
    flexBasis: "40%",
    textAlign: "end",
    color: UI_COLOURS.DARK_GREY,
    fontWeight: 600
};

export const mainImageDivSx: SxProps = {
    padding: "5px",
    borderRadius: "4px",
    backgroundColor: UI_COLOURS.BLUE,
    height: "66px",
    width: "66px",
    minHeight: "66px",
    minWidth: "66px",
    maxHeight: "66px",
    maxWidth: "66px",
    display: "flex",
    justifyContent: "center"
};

export const zoneFallbackImgCss: CSSProperties = {
    objectFit: "fill",
    backgroundColor: UI_COLOURS.LIGHT_GREY,
    padding: "8px",
    borderRadius: "4px",
    maxHeight: "60px",
    maxWidth: "60px"
};
