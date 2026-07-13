"use client"


import dynamic from "next/dynamic";
import { useTranslations } from "next-intl";
import Image from "next/image";
import { Chip, Grid, Stack, Typography, ThemeProvider } from "@mui/material";

const CalcitePanel = dynamic(
    () =>
        import("@esri/calcite-components-react").then(
            (mod) => mod.CalcitePanel
        ),
    { ssr: false }
);

import { basePath } from "@/shared/utils";
import {
    buttonsStackSx, panelWrapperCss, parkingFacilitySvgCss,
    parkingFacilitySx, keyHalfRowSx, rowStackNoWrapSx,
    rowStackWrapSx, valueHalfRowSx, theme, UI_COLOURS, useMapContext,
    textBolderBlueSx, textBoldBlueSx
} from "@/features/imap";
import { IconTooltip, MainImage, RouteEndButton, RouteStartButton, ZoomToButton } from "./Common";

type Props = {
    data: IParking;
    graphic: __esri.Graphic;
    view: __esri.MapView | null;
}

interface IParking {
    capacity: string | null;
    closeCity: string | null;
    direction: string | null;
    email: string | null;
    facilities: IFacility;
    facilitiesDetailed: IFacilityDetail[] | null;
    name: string | null;
    operator: string | null;
    organizationId: string | null;
    price: string | null;
    roadId: string | null;
    siteId: string | null;
    truckSpaces: string | null;
    available: number | null;
    operatingHours: {
        label: string | null;
        startTime: string | null;
    }
}

interface IFacility {
    autoservice: boolean | null;
    baths: number | null;
    carWash: boolean | null;
    fence: boolean | null;
    gasStation: boolean | null;
    hotel: boolean | null;
    internet: boolean | null;
    lights: boolean | null;
    refriger: number | null;
    restaurant: string | null;
    security: boolean | null;
    videoControl: boolean | null;
    wc: number | null;
}

interface IFacilityDetail {
    value: Facility | string | null;
    name: string | null;
    count: number | null;
}

enum Facility {
    AUTOSERVICE = "autoservice",
    BATHS = "baths",
    CARWASH = "carWash",
    FENCE = "fence",
    GAS_STATION = "gasStation",
    HOTEL = "hotel",
    INTERNET = "internet",
    LIGHTS = "lights",
    REFRIGER = "refriger",
    RESTAURANT = "restaurant",
    SECURITY = "security",
    VIDEO_CONTROL = "videoControl",
    WC = "wc"
}

interface IIconInfo {
    src: string;
    alt: string;
}

const facilities: Record<Facility | string, IIconInfo> = {
    [Facility.WC]: {
        src: `${basePath}/esri/custom/wc.svg`,
        alt: "WC",
    },
    [Facility.BATHS]: {
        src: `${basePath}/esri/custom/bathroom.svg`,
        alt: "Bathroom",
    },
    [Facility.RESTAURANT]: {
        src: `${basePath}/esri/custom/restaurant.svg`,
        alt: "Restaurant",
    },
    [Facility.GAS_STATION]: {
        src: `${basePath}/esri/custom/gas_station_white.svg`,
        alt: "GasStation",
    },
    [Facility.INTERNET]: {
        src: `${basePath}/esri/custom/wifi.svg`,
        alt: "WiFi",
    },
    [Facility.CARWASH]: {
        src: `${basePath}/esri/custom/car_wash.svg`,
        alt: "CarWash",
    },
    [Facility.AUTOSERVICE]: {
        src: `${basePath}/esri/custom/car_repair.svg`,
        alt: "AutoService",
    },
    [Facility.HOTEL]: {
        src: `${basePath}/esri/custom/hotel.svg`,
        alt: "Hotel",
    },
    [Facility.LIGHTS]: {
        src: `${basePath}/esri/custom/lightning.svg`,
        alt: "Lightning",
    },
    [Facility.SECURITY]: {
        src: `${basePath}/esri/custom/guard.svg`,
        alt: "Security",
    },
    [Facility.FENCE]: {
        src: `${basePath}/esri/custom/fence.svg`,
        alt: "Fence",
    },
    [Facility.VIDEO_CONTROL]: {
        src: `${basePath}/esri/custom/camera.svg`,
        alt: "VideoControl",
    },
    [Facility.REFRIGER]: {
        src: `${basePath}/esri/custom/refriger.svg`,
        alt: "Refriger",
    },
};

const Facilities: React.FC<{ data: IParking, facilities: Record<Facility | string, IIconInfo> }> = ({ data, facilities }) => {
    return (
        <>
            {(data?.facilitiesDetailed || []).map((f: IFacilityDetail, index) => {
                const facility = f?.value && facilities[f.value];
                if (facility && typeof f?.count === "number") {
                    return (
                        <Stack key={index} direction="row" display="flex">
                            <Grid sx={{ ...parkingFacilitySx, bgcolor: UI_COLOURS.BLUE, borderTopRightRadius: "0px", borderBottomRightRadius: "0px" }}>
                                <IconTooltip title={f?.name || ""} offset={[0, - 4]}>
                                    <Image src={facility.src} alt={facility.alt} height={25} width={25} style={parkingFacilitySvgCss} />
                                </IconTooltip>
                            </Grid>
                            <Grid sx={{ ...parkingFacilitySx, bgcolor: UI_COLOURS.YELLOW, borderTopLeftRadius: "0px", borderBottomLeftRadius: "0px" }}>
                                {formatNumber(f?.count) && (
                                    <Typography variant="body2" sx={{ color: UI_COLOURS.BLUE }}>{formatNumber(f?.count)}</Typography>
                                )}
                            </Grid>
                        </Stack>
                    )
                } else if (facility) {
                    return (
                        <Grid key={index} sx={{ ...parkingFacilitySx, bgcolor: UI_COLOURS.BLUE }}>
                            <IconTooltip title={f?.name || ""} offset={[0, - 4]}>
                                <Image src={facility.src} alt={facility.alt} height={25} width={25} style={parkingFacilitySvgCss} />
                            </IconTooltip>
                        </Grid>
                    )
                }
            })}
        </>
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

const formatNumber = (value: number | null) => {
    if (typeof value === "number") {
        return `${value}`;
    }
    return "";
};

const calculateAvailableLabel = (available: number | null, capacity: string | null) => {
    if (typeof available === "number" && capacity) {
        return `${available}/${capacity}`;
    }
    return "";
};

export function ParkingPopup({ data, graphic, view }: Props) {
    const { isMobile } = useMapContext();
    const t = useTranslations("esrimap.poi");

    const isFull = !data?.available;

    const handleZoomClick = () => {
        if (!view || !graphic?.geometry) return;
        view.goTo(graphic);
    };

    return (
        <ThemeProvider theme={theme}>
            <CalcitePanel style={panelWrapperCss} >
                <Grid container spacing={1.5} alignItems="flex-start" justifyContent="space-between" pt="5px">
                    <Stack direction="row" spacing={1}>
                        <MainImage alt="Parking" src="/esri/custom/parking.svg" />
                        <Stack spacing={1}>
                            <Stack direction="row" spacing={1}>
                                {data?.capacity && (
                                    <Stack direction="row" spacing={1} sx={{ alignItems: "center", justifyContent: "space-between", p: 1 }}>
                                        <RowImageElement src={`${basePath}/esri/custom/garage.svg`} alt="Cars" />
                                        <Typography variant="body1" sx={textBolderBlueSx}>{data?.capacity}</Typography>
                                    </Stack>
                                )}
                                {data?.truckSpaces && (
                                    <Stack direction="row" spacing={1} sx={{ alignItems: "center", justifyContent: "space-between", p: 1 }}>
                                        <RowImageElement src={`${basePath}/esri/custom/truck.svg`} alt="Trucks" />
                                        <Typography variant="body1" sx={textBolderBlueSx}>{data?.truckSpaces}</Typography>
                                    </Stack>
                                )}
                            </Stack>
                            <Stack direction="row" spacing={1}>
                                <Grid display="flex" alignItems="center">
                                    <Grid mr="3px">
                                        <Image src={`${basePath}/esri/custom/location_on.svg`} alt="Location" height={20} width={20} style={{ width: "auto" }} />
                                    </Grid>
                                    <Stack direction="row" spacing={0.5}>
                                        {(graphic?.geometry as __esri.Point)?.x && (
                                            <Typography variant="body2" sx={textBoldBlueSx}>
                                                {((graphic.geometry as __esri.Point).x).toFixed(2)} <span>{", "}</span>
                                            </Typography>
                                        )}
                                        {(graphic?.geometry as __esri.Point)?.y && (
                                            <Typography variant="body2" sx={textBoldBlueSx}>
                                                {((graphic.geometry as __esri.Point).y).toFixed(2)}
                                            </Typography>
                                        )}
                                    </Stack>
                                </Grid>
                            </Stack>
                        </Stack>
                    </Stack>
                    <Stack direction="row" spacing={1}>
                        <Stack spacing={1}>
                            <Grid sx={{ display: "flex", alignItems: "center", justifyContent: "space-around" }}>
                                <Image src={`${basePath}/esri/custom/garage_check.svg`} alt="GarageCheck" height={30} width={30} />
                            </Grid>
                            {calculateAvailableLabel(data?.available, data?.capacity)
                                ? <Chip
                                    label={calculateAvailableLabel(data?.available, data?.capacity)}
                                    title={t("availableSpaces")}
                                    size="small"
                                    sx={{
                                        fontWeight: 600,
                                        color: UI_COLOURS.WHITE,
                                        bgcolor: isFull ? UI_COLOURS.RED : UI_COLOURS.GREEN,
                                        height: "30px",
                                        width: "fit-content",
                                        borderRadius: "4px",
                                        fontSize: "16px"
                                    }}
                                />
                                : <Chip
                                    label={"-/-"}
                                    title={t("availableSpaces")}
                                    size="small"
                                    sx={{
                                        ...textBoldBlueSx,
                                        bgcolor: UI_COLOURS.LIGHT_GREY,
                                        height: "30px",
                                        width: "fit-content",
                                        borderRadius: "4px",
                                        fontSize: "16px"
                                    }}
                                />
                            }
                        </Stack>
                    </Stack>
                </Grid>
                <Grid mt={2} overflow="hidden">
                    <Stack direction="row" spacing={3} sx={{ ...rowStackWrapSx, justifyContent: "flex-start", bgcolor: UI_COLOURS.LIGHT_BLUE }}>
                        <Stack direction="row" spacing={1} sx={{ alignItems: "center", justifyContent: "space-between", p: 1, width: "100%" }}>
                            <RowImageElement src={`${basePath}/esri/custom/calendar.svg`} alt="WorkingHours" />
                            <Typography variant="body2" sx={textBolderBlueSx}>{data?.operatingHours?.label || "-"}</Typography>
                        </Stack>
                    </Stack>
                </Grid>
                <Grid mt={1.5} overflow="hidden">
                    <Stack direction="row" spacing={3} sx={{ ...rowStackWrapSx, justifyContent: "flex-start", bgcolor: UI_COLOURS.WHITE }}>
                        <Stack direction="row" spacing={1} sx={{ alignItems: "center", justifyContent: "space-between", p: 1, width: "100%" }}>
                            <RowImageElement src={`${basePath}/esri/custom/cash.svg`} alt="Cash" />
                            <Typography variant="body2" sx={textBolderBlueSx}>{`${data?.price && data.price.trim() ? data.price : "-"} `}</Typography>
                        </Stack>
                    </Stack>
                    <Stack direction="row" spacing={1} sx={{ ...rowStackWrapSx, justifyContent: "center", bgcolor: UI_COLOURS.WHITE }}>
                        <Facilities data={data} facilities={facilities} />
                    </Stack>
                    <Stack direction="row" spacing={2} sx={{ ...rowStackNoWrapSx, bgcolor: UI_COLOURS.LIGHT_BLUE }}>
                        <Typography variant="caption" sx={keyHalfRowSx}>
                            {`${t("direction")} `}
                            <Typography variant="caption" sx={valueHalfRowSx}>{data?.direction || ""}</Typography>
                        </Typography>
                        <Typography variant="caption" sx={keyHalfRowSx}>
                            {`${t("road")} `}
                            <Typography variant="caption" sx={keyHalfRowSx}>&#8470;</Typography>
                            <Typography variant="caption" sx={keyHalfRowSx}>{": "}</Typography>
                            <Typography variant="caption" sx={valueHalfRowSx}>{data?.roadId || ""}</Typography>
                        </Typography>
                    </Stack>
                    <Stack direction="row" spacing={2} sx={{ ...rowStackNoWrapSx, bgcolor: UI_COLOURS.WHITE }}>
                        <Typography variant="caption" sx={keyHalfRowSx}>
                            {`${t("nextTo")} `}
                            <Typography variant="caption" sx={valueHalfRowSx}>{data?.closeCity || ""}</Typography>
                        </Typography>
                    </Stack>
                    <Stack direction="row" spacing={2} sx={{ ...rowStackNoWrapSx, bgcolor: UI_COLOURS.LIGHT_BLUE }}>
                        <Typography variant="caption" sx={keyHalfRowSx}>
                            {`${t("operator")} `}
                            <Typography variant="caption" sx={valueHalfRowSx}>{data?.operator || ""}</Typography>
                        </Typography>
                        <Typography variant="caption" sx={keyHalfRowSx}>
                            {`${t("email")} `}
                            <Typography variant="caption" sx={valueHalfRowSx}>{data?.email || ""}</Typography>
                        </Typography>
                    </Stack>
                </Grid>
                <Stack direction="row-reverse" spacing={0.5} sx={buttonsStackSx}>
                    {/* <RouteEndButton isMobile={isMobile} title={t("routeEnd")} onClick={() => { }} />
                    <RouteStartButton isMobile={isMobile} title={t("routeStart")} onClick={() => { }} /> */}
                    <ZoomToButton isMobile={isMobile} title={t("zoomTo")} onClick={handleZoomClick} />
                </Stack>
            </CalcitePanel>
        </ThemeProvider>
    );
}
