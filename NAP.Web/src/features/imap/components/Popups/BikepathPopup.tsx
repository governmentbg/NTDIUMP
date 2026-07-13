"use client"


import dynamic from "next/dynamic";
import { useTranslations } from "next-intl";
import { Grid, Stack, ThemeProvider, Typography } from "@mui/material";

const CalcitePanel = dynamic(
    () =>
        import("@esri/calcite-components-react").then(
            (mod) => mod.CalcitePanel
        ),
    { ssr: false }
);

import {
    panelWrapperCss, contentOuterGridSx, contentInnerGridSx,
    buttonsStackSx, theme, textBoldBlueSx, useMapContext, UI_COLOURS,
    keyFullRowSx, valueFullRowSx
} from "@/features/imap";
import { MainImage, ZoomToButton } from "./Common";

export type Props = {
    data: IBikepath;
    graphic: __esri.Graphic;
    view: __esri.MapView | null;
}

interface IBikepath {
    name: string | null;
    operator: string | null;
    amenities: {
        marking: string | null;
        sign: string | null;
        figure: number | null;
        functionClass: string | null;
        surfaceType: string | null;
        flow: string | null;
        yearBuilt: string | null;
        comment: string | null;
        width: number | null;
    },
    amenitiesString: string | null;
}

export function BikepathPopup({ data, graphic, view }: Props) {
    const t = useTranslations("esrimap.poi");
    const { isMobile } = useMapContext();

    const handleZoomClick = () => {
        if (!view || !graphic?.geometry) return;
        view.goTo(graphic);
    };

    return (
        <ThemeProvider theme={theme}>
            <CalcitePanel style={panelWrapperCss}>
                <Grid container display="flex" direction="column" justifyContent="space-between" flexGrow={1}>
                    <Grid sx={contentOuterGridSx}>
                        <Grid sx={contentInnerGridSx}>
                            <Stack spacing={2} direction="row" display="flex" width="100%">
                                <MainImage alt="Bikepath" src="/esri/custom/bike.svg"/>
                                <Stack direction="row" spacing={3} display="flex" justifyContent="space-between" width={"calc(100% - 60px)"}>
                                    <Stack display="flex" alignItems="center">
                                        <Typography variant="body1" fontSize={14}>{t("length")}</Typography>
                                        <Typography variant="body2" sx={{ ...textBoldBlueSx }}>{data?.amenities?.width ? `${data?.amenities?.width} км` : "-"}</Typography>
                                    </Stack>
                                    <Stack display="flex" alignItems="center">
                                        <Typography variant="body1" fontSize={14}>{t("heading")}</Typography>
                                        <Typography variant="body2" sx={textBoldBlueSx}>{data?.amenities?.flow || "-"}</Typography>
                                    </Stack>
                                    <Stack display="flex" alignItems="center">
                                        <Typography variant="body1" fontSize={14}>{t("surface")}</Typography>
                                        <Typography variant="body2" sx={textBoldBlueSx}>{data?.amenities?.surfaceType || "-"}</Typography>
                                    </Stack>
                                </Stack>
                            </Stack>
                        </Grid>
                        <Grid sx={{ ...contentInnerGridSx }}>
                            <Stack width="100%" spacing={2}>
                                <Stack direction="row" spacing={2} sx={{ px: 1.5, py: 1, bgcolor: UI_COLOURS.LIGHT_BLUE, justifyContent: "space-between", width: "100%" }}>
                                    <Typography variant="body2" sx={keyFullRowSx}>{`${t("yearBuilt")} `}</Typography>
                                    <Typography variant="caption" sx={valueFullRowSx}>{data?.amenities?.yearBuilt || ""}</Typography>
                                </Stack>
                                <Stack direction="row" spacing={2} sx={{ px: 1.5, py: 1, justifyContent: "space-between", width: "100%" }}>
                                    <Typography variant="body2" sx={keyFullRowSx}>{`${t("functionClass")} `}</Typography>
                                    <Typography variant="caption" sx={valueFullRowSx}>{data?.amenities?.functionClass || ""}</Typography>
                                </Stack>
                                <Stack direction="row" spacing={2} sx={{ px: 1.5, py: 1, bgcolor: UI_COLOURS.LIGHT_BLUE, justifyContent: "space-between", width: "100%" }}>
                                    <Typography variant="body2" sx={keyFullRowSx}>{`${t("sign")} `}</Typography>
                                    <Typography variant="caption" sx={valueFullRowSx}>{data?.amenities?.sign || ""}</Typography>
                                </Stack>
                                <Stack direction="row" spacing={2} sx={{ px: 1.5, py: 1, justifyContent: "space-between", width: "100%" }}>
                                    <Typography variant="body2" sx={keyFullRowSx}>{`${t("comment")} `}</Typography>
                                    <Typography variant="caption" sx={valueFullRowSx}>{data?.amenities?.comment || ""}</Typography>
                                </Stack>
                                <Stack direction="row" spacing={2} sx={{ px: 1.5, py: 1, bgcolor: UI_COLOURS.LIGHT_BLUE, justifyContent: "space-between", width: "100%" }}>
                                    <Typography variant="body2" sx={keyFullRowSx}>{`${t("source")} `}</Typography>
                                    <Typography variant="caption" sx={valueFullRowSx}>{data?.operator || ""}</Typography>
                                </Stack>
                            </Stack>
                        </Grid>
                    </Grid>
                    <Stack direction="row-reverse" spacing={0.5} sx={buttonsStackSx}>
                        <ZoomToButton isMobile={isMobile} title={t("zoomTo")} onClick={handleZoomClick} />
                    </Stack>
                </Grid>
            </CalcitePanel>
        </ThemeProvider>
    )
}