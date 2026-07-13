"use client"


import dynamic from "next/dynamic";
import { useTranslations, useLocale } from "next-intl";
import Image from "next/image";
import { Grid, Stack, ThemeProvider, Typography } from "@mui/material";

const CalcitePanel = dynamic(
    () =>
        import("@esri/calcite-components-react").then(
            (mod) => mod.CalcitePanel
        ),
    { ssr: false }
);

import { basePath } from "@/shared/utils";
import {
    panelWrapperCss, contentOuterGridSx, contentInnerGridSx,
    buttonsStackSx, theme, textBoldBlueSx,
    useMapContext, UI_COLOURS, rowStackWrapSx, textBolderBlueSx,
} from "@/features/imap";
import { ZoomToButton, MainImageZone } from "./Common";
import React from "react";

export type Props = {
    data: IParkingZone;
    graphic: __esri.Graphic;
    view: __esri.MapView | null;
}

interface IParkingZone {
    name: string | null;
    parkingZoneId: ParkingZoneId | string | null;
    operatingHours: IOperatingHour[];
    operatingHoursString: string | null;
    tariffs: ITariff[];
}

enum ParkingZoneId {
    BLUE_ZONE = "blue-zone",
    GREEN_ZONE = "green-zone"
}

interface IOperatingHour {
    applicableDays: string | null;
    startTime: string | null;
    endTime: string | null;
}

interface ITariff {
    id: string | null;
    tariffName: string | null;
    chargingPolicy: string | null;
    chargeBands: IChargeBand[];
    maxParkingDuration: IMaxDuration | null;
}

interface IChargeBand {
    startTime: string | null;
    endTime: string | null;
    amount: number | null;
    currency: string | null;
}

interface IMaxDuration {
    duration: string | null;
    value: string | null;
    unit: string | null;
}

const ZoneAvatar: React.FC<{ parkingZoneId: string | null, locale: string | null }> = ({ parkingZoneId, locale }) => {
    let src = "";
    if (parkingZoneId === ParkingZoneId.BLUE_ZONE) {
        if (locale === "en") {
            src = "/esri/custom/blue_zone_en.svg";
        } else {
            src = "/esri/custom/blue_zone_bg.svg";
        }
    } else if (parkingZoneId === ParkingZoneId.GREEN_ZONE) {
        if (locale === "en") {
            src = "/esri/custom/green_zone_en.svg";
        } else {
            src = "/esri/custom/green_zone_bg.svg";
        }
    };

    return (
        <MainImageZone src={src} alt="Zone" />
    )
};

const WorkingHours: React.FC<{ data: IParkingZone }> = ({ data }) => {
    if (data?.operatingHours?.length) {
        return (
            <Stack direction="row" flexWrap="wrap" width="100%" justifyContent="space-between">
                {data.operatingHours.map((op, index) => {
                    return (
                        <Grid key={index} display="inline-flex" mr={1} alignItems="center">
                            <Typography variant="caption" mr={1}>{op.applicableDays}</Typography>
                            <Typography variant="body2" mr={0.5} sx={textBolderBlueSx}>{op.startTime || ""}</Typography>
                            <Typography variant="body2" mx={0.5} sx={textBolderBlueSx}>{"-"}</Typography>
                            <Typography variant="body2" ml={0.5} sx={textBolderBlueSx}>{op.endTime || ""}</Typography>
                        </Grid>
                    )
                })}
            </Stack>
        )
    }
    return (
        <Typography variant="body2" sx={textBolderBlueSx}>{"-"}</Typography>
    )
};

const TabImageElement: React.FC<{ src: string, alt: string }> = ({ src, alt }) => {
    const dimensions = { minHeight: "24px", minWidth: "24px", maxHeight: "24px", maxWidth: "24px" };
    return (
        <Grid sx={{ ...dimensions, padding: "5px 0px", borderRadius: "4px" }}>
            <Image alt={alt} src={src} width={"24"} height={"24"} style={{ ...dimensions, objectFit: "contain" }} />
        </Grid>
    )
};

const RowImageElement: React.FC<{ src: string, alt: string }> = ({ src, alt }) => {
    const dimensions = { minWidth: "25px", maxWidth: "25px", minHeight: "25px", maxHeight: "25px" };
    return (
        <Grid size={6} style={dimensions}>
            <Image alt={alt} src={src} height={25} width={25} style={dimensions} />
        </Grid>
    )
};

const getPrice = (data: IParkingZone) => {
    let price = "";
    let currency = "";
    if (data?.tariffs?.length && data.tariffs[0]?.chargeBands?.length) {
        if (typeof data.tariffs[0].chargeBands[0].amount === "number") {
            price = String(data.tariffs[0].chargeBands[0].amount);
        }
        if (data.tariffs[0].chargeBands[0].currency) {
            currency = data.tariffs[0].chargeBands[0].currency;
        }
    }
    if (price && currency) {
        return `${price}/${currency}`;
    }
    return "-/-";
};

const getChargingPolicy = (data: IParkingZone) => {
    if (data?.tariffs?.length && data.tariffs[0]?.chargingPolicy) {
        return data.tariffs[0].chargingPolicy;
    }
    return "-";
};

const getMaxDuration = (data: IParkingZone) => {
    if (data?.tariffs?.length && data.tariffs[0]?.maxParkingDuration?.duration) {
        return data.tariffs[0].maxParkingDuration.value;
    }
    return "";
};

const getMaxDurationUnit = (data: IParkingZone) => {
    if (data?.tariffs?.length && data.tariffs[0]?.maxParkingDuration?.unit) {
        return data.tariffs[0].maxParkingDuration.unit;
    }
    return "-";
};

export function ParkingZonePopup({ data, graphic, view }: Props) {
    const { isMobile } = useMapContext();
    const locale = useLocale();
    const t = useTranslations("esrimap.poi");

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
                            <Stack spacing={2} direction="row" display="flex" width="100%" mt={1}>
                                <ZoneAvatar parkingZoneId={data?.parkingZoneId} locale={locale} />
                                <Stack direction="row" spacing={2} display="flex" justifyContent="flex-end" width="100%">
                                    <Stack display="flex" alignItems="center" flexBasis="25%">
                                        <TabImageElement alt="Price" src={`${basePath}/esri/custom/cash.svg`} />
                                        <Typography variant="body2" sx={{ ...textBoldBlueSx }}>{getPrice(data)}</Typography>
                                        <Typography variant="body1" fontSize={12}>{getChargingPolicy(data)}</Typography>
                                    </Stack>
                                    <Stack display="flex" alignItems="center" flexBasis="25%">
                                        <TabImageElement alt="Duration" src={`${basePath}/esri/custom/clock_arrow_up.svg`} />
                                        <Typography variant="body2" sx={{ ...textBoldBlueSx, minHeight: "18px" }}>{getMaxDuration(data)}</Typography>
                                        <Typography variant="body1" fontSize={12}>{getMaxDurationUnit(data)}</Typography>
                                    </Stack>
                                </Stack>
                            </Stack>
                        </Grid>
                        <Grid mt={2} overflow="hidden">
                            <Stack direction="row" spacing={3} sx={{ ...rowStackWrapSx, bgcolor: UI_COLOURS.LIGHT_BLUE }}>
                                <Stack direction="row" alignItems="center" spacing={1} sx={{ justifyContent: "space-around", p: 1, width: "100%" }}>
                                    <RowImageElement src={`${basePath}/esri/custom/calendar.svg`} alt="WorkingHours" />
                                    <WorkingHours data={data} />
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