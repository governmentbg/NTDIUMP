"use client"


import dynamic from "next/dynamic";
import React, { useEffect, useState } from "react";
import { useTranslations, useLocale } from "next-intl";
import Image from "next/image";
import { Avatar, IconButton, Chip, Divider, Grid, Stack, ThemeProvider, Link, Typography, Box, Tabs, Tab } from "@mui/material";

const CalcitePanel = dynamic(
    () =>
        import("@esri/calcite-components-react").then(
            (mod) => mod.CalcitePanel
        ),
    { ssr: false }
);

import {
    ModeType, getModeColorHex, getModeBGColorHex, typeButtonPillSx, typeAvatarPillSx, routePillSx,
    panelWrapperCss, contentOuterGridSx, contentInnerGridSx, stopsLeftGridSx, stopsRigthtGridSx,
    headerGridSx, buttonsStackSx, headerInnerStackSx, theme, useMapContext, STOP_TIMERS,
    routeRectPillSx, UI_COLOURS
} from "@/features/imap";
import { withBasePath, basePath } from "@/shared/utils";
import { RouteEndButton, RouteStartButton, ZoomToButton } from "./Common";

export type Props = {
    data: IStop;
    graphic: __esri.Graphic;
    view: __esri.MapView | null;
}

interface ITypeWithRoutes {
    [key: string]: string[]
}

interface IStop {
    code: string | null;
    name: string | null;
    organizationId: string | null;
    routes: IRoute[];
    stopTimesSource: string | null;
}

interface IRoute {
    commingInMinutes: number[];
    id: string | null;
    type: ModeType;
    name: string | null;
    headsign: string | null;
    distObjectId: number | null;
    shapeId: string | null;
}

interface IRouteSchedule {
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

interface ISelectedRoute {
    id: string | null;
    headsign: string | null;
    shapeId: string | null;
}

const defaulRouteSchedule: IRouteSchedule = {
    id: "",
    type: "Bus",
    name: "",
    desription: "",
    weekdays: [],
    weekends: []
};

const defaultSelectedRoute: ISelectedRoute = {
    id: "",
    headsign: "",
    shapeId: "",
};

const defaultRoutesFilter = "1=0";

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
        case "Rail":
            props.title = modeTranslation[type];
            props.source = `${basePath}/esri/custom/train.svg`;
            props.alt = "Rail";
            break;
        default:
            props.title = modeTranslation.Bus;
            props.source = `${basePath}/esri/custom/bus.svg`;
            props.alt = "Bus";
    }

    return props;
};

const ModeActionPill: React.FC<{ mode: ModeType, modeTranslation: Record<ModeType | string, string>, selectedMode?: string, onClick?: () => void }> = ({ mode, modeTranslation, selectedMode, onClick }) => {
    const bgColor = getModeBGColorHex(mode);
    const buttonSx = {
        ...typeButtonPillSx,
        opacity: !selectedMode || selectedMode === mode ? 1 : 0.3,
        width: "2.1rem",
        height: "2.1rem",
        "&:hover": {
            background: bgColor,
            outline: `3px solid ${bgColor}`
        }
    };
    const avatarSx = {
        ...typeAvatarPillSx,
        backgroundColor: bgColor,
        width: "2.1rem",
        height: "2.1rem",
        "& img:hover": {
            objectFit: mode === "Subway" ? "unset" : "scale-down"
        }
    };
    const props = mapPropsByModeType(mode, modeTranslation);
    return (
        <IconButton onClick={onClick} sx={buttonSx}>
            <Avatar title={props.title} src={props.source} alt={props.alt} sx={avatarSx} />
        </IconButton>
    )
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

const RouteActionPill: React.FC<{ mode: ModeType, id: string | null, name: string | null, onClick?: () => void }> = ({ mode, id, name, onClick }) => {
    if (!name || !id) return (<></>);
    const bgColor = getModeColorHex(mode, name);
    const style = mode === "Rail" ? routeRectPillSx : routePillSx;
    return (
        <Chip
            label={name}
            title={name}
            onClick={onClick}
            sx={{
                ...style,
                color: UI_COLOURS.WHITE,
                background: bgColor,
                "&:hover": {
                    background: bgColor,
                    outline: `3px solid ${bgColor}`
                },
                "& .MuiChip-label": {
                    padding: 0
                }
            }}
        />
    )
};

const RoutePill: React.FC<{ mode: ModeType, id: string | null, name: string | null, headsign: string | null, shapeId: string | null, selectedRoute?: ISelectedRoute }> = ({ mode, id, name, headsign, shapeId, selectedRoute }) => {
    if (!name || !id || !shapeId) return (<></>);
    const style = mode === "Rail" ? routeRectPillSx : routePillSx;
    return (
        <Chip
            label={name}
            title={name}
            sx={{
                ...style,
                color: UI_COLOURS.WHITE,
                background: getModeColorHex(mode, name),
                opacity: selectedRoute && selectedRoute?.id === id && selectedRoute?.headsign === headsign && selectedRoute?.shapeId === shapeId ? 0.5 : 1,
                "& .MuiChip-label": {
                    padding: 0
                }
            }}
        />
    )
};

const Minutes: React.FC<{ minutes: number[], arrivesAfterLabel: string, afterLabel: string, minutesLabel: string, showSelected?: boolean }> = ({ minutes, arrivesAfterLabel, afterLabel, minutesLabel, showSelected }) => {
    if (!minutes.length) return null;
    const [first, ...rest] = minutes;
    return (
        <Grid container spacing={1} display="flex" justifyContent="flex-end">
            <Typography sx={{ marginRight: "10px", fontSize: "0.8rem" }}>{showSelected ? arrivesAfterLabel : afterLabel}</Typography>
            <Stack
                direction="row"
                divider={<Divider orientation="vertical" flexItem />}
                spacing={0.5}
            >
                <Typography sx={{ fontSize: "1.2rem", fontWeight: 800, textAlign: "end", width: "25px", maxWidth: "25px", lineHeight: "1" }}>{first}</Typography>
                {rest.length > 0 && rest.map((item, index) => {
                    return (
                        <Typography key={item + index} style={{ opacity: 0.75, textAlign: "end", width: "25px", maxWidth: "25px", fontSize: "0.8rem" }}>{item}</Typography>
                    )
                })}
            </Stack>
            <Typography sx={{ opacity: 0.75, textAlign: "end", fontSize: "0.8rem" }}>{` ${minutesLabel}`}</Typography>
        </Grid>
    );
};

const ScheduleTable: React.FC<{ arrivals: ISchedule[] }> = ({ arrivals }) => {
    return (
        <Stack direction="column" spacing={2}>
            {arrivals?.map((trip, index) => {
                return (
                    <Stack key={index} direction="row" sx={{ backgroundColor: index % 2 === 0 ? UI_COLOURS.LIGHT_BLUE : "transparent", height: "fit-content", padding: "0 0.3rem" }}>
                        <Grid display="flex" justifyContent="flex-start" alignItems="center" width="2.2rem" minWidth="2.2rem">
                            <Typography variant="button" fontWeight={600}>{trip.arrivalHour}</Typography>
                        </Grid>
                        <Stack direction="row" display="flex" flexWrap="wrap" justifyContent="flex-start" alignItems="center">
                            {trip.arrivalTimes?.map((time, index) => {
                                return (
                                    <Grid key={index} sx={{ margin: "0.2em", padding: "0.2em 0" }}>
                                        <Grid sx={{ padding: "0.1em 0.5em", border: `1px solid ${UI_COLOURS.MID_BLUE}`, borderRadius: "4px", minWidth: "2.5rem", width: "2.5rem", maxWidth: "2.5rem" }}>{time}</Grid>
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

const Headsign: React.FC<{ headsign: string | null }> = ({ headsign }) => {
    return (
        <Grid width="100%" display="flex" mt="2px" gap="1px" alignItems="center">
            {headsign && (
                <>
                    <Image src={`${basePath}/esri/custom/solid_triangle.svg`} alt="Direction" height={15} width={15} style={{ minWidth: "15px", maxWidth: "15px", minHeight: "15px", maxHeight: "15px" }} />
                    <Typography variant="overline">{headsign}</Typography>
                </>
            )}
        </Grid>
    )
};

const getModesWithRoutes = (routes: IRoute[]) => {
    const typesWithRoutes: ITypeWithRoutes = {};
    if (!routes) return typesWithRoutes;

    const types = new Set<ModeType>();
    routes.forEach((i) => types.add(i.type));
    types.forEach((t: ModeType) => {
        typesWithRoutes[t] = [];
    })
    routes.forEach((v) => {
        if (typesWithRoutes.hasOwnProperty(v.type)) {
            if (v?.name) {
                typesWithRoutes[v.type].push(v.name)
            }
        }
    })
    return typesWithRoutes;
};

const getRoutesFilterBySelectedMode = (routes: IRoute[], selectedMode: ModeType | string) => {
    if (!routes) return "";
    const ids: string[] = [];
    routes.forEach((r) => {
        if (r?.type === selectedMode) {
            ids.push(`'${r.shapeId}'`);
        }
    })
    return `shape_id IN (${ids.join(", ")})`;
};

const getRoutesFilterBySelectedRoute = (routes: IRoute[], id: string | null, headsign: string | null, shapeId: string | null) => {
    if (!routes || !id || !headsign || !shapeId) return "";
    let _id = "";
    routes.forEach((r) => {
        if (r?.id === id && r?.headsign === headsign && r?.shapeId === shapeId) {
            _id = `'${r.shapeId}'`;
        }
    })
    return `shape_id IN (${_id})`;
};

const getRouteObjectBySelectedRoute = (routes: IRoute[], selectedRoute: ISelectedRoute) => {
    if (!selectedRoute?.id || !selectedRoute?.headsign || !selectedRoute?.shapeId) return undefined;
    return routes?.find((r) => r?.id === selectedRoute.id && r?.headsign === selectedRoute.headsign && r?.shapeId === selectedRoute.shapeId);
};

const getRoutesFilter = (routes: IRoute[]) => {
    if (!routes) return "";
    const ids: string[] = [];
    routes.forEach((r) => {
        ids.push(`'${r.shapeId}'`);
    })
    return `shape_id IN (${ids.join(", ")})`;
};

const getRouteComingInMinutes = (route: IRoute, refetchedRoutes: IRoute[]) => {
    if (!route?.id) return [];
    if (!refetchedRoutes.length) return route?.commingInMinutes || [];
    if (route?.headsign || route?.shapeId) {
        return refetchedRoutes.find((x) => x?.id === route?.id && x?.headsign === route?.headsign && x?.shapeId === route?.shapeId)?.commingInMinutes || []
    } else {
        return refetchedRoutes.find((x) => x?.id === route.id)?.commingInMinutes || [];
    }
};

export function StopPopup({ data, graphic, view }: Props) {
    const [refetchedRoutes, setRefetchedRoutes] = useState<IRoute[]>(data?.routes || []);
    const [selectedMode, setSelectedMode] = useState<ModeType | string>("");
    const [selectedRoute, setSelectedRoute] = useState<ISelectedRoute>(defaultSelectedRoute);
    const [routeSchedule, setRouteSchedule] = useState<IRouteSchedule>(defaulRouteSchedule);
    const [openSchedule, setOpenSchedule] = useState<boolean>(false);
    const [tabValue, setTabValue] = useState(0);
    const [routesFilter, setRoutesFilter] = useState<string>(defaultRoutesFilter);
    const [loadingSchedule, setLoadingSchedule] = useState<boolean>(false);

    const { getProvisionalRouteSublayers, isMobile } = useMapContext();
    const locale = useLocale();
    const t = useTranslations("esrimap.transport");

    const modeTranslation: Record<ModeType | string, string> = {
        Subway: t("subway"),
        Trolleybus: t("trolley"),
        Tram: t("tram"),
        Bus: t("bus"),
        Night: t("nightBus")
    };

    const modesWithRoutes: ITypeWithRoutes = getModesWithRoutes(refetchedRoutes);
    const routeObject: IRoute | undefined = getRouteObjectBySelectedRoute(refetchedRoutes, selectedRoute);

    const selectedStopId = view?.popup?.viewModel?.selectedFeature?.attributes?.objectid || null;
    const currentStopId = graphic?.attributes?.objectid as number | string | undefined;

    const isCurrent = !!currentStopId && selectedStopId === currentStopId;

    const handleRoutesFilter = (newFilter: string) => {
        if (isCurrent && newFilter) {
            setRoutesFilter(newFilter);
        } else if (!selectedStopId) {
            setRoutesFilter(defaultRoutesFilter);
        }
    };

    const handleRoutesVisibility = (visible: boolean, filter: string = defaultRoutesFilter) => {
        const routeLayers = getProvisionalRouteSublayers();
        routeLayers.forEach((l) => {
            l.visible = visible;
            l.definitionExpression = visible ? filter : "1=0";
        });
    };

    if (isCurrent) {
        handleRoutesVisibility(true, routesFilter);
    }

    useEffect(() => {
        if (!view || !isCurrent) return;

        handleRoutesFilter(getRoutesFilter(data.routes));

        let intervalId: ReturnType<typeof setInterval> | null = null;
        let timeoutId: ReturnType<typeof setTimeout> | null = null;
        let isPending: boolean = false;

        const handleRoutesUpdate = async () => {
            if (isPending || !currentStopId) return;
            isPending = true;
            try {
                await handleRoutesRefetch(String(currentStopId));
            } finally {
                isPending = false;
            }
        };

        handleRoutesUpdate();

        intervalId = setInterval(() => {
            handleRoutesUpdate();
        }, STOP_TIMERS.FETCH_INTERVAL_MS);

        timeoutId = setTimeout(() => {
            if (intervalId) {
                clearInterval(intervalId);
                intervalId = null;
            }
        }, STOP_TIMERS.MAX_DURATION_MS);

        return () => {
            if (intervalId) clearInterval(intervalId);
            if (timeoutId) clearTimeout(timeoutId);
            handleRoutesVisibility(false);
            console.log("unmounted", currentStopId)
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [view, isCurrent]);

    const handleModeClick = (mode: ModeType | string) => {
        if (mode === selectedMode) {
            setSelectedRoute(defaultSelectedRoute);
            setSelectedMode("");
            handleRoutesFilter(getRoutesFilter(data.routes));
        } else {
            setSelectedMode(mode);
            setSelectedRoute(defaultSelectedRoute);
            handleRoutesFilter(getRoutesFilterBySelectedMode(data.routes, mode));
        }
    };

    const handleRouteClick = (id: string | null, headsign: string | null, shapeId: string | null) => {
        if (!id && !headsign && !shapeId) return;
        const route: ISelectedRoute = {
            id: id || "",
            headsign: headsign || "",
            shapeId: shapeId || ""
        }
        if (!selectedRoute?.id && !selectedRoute?.headsign && !selectedRoute?.shapeId) {
            setSelectedRoute(route);
            handleRoutesFilter(getRoutesFilterBySelectedRoute(data.routes, route.id, route.headsign, route.shapeId));
            return;
        }
        setSelectedRoute(defaultSelectedRoute);
        handleRoutesFilter(getRoutesFilter(data.routes));
    };

    const handleRouteBackClick = () => {
        setSelectedRoute(defaultSelectedRoute);
        setSelectedMode("");
        handleRoutesFilter(getRoutesFilter(refetchedRoutes));
    };

    const handleScheduleClick = async (stopCode: string | null, distObjectId: number | null, headsign: string | null) => {
        if (!stopCode || !distObjectId) return;
        setLoadingSchedule(true);
        try {
            const res = await fetch(withBasePath(`/api/popups/routeschedule`), {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    objectId: distObjectId,
                    stopCode: stopCode,
                    headsign: headsign,
                    locale: locale,
                })
            });
            const data = await res.json();
            setRouteSchedule(data);
            setOpenSchedule(true);
        } catch (error) {
            setRouteSchedule(defaulRouteSchedule);
            setOpenSchedule(true);
        } finally {
            setLoadingSchedule(false);
        }
    };

    const handleScheduleBackClick = () => {
        setOpenSchedule(false);
        if (!routeObject) {
            setSelectedRoute(defaultSelectedRoute);
            setSelectedMode("");
        }
    };

    const handleRoutesRefetch = async (stopId: string) => {
        if (!stopId) return;
        const _url = withBasePath(`/api/popups/stops/${stopId}`);
        const url = new URL(_url, window.location.origin);
        if (locale === "en" || locale === "bg") {
            url.searchParams.set("locale", locale);
        };
        try {
            const res = await fetch(url);
            const data = await res.json();
            setRefetchedRoutes(data?.routes || []);
        } catch (error) {
            console.error("Stop update fetch failed:", error);
        }
    };

    const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
        setTabValue(newValue);
    };

    const handleZoomClick = () => {
        if (!view || !graphic?.geometry) return;
        view.goTo(graphic);
    };

    return (
        <ThemeProvider theme={theme}>
            {!openSchedule
                ? <CalcitePanel style={panelWrapperCss} >
                    <Grid container sx={headerGridSx} spacing={2}>
                        {Object.keys(modesWithRoutes).map((mode, index) => {
                            return (
                                <Stack key={`${mode}-${index}`} spacing={0.5} direction="row"
                                    sx={{ ...headerInnerStackSx, marginRight: index === Object.keys(modesWithRoutes).length - 1 ? 0 : 2 }}>
                                    {modesWithRoutes[mode].length && (
                                        <ModeActionPill
                                            mode={mode as ModeType}
                                            modeTranslation={modeTranslation}
                                            onClick={() => handleModeClick(mode)} selectedMode={selectedMode}
                                        />
                                    )}
                                </Stack>
                            )
                        })}
                    </Grid>
                    <Divider />
                    {!selectedMode && !selectedRoute?.id && (
                        <Grid sx={contentOuterGridSx}>
                            {refetchedRoutes.map((route, index) => (
                                <React.Fragment key={`${route?.id}-${route?.type}-${index}`}>
                                    <Grid sx={{ ...contentInnerGridSx, backgroundColor: index % 2 === 0 ? UI_COLOURS.LIGHT_BLUE : "transparent" }}>
                                        <Stack width="100%">
                                            <Stack direction="row">
                                                <Grid sx={stopsLeftGridSx}>
                                                    <ModePill
                                                        mode={route?.type}
                                                        modeTranslation={modeTranslation}
                                                    />
                                                    <RouteActionPill
                                                        mode={route?.type as ModeType}
                                                        id={route?.id} name={route?.name}
                                                        onClick={() => handleRouteClick(route?.id, route?.headsign, route?.shapeId)}
                                                    />
                                                </Grid>
                                                <Grid sx={stopsRigthtGridSx}>
                                                    <Minutes
                                                        minutes={getRouteComingInMinutes(route, refetchedRoutes)}
                                                        arrivesAfterLabel={t("arrivesAfter")}
                                                        afterLabel={t("after")}
                                                        minutesLabel={t("minutes")}
                                                    />
                                                </Grid>
                                            </Stack>
                                            <Stack direction="row">
                                                <Headsign headsign={route?.headsign} />
                                            </Stack>
                                        </Stack>
                                    </Grid>
                                    <Divider />
                                </React.Fragment>
                            ))}
                        </Grid>
                    )}
                    {selectedMode && !selectedRoute?.id && (
                        <Grid sx={contentOuterGridSx}>
                            {refetchedRoutes?.map((route, index) => {
                                if (selectedMode === route?.type) {
                                    return (
                                        <React.Fragment key={`${route?.id}-${route?.type}-${index}`}>
                                            <Grid sx={{ ...contentInnerGridSx, backgroundColor: index % 2 === 0 ? UI_COLOURS.LIGHT_BLUE : "transparent" }}>
                                                <Stack width="100%">
                                                    <Stack direction="row">
                                                        <Grid sx={stopsLeftGridSx}>
                                                            <RouteActionPill
                                                                mode={route?.type as ModeType}
                                                                id={route?.id} name={route?.name}
                                                                onClick={() => handleRouteClick(route?.id, route?.headsign, route?.shapeId)}
                                                            />
                                                        </Grid>
                                                        <Grid sx={stopsRigthtGridSx}>
                                                            <Minutes
                                                                minutes={getRouteComingInMinutes(route, refetchedRoutes)}
                                                                arrivesAfterLabel={t("arrivesAfter")}
                                                                afterLabel={t("after")}
                                                                minutesLabel={t("minutes")}
                                                            />
                                                        </Grid>
                                                    </Stack>
                                                    <Stack direction="row">
                                                        <Headsign headsign={route?.headsign} />
                                                    </Stack>
                                                </Stack>
                                            </Grid>
                                            <Divider />
                                        </React.Fragment>
                                    )
                                }
                            })}
                        </Grid>
                    )}
                    {selectedRoute?.id && routeObject && (
                        <Grid sx={contentOuterGridSx}>
                            <Grid sx={contentInnerGridSx}>
                                <Stack width="100%">
                                    <Stack direction="row">
                                        <Grid sx={stopsLeftGridSx}>
                                            <RoutePill
                                                mode={routeObject?.type}
                                                id={routeObject?.id}
                                                name={routeObject?.name}
                                                headsign={routeObject?.headsign}
                                                shapeId={routeObject?.shapeId}
                                                selectedRoute={selectedRoute}
                                            />
                                        </Grid>
                                        <Grid sx={stopsRigthtGridSx}>
                                            <Minutes
                                                minutes={getRouteComingInMinutes(routeObject, refetchedRoutes)}
                                                arrivesAfterLabel={t("arrivesAfter")}
                                                afterLabel={t("after")}
                                                minutesLabel={t("minutes")}
                                                showSelected={true}
                                            />
                                        </Grid>
                                    </Stack>
                                    <Stack direction="row">
                                        <Headsign headsign={routeObject?.headsign} />
                                    </Stack>
                                </Stack>
                            </Grid>
                            <Divider />
                            <Grid sx={{ ...contentInnerGridSx, justifyContent: "space-between" }}>
                                <Grid sx={stopsLeftGridSx}>
                                    <Link
                                        component="button"
                                        variant="body2"
                                        onClick={handleRouteBackClick}>
                                        {t("back")}
                                    </Link>
                                </Grid>
                                <Grid sx={stopsLeftGridSx}>
                                    <Link
                                        component="button"
                                        variant="body2"
                                        disabled={loadingSchedule}
                                        sx={{ color: loadingSchedule ? UI_COLOURS.LIGHT_GREY : UI_COLOURS.BLUE }}
                                        onClick={() => handleScheduleClick(data?.code, routeObject?.distObjectId, routeObject?.headsign)}
                                    >
                                        {t("fullSchedule")}
                                    </Link>
                                </Grid>
                            </Grid>
                        </Grid>
                    )}
                    {selectedRoute?.id && !routeObject && (
                        <Grid sx={contentOuterGridSx}>
                            <Grid sx={contentInnerGridSx}>
                            </Grid>
                            <Grid sx={{ ...contentInnerGridSx, justifyContent: "space-between" }}>
                                <Grid sx={stopsLeftGridSx}>
                                    <Link
                                        component="button"
                                        variant="body2"
                                        onClick={handleRouteBackClick}>
                                        {t("back")}
                                    </Link>
                                </Grid>
                            </Grid>
                        </Grid>
                    )}
                    <Grid flexGrow={1}></Grid>
                    <Stack direction="row-reverse" spacing={0.5} sx={buttonsStackSx}>
                        {/* <RouteEndButton isMobile={isMobile} title={t("routeEnd")} onClick={() => { }} />
                        <RouteStartButton isMobile={isMobile} title={t("routeStart")} onClick={() => { }} /> */}
                        <ZoomToButton isMobile={isMobile} title={t("zoomTo")} onClick={handleZoomClick} />
                    </Stack>
                </CalcitePanel>
                : <CalcitePanel style={panelWrapperCss} >
                    <Grid container sx={headerGridSx}>
                        <Grid sx={stopsLeftGridSx}>
                            <ModePill
                                mode={selectedMode as ModeType || routeObject?.type}
                                modeTranslation={modeTranslation}
                            />
                            <RoutePill
                                mode={selectedMode as ModeType || routeObject?.type}
                                id={selectedRoute?.id}
                                headsign={selectedRoute?.headsign}
                                shapeId={selectedRoute?.shapeId}
                                name={routeObject?.name || ""}
                            />
                        </Grid>
                        <Grid sx={{ ...stopsRigthtGridSx, alignContent: "center", paddingLeft: "4%" }}>
                            <Typography variant="subtitle2">{t("fullScheduleLabel")}</Typography>
                        </Grid>
                    </Grid>
                    <Divider />
                    <Box sx={{ ...contentOuterGridSx, padding: "0.3em 0em" }}>
                        <ScheduleTabs
                            tabValue={tabValue}
                            onChange={handleTabChange}
                            labelWeekdays={t("weekdays")}
                            labelWeekends={t("weekends")} />
                        {tabValue === 0 && routeSchedule?.weekdays?.length && routeSchedule.weekdays[0]?.arrivals?.length
                            ? <ScheduleTable arrivals={routeSchedule.weekdays[0]?.arrivals} />
                            : null
                        }
                        {tabValue === 1 && routeSchedule?.weekends?.length && routeSchedule.weekends[0]?.arrivals?.length
                            ? <ScheduleTable arrivals={routeSchedule.weekends[0]?.arrivals} />
                            : null
                        }
                    </Box>
                    <Divider />
                    <Grid sx={contentInnerGridSx}>
                        <Grid sx={stopsLeftGridSx}>
                            <Link
                                component="button"
                                variant="body2"
                                onClick={handleScheduleBackClick}>
                                {t("back")}
                            </Link>
                        </Grid>
                    </Grid>
                </CalcitePanel>}
        </ThemeProvider>
    )
}