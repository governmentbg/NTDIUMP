"use client"


import dynamic from "next/dynamic";
import { useState } from "react";
import { useTranslations } from "next-intl";
import Image from "next/image";
import { Avatar, IconButton, Chip, Divider, Grid, Stack, Tab, Tabs, Box, ThemeProvider, Typography } from "@mui/material";

const CalcitePanel = dynamic(
    () =>
        import("@esri/calcite-components-react").then(
            (mod) => mod.CalcitePanel
        ),
    { ssr: false }
);

import { basePath } from "@/shared/utils";
import {
    ModeType, getModeColorHex, getModeBGColorHex, typeButtonPillSx, typeAvatarPillSx,
    routePillSx, panelWrapperCss, contentOuterGridSx, contentInnerGridSx, headerGridSx,
    buttonsStackSx, pointsGridSx, headerInnerStackSx, theme, useMapContext, UI_COLOURS
} from "@/features/imap";
import { ZoomToButton } from "./Common";

type Props = {
    data: IRoute;
    graphic: __esri.Graphic;
    view: __esri.MapView | null;
}

interface IRoute {
    id: string | null;
    type: ModeType;
    name: string | null;
    desription: string | null;
    weekdays: ITrip[];
    weekends: ITrip[];
}

interface ITrip {
    tripHeadsign: string | null;
    stopSequence: number | null;
    stopCode: string | null;
    stopName: string | null;
    stopId: string | null;
    arrivals: ISchedule[];
}

interface ISchedule {
    arrivalHour: string | null;
    arrivalTimes: string[];
}

const mapPropsByModeType = (type: ModeType, modeTranslation: Record<ModeType | string, string>) => {
    const props = {
        title: modeTranslation.Bus,
        source: `${basePath}/esri/custom/bus.svg`,
        alt: "Bus"
    }

    switch (type) {
        case "Subway":
            props.title = modeTranslation[type];
            props.source = `${basePath}/esri/custom/subway.svg`;
            props.alt = "Subway";
            break;
        case "Trolleybus":
            props.title = modeTranslation[type];
            props.source = `${basePath}/esri/custom/trolley.svg`;
            props.alt = "Trolley";
            break;
        case "Tram":
            props.title = modeTranslation[type];
            props.source = `${basePath}/esri/custom/tram.svg`;
            props.alt = "Tram";
            break;
        case "Bus":
            props.title = modeTranslation[type];
            props.source = `${basePath}/esri/custom/bus.svg`;
            props.alt = "Bus";
            break;
        case "Night":
            props.title = modeTranslation[type];
            props.source = `${basePath}/esri/custom/bus.svg`;
            props.alt = "Night Bus";
            break;
        default:
            props.title = modeTranslation.Bus;
            props.source = `${basePath}/esri/custom/bus.svg`;
            props.alt = "Bus";
    }

    return props;
};

const ModePill: React.FC<{ mode: ModeType, modeTranslation: Record<ModeType | string, string> }> = ({ mode, modeTranslation }) => {
    const avatarSx = {
        ...typeAvatarPillSx,
        backgroundColor: getModeBGColorHex(mode),
    };
    const props = mapPropsByModeType(mode, modeTranslation);
    return (
        <IconButton sx={typeButtonPillSx} >
            <Avatar title={props.title} src={props.source} alt={props.alt} sx={avatarSx} />
        </IconButton>
    )
};

const RoutePill: React.FC<{ mode: ModeType; name: string | null }> = ({ mode, name }) => {
    if (!name) return (<></>);
    return (
        <Chip
            label={name || ""}
            title={name || ""}
            sx={{
                ...routePillSx,
                color: "#ffffff",
                background: getModeColorHex(mode, name),
            }}
        />
    )
};

const ScheduleTable: React.FC<{ arrivals: ISchedule[] }> = ({ arrivals }) => {
    return (
        <Stack direction="column" spacing={2}>
            {arrivals.map((trip, index) => {
                return (
                    <Stack key={index} direction="row" sx={{ backgroundColor: index % 2 === 0 ? "#d6efff52" : "transparent", height: "fit-content", padding: "0 0.3rem" }}>
                        <Grid display="flex" justifyContent="flex-start" alignItems="center" width="2.2rem" minWidth="2.2rem">
                            <Typography variant="button" fontWeight={600}>{trip.arrivalHour}</Typography>
                        </Grid>
                        <Stack direction="row" display="flex" flexWrap="wrap" justifyContent="flex-start" alignItems="center">
                            {trip.arrivalTimes.map((time, index) => {
                                return (
                                    <Grid key={index} sx={{ margin: "0.2em", padding: "0.2em 0" }}>
                                        <Grid sx={{ padding: "0.1em 0.5em", border: "1px solid #03A9F4", borderRadius: "4px", minWidth: "2.5rem", width: "2.5rem", maxWidth: "2.5rem" }}>{time}</Grid>
                                    </Grid>
                                )
                            })}
                        </Stack>
                    </Stack>
                )
            })}
        </Stack>
    )
};

const ScheduleTabs: React.FC<{ tabValue: number, labelWeekdays: string, labelWeekends: string, onChange: (event: React.SyntheticEvent, value: any) => void }> = ({ tabValue, onChange, labelWeekends, labelWeekdays }) => {
    const tabSx = {
        justifyContent: "flex-start",
        fontSize: "smaller",
    };

    return (
        <Tabs
            value={tabValue}
            onChange={onChange}
            textColor="inherit"
            aria-label="full width tabs"
            sx={{ minHeight: "2.5em", height: "2.5em", borderBottom: "1px solid", borderColor: 'divider' }}
        >
            <Tab
                label={labelWeekdays}
                value={0}
                key="weekday"
                sx={{
                    ...tabSx,
                    backgroundColor: tabValue === 0 ? UI_COLOURS.BLUE : "#97cef08c",
                    color: tabValue === 0 ? UI_COLOURS.WHITE : UI_COLOURS.BLUE
                }} />
            <Tab
                label={labelWeekends}
                value={1}
                key="weekend"
                sx={{
                    ...tabSx,
                    backgroundColor: tabValue === 1 ? UI_COLOURS.BLUE : "#97cef08c",
                    color: tabValue === 1 ? UI_COLOURS.WHITE : UI_COLOURS.BLUE
                }}
            />
        </Tabs>
    )
};

export function RoutePopup({ data, graphic, view }: Props) {
    const [value, setValue] = useState(0);

    const { isMobile } = useMapContext();
    const t = useTranslations("esrimap.transport");

    const modeTranslation: Record<ModeType | string, string> = {
        Subway: t("subway"),
        Trolleybus: t("trolley"),
        Tram: t("tram"),
        Bus: t("bus"),
        Night: t("nightBus")
    };

    const firstStopName = (data?.weekdays?.length && data?.weekdays[0].stopName)
        || (data?.weekends?.length && data?.weekends[0].stopName) || "";

    const handleChange = (event: React.SyntheticEvent, newValue: number) => {
        setValue(newValue);
    };

    const handleZoomClick = () => {
        if (!view || !graphic?.geometry) return;
        view.goTo(graphic);
    };

    return (
        <ThemeProvider theme={theme}>
            <CalcitePanel style={panelWrapperCss} >
                <Grid container sx={headerGridSx}>
                    <Stack direction="row" spacing={0.5} sx={headerInnerStackSx}>
                        {data?.type && (
                            <ModePill mode={data?.type as ModeType} modeTranslation={modeTranslation} />
                        )}
                        {data?.type && (
                            <RoutePill mode={data?.type as ModeType} name={data?.name} />
                        )}
                        <Typography variant="caption" fontWeight={600}>{data?.desription || ""}</Typography>
                    </Stack>
                </Grid>
                <Grid sx={contentOuterGridSx}>
                    <Grid sx={contentInnerGridSx}>
                        <Grid sx={pointsGridSx}>
                            <Image src={`${basePath}/esri/custom/destination.svg`} alt="Point" height={20} width={20}
                                style={{ height: "100%", backgroundColor: UI_COLOURS.BLUE, borderRadius: "4px", transform: "rotate(-90deg)", padding: "3px" }} />
                        </Grid>
                        <Stack direction="column" spacing={0.5}>
                            <Grid>
                                <strong>{`${t("firstStop")} `}</strong>
                                <span>{firstStopName}</span>
                            </Grid>
                        </Stack>
                    </Grid>
                </Grid>
                <Box sx={{ ...contentOuterGridSx, padding: "0.3em 0em" }}>
                    <ScheduleTabs
                        tabValue={value}
                        onChange={handleChange}
                        labelWeekdays={t("weekdays")}
                        labelWeekends={t("weekends")} />
                    {value === 0 && data?.weekdays?.length && data.weekdays[0].arrivals?.length
                        ? <ScheduleTable arrivals={data.weekdays[0]?.arrivals} /> : null}
                    {value === 1 && data?.weekends?.length && data.weekends[0].arrivals?.length
                        ? <ScheduleTable arrivals={data.weekends[0]?.arrivals} /> : null}
                </Box>
                <Divider />
                <Stack direction="row-reverse" spacing={0.5} sx={buttonsStackSx}>
                    <ZoomToButton isMobile={isMobile} title={t("zoomTo")} onClick={handleZoomClick} />
                </Stack>
            </CalcitePanel>
        </ThemeProvider>
    )
}