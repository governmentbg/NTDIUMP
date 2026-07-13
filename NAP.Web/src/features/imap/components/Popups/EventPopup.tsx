"use client"


import dynamic from "next/dynamic";
import React, { useState } from "react";
import { useTranslations, useLocale } from "next-intl";
import Image from "next/image";
import { IconButton, Chip, Divider, Grid, Stack, ThemeProvider, Link, Typography } from "@mui/material";

const CalcitePanel = dynamic(
    () =>
        import("@esri/calcite-components-react").then(
            (mod) => mod.CalcitePanel
        ),
    { ssr: false }
);

import { basePath } from "@/shared/utils";
import {
    eventTypeButtonSx, panelWrapperCss, contentOuterGridSx, contentInnerGridSx, eventsLeftGridSx,
    eventsRigthtGridSx, headerGridSx, buttonsStackSx, theme, textBoldBlueSx, textBoldBlackSx,
    useMapContext, UI_COLOURS, eventTypeButtonMobileSx, eventSituationDetailsItemSx
} from "@/features/imap";
import { RouteEndButton, RouteStartButton, ZoomToButton } from "./Common";

export type Props = {
    data: IEvent;
    graphic: __esri.Graphic;
    view: __esri.MapView | null;
}

interface IEvent {
    hasVmsMessage: boolean;
    hasMeasurementSite: boolean;
    hasStatusUpdate: boolean;
    hasTrafficRegulation: boolean;
    hasSituationPublication: boolean;
    vmsMessage: IVms;
    measurementSite: IMeasurement;
    statusUpdate: IStatus;
    trafficRegulation: ITraffic;
    situationPublication: ISituation;
}

interface IVms {
    date: number | null;
    message: string | null;
    picture: string | null;
}

interface IMeasurement {
    measurementTime: number | null;
    measurement: {
        trafficFlow: {
            unit: string | null;
            vehicleFlowRate: number | null;
        },
        trafficSpeed: {
            unit: string | null;
            averageVehicleSpeed: number | null;
        },
        weather: {
            airTemperature: number | null;
            temperatureUnit: string | null;
            precipitation: {
                intensity: number | null;
                type: string | null;
                unit: string | null;
            }
        }
    },
    measurementString: string | null;
}

interface IStatus {
    facilityReference: {
        facilityId: string | null;
        facilityVersion: string | null;
    },
    facilityReferenceString: string | null;
    statusTime: number | null;
    facilityStatus: string | null;
    equipment: IStasusEquipment[];
    equipmentString: string | null;
    maintenanceInfo: {
        activeFaults: number | null;
        lastInspection: number | null;
        nextScheduledMaintenance: number | null;
    },
    maintenanceInfoString: string | null;
}

interface IStasusEquipment {
    equipmentId: string | null;
    equipmentType: string | null;
    status: string | null;
    capacity: number | null;
    availableSpaces: number | null;
}

interface ITraffic {
    status: string | null;
    issuingAuthority: string | null;
    description: string | null;
    regulationType: string | null;
    speedLimitValue: number | null;
    startTime: number | null;
    endTime: number | null;
    validityStatus: string | null;
    accessRestrictionType: string | null;
    roadName: string | null;
    vehicleCategories: string[];
    vehicleCategoriesString: string | null;
}

interface ISituation {
    recordType: string | null;
    recordSubtype: string | null;
    probability: string | null;
    probabilityOfOccurrence: string | null;
    severity: string | null;
    overallSeverity: string | null;
    impact: string | null;
    creationTime: number | null;
    validity: {
        status: string | null;
        startTime: number | null;
        endTime: number | null;
    },
    validityString: string | null;
    comments: ISituationComment[]
    commentsString: string | null;
    roadworksDuration: string | null;
    roadworksScale: string | null;
    underTraffic: number | null;
    urgentRoadworks: number | null;
    workType: string[];
    workTypeString: string | null;
    constructionWorkType: any[];
    constructionWorkTypeString: string | null;
    roadMaintenanceType: string[];
    roadMaintenanceTypeString: string | null;
    managementType: string | null;
    complianceOption: string | null;
    reroutingManagementType: string | null;
    generalNetworkManagementType: string | null;
    speedManagementType: string | null;
    vehicleTypes: string[];
    vehicleTypesString: string | null;
    vehicleObstructionType: string | null;
    mobilityType: string | null;
    accidentType: string | null;
    accidentCause: string | null;
    numberOfVehiclesInvolved: number | null;
    abnormalTrafficType: string | null;
    queueLength: number | null;
    queueLengthUnit: string | null;
    obstructionType: string | null;
    generalObstructionType: string | null;
    environmentalObstructionType: string | null;
    infrastructureDamageType: string | null;
    publicEventType: string | null;
    roadsideServiceDisruptionType: string | null;
    operatorActionType: string | null;
    generalInstructionToRoadUsers: string | null;
    instructionPriority: string | null;
    source: string | null;
    sourceType: string | null;
}

interface ISituationPage {

    // ==== first page header
    recordType: string | null;
    recordSubtype: string | null;
    creationTime: number | null;
    validity: {
        status: string | null;
        startTime: number | null;
        endTime: number | null;
    },
    validityString: string | null;  //not
    underTraffic: number | null;
    source: string | null;


    // ==== first page details
    comments: ISituationComment[]
    commentsString: string | null;              //not
    workType: string[];
    workTypeString: string | null;              //not
    constructionWorkType: any[];
    constructionWorkTypeString: string | null;  //not
    roadMaintenanceType: string[];
    roadMaintenanceTypeString: string | null;   //not
    managementType: string | null;
    reroutingManagementType: string | null;
    accidentType: string | null;
    abnormalTrafficType: string | null;
    obstructionType: string | null;
    severity: string | null;
    environmentalObstructionType: string | null;
    infrastructureDamageType: string | null;
    publicEventType: string | null;
    generalInstructionToRoadUsers: string | null;
    instructionPriority: string | null;


    // ==== second page details
    probability: string | null;
    probabilityOfOccurrence: string | null;
    overallSeverity: string | null;
    impact: string | null;
    roadworksDuration: string | null;
    roadworksScale: string | null;
    urgentRoadworks: number | null;
    complianceOption: string | null;
    generalNetworkManagementType: string | null;
    speedManagementType: string | null;
    vehicleTypes: string[];
    vehicleTypesString: string | null;          //not
    vehicleObstructionType: string | null;
    mobilityType: string | null;
    accidentCause: string | null;
    numberOfVehiclesInvolved: number | null;
    queueLength: number | null;
    queueLengthUnit: string | null;
    generalObstructionType: string | null;
    roadsideServiceDisruptionType: string | null;
    operatorActionType: string | null;
    sourceType: string | null;
}

interface ISituationComment {
    type: string | null;
    value: string | null;
}

enum EventType {
    VWS = "vmsMessage",
    MEASUREMENT = "measurementSite",
    STATUS = "statusUpdate",
    TRAFFIC = "trafficRegulation",
    SITUATION = "situationPublication"
}

const defaultTopics = ["hasSituationPublication", "hasVmsMessage", "hasTrafficRegulation", "hasMeasurementSite", "hasStatusUpdate"];

const mapPropsByType = (type: EventType | string, typeTranslation: Record<EventType | string, string>) => {
    const props = {
        title: "",
        source: "",
        alt: ""
    }

    switch (type) {
        case EventType.SITUATION:
            props.title = typeTranslation[type];
            props.source = `${basePath}/esri/custom/situation.svg`;
            props.alt = "SituationPublication";
            break;
        case EventType.VWS:
            props.title = typeTranslation[type];
            props.source = `${basePath}/esri/custom/wms.svg`;
            props.alt = "VmsMessage";
            break;
        case EventType.TRAFFIC:
            props.title = typeTranslation[type];
            props.source = `${basePath}/esri/custom/regulation.svg`;
            props.alt = "TrafficRegulation";
            break;
        case EventType.MEASUREMENT:
            props.title = typeTranslation[type];
            props.source = `${basePath}/esri/custom/measurement.svg`;
            props.alt = "MeasurementSite";
            break;
        case EventType.STATUS:
            props.title = typeTranslation[type];
            props.source = `${basePath}/esri/custom/status.svg`;
            props.alt = "StatusUpdate";
            break;
    }
    return props;
};

const TypeButton: React.FC<{ type: EventType, isMobile: boolean, selectedType: string, typeTranslation: Record<EventType | string, string>, onClick: (value: EventType | string) => void }> = ({ type, selectedType, isMobile, typeTranslation, onClick }) => {
    const props = mapPropsByType(type, typeTranslation);
    const style = isMobile ? eventTypeButtonMobileSx : eventTypeButtonSx;
    return (
        <IconButton title={props.title}
            sx={{ ...style, backgroundColor: selectedType === type ? UI_COLOURS.LIGHT_GREY : UI_COLOURS.YELLOW }}
            onClick={() => onClick(type)}>
            <Image
                src={props.source}
                alt={props.alt}
                width={24}
                height={24}
                style={{ width: "95%", height: "95%" }}
            />
        </IconButton>
    )
};

const getItemsCountArray = (data: IEvent) => {
    const arr: string[] = [];
    if (!data) return arr;
    defaultTopics.forEach((t) => {
        if (data[t as keyof IEvent]) {
            arr.push(t);
        }
    })
    return arr;
};

const formatArray = (array: string[] | null) => {
    if (!array || !array.length) return "";
    return array.join(", ");
};

const formatSituationComments = (comments: ISituationComment[] | null) => {
    if (!comments || !comments.length) return "";
    const arr: string[] = [];
    comments.forEach((c) => {
        if (c.value) {
            arr.push(c.value);
        }
    })
    return arr.join(", ");
};

const formatNumber = (value: number | null) => {
    if (typeof value === "number") {
        return `${value}`;
    }
    return "";
};

const listItemBgColor = "#d6efff52";

export function EventPopup({ data, graphic, view }: Props) {
    const [selectedType, setSelectedType] = useState<EventType | string>("");
    const [selectedMoreSituation, setSelectedMoreSituation] = useState<boolean>(false);

    const { isMobile } = useMapContext();
    const locale = useLocale();
    const t = useTranslations("esrimap.event")

    const itemsCountArray = getItemsCountArray(data);

    const typeTranslation: Record<EventType | string, string> = {
        [EventType.MEASUREMENT]: t("measurement"),
        [EventType.VWS]: t("vms"),
        [EventType.SITUATION]: t("situation"),
        [EventType.STATUS]: t("statusUpdate"),
        [EventType.TRAFFIC]: t("traffic"),
    };

    const handleSelectedType = (type: EventType | string) => {
        if (selectedType === type) {
            setSelectedType("");
        } else {
            setSelectedType(type);
        }
    };

    const handleZoomClick = () => {
        if (!view || !graphic?.geometry) return;
        view.goTo(graphic);
    };

    const formatDateTime = (timestamp: number | null) => {
        if (!timestamp) return "";
        return new Date(timestamp).toLocaleString(locale, {
            year: "numeric",
            month: "2-digit",
            day: "2-digit",
            hour: "2-digit",
            minute: "2-digit"
        });
    };

    const formatBoolean = (value: number | null) => {
        if (typeof value === "number" && value === 1) {
            return `${t("yes")}`;
        } else if (typeof value === "number" && value === 0) {
            return `${t("no")}`;
        }
        return "";
    };

    const situationFirstPageRows = [
        {
            condition: data?.situationPublication?.comments?.length,
            label: t("comments"),
            value: formatSituationComments(data?.situationPublication?.comments)
        },
        {
            condition: data?.situationPublication?.workType?.length,
            label: t("workType"),
            value: formatArray(data?.situationPublication?.workType)
        },
        {
            condition: data?.situationPublication?.constructionWorkType?.length,
            label: t("constructionWorkType"),
            value: formatArray(data?.situationPublication?.constructionWorkType)
        },
        {
            condition: data?.situationPublication?.roadMaintenanceType?.length,
            label: t("roadMaintenanceType"),
            value: formatArray(data?.situationPublication?.roadMaintenanceType)
        },
        {
            condition: data?.situationPublication?.managementType,
            label: t("managementType"),
            value: data?.situationPublication?.managementType || ""
        },
        {
            condition: data?.situationPublication?.reroutingManagementType,
            label: t("reroutingManagementType"),
            value: data?.situationPublication?.reroutingManagementType || ""
        },
        {
            condition: data?.situationPublication?.accidentType,
            label: t("accidentType"),
            value: data?.situationPublication?.accidentType || ""
        },
        {
            condition: data?.situationPublication?.abnormalTrafficType,
            label: t("abnormalTrafficType"),
            value: data?.situationPublication?.abnormalTrafficType || ""
        },
        {
            condition: data?.situationPublication?.obstructionType,
            label: t("obstructionType"),
            value: data?.situationPublication?.obstructionType || ""
        },
        {
            condition: data?.situationPublication?.severity,
            label: t("severity"),
            value: data?.situationPublication?.severity || ""
        },
        {
            condition: data?.situationPublication?.environmentalObstructionType,
            label: t("environmentalObstructionType"),
            value: data?.situationPublication?.environmentalObstructionType || ""
        },
        {
            condition: data?.situationPublication?.infrastructureDamageType,
            label: t("infrastructureDamageType"),
            value: data?.situationPublication?.infrastructureDamageType || ""
        },
        {
            condition: data?.situationPublication?.publicEventType,
            label: t("publicEventType"),
            value: data?.situationPublication?.publicEventType || ""
        },
        {
            condition: data?.situationPublication?.generalInstructionToRoadUsers,
            label: t("generalInstructionToRoadUsers"),
            value: data?.situationPublication?.generalInstructionToRoadUsers || ""
        },
        {
            condition: data?.situationPublication?.instructionPriority,
            label: t("instructionPriority"),
            value: data?.situationPublication?.instructionPriority || ""
        },
    ];

    const situationSecondPageRows = [
        {
            condition: data?.situationPublication?.probability,
            label: t("probability"),
            value: data?.situationPublication?.probability || ""
        },
        {
            condition: data?.situationPublication?.probabilityOfOccurrence,
            label: t("probabilityOfOccurrence"),
            value: data?.situationPublication?.probabilityOfOccurrence || ""
        },
        {
            condition: data?.situationPublication?.overallSeverity,
            label: t("overallSeverity"),
            value: data?.situationPublication?.overallSeverity || ""
        },
        {
            condition: data?.situationPublication?.impact,
            label: t("impact"),
            value: data?.situationPublication?.impact || ""
        },
        {
            condition: data?.situationPublication?.roadworksDuration,
            label: t("roadworksDuration"),
            value: data?.situationPublication?.roadworksDuration || ""
        },
        {
            condition: data?.situationPublication?.roadworksScale,
            label: t("roadworksScale"),
            value: data?.situationPublication?.roadworksScale || ""
        },
        {
            condition: typeof data?.situationPublication?.urgentRoadworks === "number",
            label: t("urgentRoadworks"),
            value: formatBoolean(data?.situationPublication?.urgentRoadworks)
        },
        {
            condition: data?.situationPublication?.complianceOption,
            label: t("complianceOption"),
            value: data?.situationPublication?.complianceOption || ""
        },
        {
            condition: data?.situationPublication?.generalNetworkManagementType,
            label: t("generalNetworkManagementType"),
            value: data?.situationPublication?.generalNetworkManagementType || ""
        },
        {
            condition: data?.situationPublication?.speedManagementType,
            label: t("speedManagementType"),
            value: data?.situationPublication?.speedManagementType || ""
        },
        {
            condition: data?.situationPublication?.vehicleTypes?.length,
            label: t("vehicleTypes"),
            value: formatArray(data?.situationPublication?.vehicleTypes)
        },
        {
            condition: data?.situationPublication?.vehicleObstructionType,
            label: t("vehicleObstructionType"),
            value: data?.situationPublication?.vehicleObstructionType || ""
        },
        {
            condition: data?.situationPublication?.mobilityType,
            label: t("mobilityType"),
            value: data?.situationPublication?.mobilityType || ""
        },
        {
            condition: data?.situationPublication?.accidentCause,
            label: t("accidentCause"),
            value: data?.situationPublication?.accidentCause || ""
        },
        {
            condition: typeof data?.situationPublication?.numberOfVehiclesInvolved === "number",
            label: t("numberOfVehiclesInvolved"),
            value: formatNumber(data?.situationPublication?.numberOfVehiclesInvolved)
        },
        {
            condition: typeof data?.situationPublication?.queueLength === "number",
            label: t("queueLength"),
            value: formatNumber(data?.situationPublication?.queueLength)
        },
        {
            condition: data?.situationPublication?.generalObstructionType,
            label: t("generalObstructionType"),
            value: data?.situationPublication?.generalObstructionType || ""
        },
        {
            condition: data?.situationPublication?.roadsideServiceDisruptionType,
            label: t("roadsideServiceDisruptionType"),
            value: data?.situationPublication?.roadsideServiceDisruptionType || ""
        },
        {
            condition: data?.situationPublication?.operatorActionType,
            label: t("operatorActionType"),
            value: data?.situationPublication?.operatorActionType || ""
        },
        {
            condition: data?.situationPublication?.sourceType,
            label: t("sourceType"),
            value: data?.situationPublication?.sourceType || ""
        }
    ];

    return (
        <ThemeProvider theme={theme}>
            <CalcitePanel style={panelWrapperCss}>
                <Grid container display="flex" direction="column" justifyContent="space-between" flexGrow={1}>
                    <Grid>
                        {!selectedType && (
                            <React.Fragment>
                                <Grid container sx={headerGridSx}>
                                    <Stack direction="row" spacing={1} sx={buttonsStackSx}>
                                        {data?.hasSituationPublication && (
                                            <TypeButton type={EventType.SITUATION} selectedType={selectedType} isMobile={isMobile} typeTranslation={typeTranslation} onClick={() => handleSelectedType(EventType.SITUATION)} />
                                        )}
                                        {data?.hasVmsMessage && (
                                            <TypeButton type={EventType.VWS} selectedType={selectedType} isMobile={isMobile} typeTranslation={typeTranslation} onClick={() => handleSelectedType(EventType.VWS)} />
                                        )}
                                        {data?.hasTrafficRegulation && (
                                            <TypeButton type={EventType.TRAFFIC} selectedType={selectedType} isMobile={isMobile} typeTranslation={typeTranslation} onClick={() => handleSelectedType(EventType.TRAFFIC)} />
                                        )}
                                        {data?.hasMeasurementSite && (
                                            <TypeButton type={EventType.MEASUREMENT} selectedType={selectedType} isMobile={isMobile} typeTranslation={typeTranslation} onClick={() => handleSelectedType(EventType.MEASUREMENT)} />
                                        )}
                                        {data?.hasStatusUpdate && (
                                            <TypeButton type={EventType.STATUS} selectedType={selectedType} isMobile={isMobile} typeTranslation={typeTranslation} onClick={() => handleSelectedType(EventType.STATUS)} />
                                        )}
                                    </Stack>
                                </Grid>
                                <Divider />
                                <Grid sx={contentOuterGridSx}>
                                    {itemsCountArray.map((item, index) => {
                                        if (item === "hasSituationPublication" && data?.hasSituationPublication) {
                                            return (
                                                <React.Fragment key={item}>
                                                    <Grid sx={{ ...contentInnerGridSx, backgroundColor: index % 2 === 0 ? listItemBgColor : "transparent" }}>
                                                        <Grid sx={eventsLeftGridSx}>
                                                            <TypeButton type={EventType.SITUATION} selectedType={selectedType} isMobile={isMobile} typeTranslation={typeTranslation} onClick={() => handleSelectedType(EventType.SITUATION)} />
                                                        </Grid>
                                                        <Grid sx={eventsRigthtGridSx}>
                                                            <Typography variant="body2">{t("situation")}</Typography>
                                                        </Grid>
                                                    </Grid>
                                                    <Divider />
                                                </React.Fragment>)
                                        } else if (item === "hasVmsMessage" && data?.hasVmsMessage) {
                                            return (
                                                <React.Fragment key={item}>
                                                    <Grid sx={{ ...contentInnerGridSx, backgroundColor: index % 2 === 0 ? listItemBgColor : "transparent" }}>
                                                        <Grid sx={eventsLeftGridSx}>
                                                            <TypeButton type={EventType.VWS} selectedType={selectedType} isMobile={isMobile} typeTranslation={typeTranslation} onClick={() => handleSelectedType(EventType.VWS)} />
                                                        </Grid>
                                                        <Grid sx={eventsRigthtGridSx}>
                                                            <Typography variant="body2">{t("vms")}</Typography>
                                                        </Grid>
                                                    </Grid>
                                                    <Divider />
                                                </React.Fragment>)
                                        } else if (item === "hasTrafficRegulation" && data?.hasTrafficRegulation) {
                                            return (
                                                <React.Fragment key={item}>
                                                    <Grid sx={{ ...contentInnerGridSx, backgroundColor: index % 2 === 0 ? listItemBgColor : "transparent" }}>
                                                        <Grid sx={eventsLeftGridSx}>
                                                            <TypeButton type={EventType.TRAFFIC} selectedType={selectedType} isMobile={isMobile} typeTranslation={typeTranslation} onClick={() => handleSelectedType(EventType.TRAFFIC)} />
                                                        </Grid>
                                                        <Grid sx={eventsRigthtGridSx}>
                                                            <Typography variant="body2">{t("traffic")}</Typography>
                                                        </Grid>
                                                    </Grid>
                                                    <Divider />
                                                </React.Fragment>)
                                        } else if (item === "hasMeasurementSite" && data?.hasMeasurementSite) {
                                            return (
                                                <React.Fragment key={item}>
                                                    <Grid sx={{ ...contentInnerGridSx, backgroundColor: index % 2 === 0 ? listItemBgColor : "transparent" }}>
                                                        <Grid sx={eventsLeftGridSx}>
                                                            <TypeButton type={EventType.MEASUREMENT} selectedType={selectedType} isMobile={isMobile} typeTranslation={typeTranslation} onClick={() => handleSelectedType(EventType.MEASUREMENT)} />
                                                        </Grid>
                                                        <Grid sx={eventsRigthtGridSx}>
                                                            <Typography variant="body2">{t("measurement")}</Typography>
                                                        </Grid>
                                                    </Grid>
                                                    <Divider />
                                                </React.Fragment>)
                                        } else if (item === "hasStatusUpdate" && data?.hasStatusUpdate) {
                                            return (
                                                <React.Fragment key={item}>
                                                    <Grid sx={{ ...contentInnerGridSx, backgroundColor: index % 2 === 0 ? listItemBgColor : "transparent" }}>
                                                        <Grid sx={eventsLeftGridSx}>
                                                            <TypeButton type={EventType.STATUS} selectedType={selectedType} isMobile={isMobile} typeTranslation={typeTranslation} onClick={() => handleSelectedType(EventType.STATUS)} />
                                                        </Grid>
                                                        <Grid sx={eventsRigthtGridSx}>
                                                            <Typography variant="body2">{t("statusUpdate")}</Typography>
                                                        </Grid>
                                                    </Grid>
                                                    <Divider />
                                                </React.Fragment>)
                                        }
                                    })}
                                </Grid>
                            </React.Fragment>
                        )}
                        {selectedType === EventType.VWS && (
                            <Grid sx={contentOuterGridSx}>
                                <Grid sx={contentInnerGridSx}>
                                    <Grid sx={eventsLeftGridSx}>
                                        <Link
                                            component="button"
                                            variant="body2"
                                            onClick={() => handleSelectedType("")}>
                                            {t("backToAll")}
                                        </Link>
                                    </Grid>
                                </Grid>
                                <Grid sx={contentInnerGridSx}>
                                    <Grid sx={{ width: "40%", minWidth: "40%", maxWidth: "40%", height: "80%" }}>
                                        <Image width={"70"} height={"70"} style={{ objectFit: "contain" }} alt="Sign" src={data?.vmsMessage?.picture ? `data:image/png;base64,${data?.vmsMessage?.picture as string}` : `${basePath}/esri/custom/no_image.png`} />
                                    </Grid>
                                    <Grid>
                                        <Stack>
                                            <Grid>
                                                <Typography variant="overline">{t("date")}</Typography>
                                                <Typography variant="body2" sx={textBoldBlueSx}>{formatDateTime(data?.vmsMessage?.date) || "-"}</Typography>
                                            </Grid>
                                            <Grid>
                                                <Typography variant="overline">{t("message")}</Typography>
                                                <Typography variant="body2" sx={textBoldBlueSx}>{data?.vmsMessage?.message || "-"}</Typography>
                                            </Grid>
                                        </Stack>
                                    </Grid>
                                </Grid>
                            </Grid>
                        )}
                        {selectedType === EventType.STATUS && (
                            <Grid sx={contentOuterGridSx}>
                                <Grid sx={contentInnerGridSx}>
                                    <Grid sx={eventsLeftGridSx}>
                                        <Link
                                            component="button"
                                            variant="body2"
                                            onClick={() => handleSelectedType("")}>
                                            {t("backToAll")}
                                        </Link>
                                    </Grid>
                                </Grid>
                                <Grid sx={{ ...contentInnerGridSx, justifyContent: "space-between" }}>
                                    <Grid>
                                        <Stack>
                                            <Grid>
                                                <Typography variant="overline">{t("date")}</Typography>
                                                <Typography variant="body2" sx={textBoldBlueSx}>{formatDateTime(data?.statusUpdate?.statusTime)}</Typography>
                                            </Grid>
                                            <Grid>
                                                <Typography variant="overline">{t("equipment")}</Typography>
                                                {data?.statusUpdate?.equipment?.map((e, index) => {
                                                    return (
                                                        <Typography key={index} variant="body2" sx={textBoldBlueSx}>{e.equipmentType || ""}</Typography>
                                                    )
                                                })}
                                            </Grid>
                                        </Stack>
                                    </Grid>
                                    <Grid sx={{ width: "30%", minWidth: "30%", maxWidth: "30%", border: "1px solid lightgray", borderRadius: "4px", height: "80%", display: "flex", justifyContent: "center", alignItems: "center" }}>
                                        <Stack>
                                            <Grid textAlign="center">
                                                <Typography variant="overline">{t("status")}</Typography>
                                                {data?.statusUpdate?.facilityStatus && (
                                                    <Stack direction="row">
                                                        <Chip sx={{ width: "5px", height: "5px", borderRadius: "50%", backgroundColor: UI_COLOURS.GREEN, margin: "5px 5px 3px 5px", alignSelf: "center" }}></Chip>
                                                        <Typography variant="body2" sx={{ fontWeight: 600, color: UI_COLOURS.GREEN, wordBreak: "break-word" }}>{data?.statusUpdate?.facilityStatus || ""}</Typography>
                                                    </Stack>
                                                )}
                                            </Grid>
                                        </Stack>
                                    </Grid>
                                </Grid>
                                <Grid sx={{ ...contentInnerGridSx }}>
                                    <Stack width="100%" spacing={2}>
                                        <Stack direction="row" spacing={2} sx={{ px: 1.5, py: 1, justifyContent: "space-between", bgcolor: UI_COLOURS.LIGHT_BLUE, width: "100%" }}>
                                            <Typography variant="body2" sx={textBoldBlueSx}>{`${t("activeFaults")} `}</Typography>
                                            <Typography variant="caption" sx={{ ...textBoldBlackSx, textAlign: "end" }}>{data?.statusUpdate?.maintenanceInfo?.activeFaults || data?.statusUpdate?.maintenanceInfo?.activeFaults === 0 ? data?.statusUpdate?.maintenanceInfo?.activeFaults : ""}</Typography>
                                        </Stack>
                                        <Stack direction="row" spacing={2} sx={{ px: 1.5, py: 1, justifyContent: "space-between", width: "100%" }}>
                                            <Typography variant="body2" sx={textBoldBlueSx}>{`${t("lastInspection")} `}</Typography>
                                            <Typography variant="caption" sx={{ ...textBoldBlackSx, textAlign: "end" }}>{formatDateTime(data?.statusUpdate?.maintenanceInfo?.lastInspection)}</Typography>
                                        </Stack>
                                        <Stack direction="row" spacing={2} sx={{ px: 1.5, py: 1, justifyContent: "space-between", bgcolor: UI_COLOURS.LIGHT_BLUE, width: "100%" }}>
                                            <Typography variant="body2" sx={textBoldBlueSx}>{`${t("nextScheduledMaintenance")} `}</Typography>
                                            <Typography variant="caption" sx={{ ...textBoldBlackSx, textAlign: "end" }}>{formatDateTime(data?.statusUpdate?.maintenanceInfo?.nextScheduledMaintenance)}</Typography>
                                        </Stack>
                                    </Stack>
                                </Grid>
                            </Grid>
                        )}
                        {selectedType === EventType.MEASUREMENT && (
                            <Grid sx={contentOuterGridSx}>
                                <Grid sx={contentInnerGridSx}>
                                    <Grid sx={eventsLeftGridSx}>
                                        <Link
                                            component="button"
                                            variant="body2"
                                            onClick={() => handleSelectedType("")}>
                                            {t("backToAll")}
                                        </Link>
                                    </Grid>
                                </Grid>
                                <Grid sx={contentInnerGridSx} justifyContent="center">
                                    <Stack direction="row" width="50%" spacing={2} alignItems="center">
                                        <Image width={30} height={30} src={`${basePath}/esri/custom/traffic_jam.svg`} alt="TrafficJam" />
                                        <Stack direction="row" alignItems="center" spacing={1}>
                                            <Typography variant="button" color={UI_COLOURS.BLUE}>{data?.measurementSite?.measurement?.trafficFlow?.vehicleFlowRate || ""}</Typography>
                                            <Typography variant="body2">{data?.measurementSite?.measurement?.trafficFlow?.unit || ""}</Typography>
                                        </Stack>
                                    </Stack>
                                    <Stack direction="row" width="50%" spacing={2} alignItems="center">
                                        <Image width={30} height={30} src={`${basePath}/esri/custom/speed.svg`} alt="Speed" />
                                        <Stack direction="row" alignItems="center" spacing={1}>
                                            <Typography variant="button" color={UI_COLOURS.BLUE}>{data?.measurementSite?.measurement?.trafficSpeed?.averageVehicleSpeed || ""}</Typography>
                                            <Typography variant="body2" color={UI_COLOURS.BLUE} fontWeight={600}>{data?.measurementSite?.measurement?.trafficSpeed?.unit || ""}</Typography>
                                            <Typography variant="body2">{t("averageSpeed")}</Typography>
                                        </Stack>
                                    </Stack>
                                </Grid>
                                <Grid sx={contentInnerGridSx} justifyContent="center">
                                    <Stack direction="row" spacing={2} display="flex">
                                        <Stack direction="row">
                                            <Grid sx={{ backgroundColor: UI_COLOURS.BLUE, width: "40px", height: "40px", padding: "5px", borderTopLeftRadius: "4px", borderBottomLeftRadius: "4px" }}>
                                                <Image width={30} height={30} src={`${basePath}/esri/custom/thermostat.svg`} alt="Thermostat" />
                                            </Grid>
                                            <Grid sx={{ backgroundColor: UI_COLOURS.YELLOW, width: "60px", minWidth: "60px", height: "40px", padding: "5px", borderTopRightRadius: "4px", borderBottomRightRadius: "4px", display: "flex" }}>
                                                {formatNumber(data?.measurementSite?.measurement?.weather?.airTemperature) && (
                                                    <Typography variant="button" sx={{ color: UI_COLOURS.BLUE }}>{formatNumber(data?.measurementSite?.measurement?.weather?.airTemperature)}<span> &deg;</span><span>C</span></Typography>
                                                )}
                                            </Grid>
                                        </Stack>
                                        {data?.measurementSite?.measurement?.weather?.precipitation?.type === "rain" && (
                                            <Stack direction="row">
                                                <Grid sx={{ backgroundColor: UI_COLOURS.BLUE, width: "40px", height: "40px", padding: "5px", borderTopLeftRadius: "4px", borderBottomLeftRadius: "4px" }}>
                                                    <Image width={30} height={30} src={`${basePath}/esri/custom/rain.svg`} alt="Rain" />
                                                </Grid>
                                                <Grid sx={{ backgroundColor: UI_COLOURS.YELLOW, width: "60px", minWidth: "60px", height: "40px", padding: "5px", borderTopRightRadius: "4px", borderBottomRightRadius: "4px", display: "flex", alignItems: "center" }}>
                                                    <Typography variant="button" sx={{ color: UI_COLOURS.BLUE, marginRight: "5px" }}>{formatNumber(data?.measurementSite?.measurement?.weather?.precipitation?.intensity)}</Typography>
                                                    <Typography variant="body2" sx={{ color: UI_COLOURS.BLUE }}>{data?.measurementSite?.measurement?.weather?.precipitation?.unit || ""}</Typography>
                                                </Grid>
                                            </Stack>
                                        )}
                                    </Stack>
                                </Grid>
                                <Grid sx={{ ...contentInnerGridSx }}>
                                    <Stack width="100%" spacing={2}>
                                        <Stack direction="row" spacing={2} sx={{ px: 1.5, py: 1, justifyContent: "space-between", bgcolor: UI_COLOURS.LIGHT_BLUE, width: "100%" }}>
                                            <Typography variant="body2" sx={textBoldBlueSx}>{`${t("measurementTime")} `}</Typography>
                                            <Typography variant="caption" sx={{ ...textBoldBlackSx, textAlign: "end" }}>{formatDateTime(data?.measurementSite?.measurementTime)}</Typography>
                                        </Stack>
                                    </Stack>
                                </Grid>
                            </Grid>
                        )}
                        {selectedType === EventType.SITUATION && !selectedMoreSituation && (
                            <Grid sx={contentOuterGridSx}>
                                <Grid sx={contentInnerGridSx}>
                                    <Grid sx={eventsLeftGridSx}>
                                        <Link
                                            component="button"
                                            variant="body2"
                                            onClick={() => handleSelectedType("")}                                                >
                                            {t("backToAll")}
                                        </Link>
                                    </Grid>
                                </Grid>
                                <Grid sx={contentInnerGridSx}>
                                    <Stack spacing={3} direction="row" display="flex" width="100%" alignItems="center">
                                        <Grid sx={{ padding: "5px", backgroundColor: UI_COLOURS.BLUE, borderRadius: "4px", minHeight: "50px", minWidth: "50px", maxWidth: "50px", maxHeight: "50px" }}>
                                            <Image width={"40"} height={"40"} style={{ objectFit: "contain", backgroundColor: UI_COLOURS.BLUE }} alt="Situation" src={`${basePath}/esri/custom/yellow_situation.svg`} />
                                        </Grid>
                                        <Stack direction="row" spacing={2} display="flex">
                                            <Stack display="flex" alignItems="flex-start">
                                                <Typography variant="button" fontSize={14}>{data?.situationPublication?.recordType || ""}</Typography>
                                                <Typography variant="button" fontSize={10}>{data?.situationPublication?.recordSubtype || ""}</Typography>
                                                <Typography variant="body2" sx={{ ...textBoldBlueSx }}>{formatDateTime(data?.situationPublication?.creationTime)}</Typography>
                                            </Stack>
                                        </Stack>
                                    </Stack>
                                </Grid>
                                <Grid sx={contentInnerGridSx}>
                                    <Stack width="100%" spacing={2}>
                                        <Stack direction="row" sx={{ ...eventSituationDetailsItemSx, bgcolor: UI_COLOURS.LIGHT_BLUE }}>
                                            <Stack spacing={2} sx={{ border: "1px solid lightgrey", borderRadius: "4px", alignItems: "center", padding: "5px", margin: "5px" }}>
                                                <Typography variant="body2" sx={textBoldBlueSx}>{t("validityStatus")}</Typography>
                                                {data?.situationPublication?.validity?.status
                                                    ? <Stack direction="row">
                                                        <Chip sx={{ width: "5px", height: "5px", borderRadius: "50%", backgroundColor: UI_COLOURS.GREEN, margin: "5px 5px 3px 5px", alignSelf: "center" }}></Chip>
                                                        <Typography variant="body2" sx={{ fontWeight: 600, color: UI_COLOURS.GREEN, wordBreak: "break-word" }}>{data?.situationPublication?.validity?.status || ""}</Typography>
                                                    </Stack>
                                                    : <Stack direction="row">
                                                        <Typography variant="body2" sx={{ fontWeight: 600 }}>{"-"}</Typography>
                                                    </Stack>
                                                }
                                            </Stack>
                                            <Stack spacing={2} sx={{ border: "1px solid lightgrey", borderRadius: "4px", alignItems: "center", padding: "5px", margin: "5px" }}>
                                                <Typography variant="body2" sx={textBoldBlueSx}>{t("underTraffic")}</Typography>
                                                {typeof data?.situationPublication?.underTraffic === "number"
                                                    ? <Stack direction="row">
                                                        <Chip sx={{ width: "5px", height: "5px", borderRadius: "50%", backgroundColor: data?.situationPublication?.underTraffic === 1 ? UI_COLOURS.GREEN : UI_COLOURS.RED, margin: "5px 5px 3px 5px", alignSelf: "center" }}></Chip>
                                                        <Typography variant="body2" sx={{ fontWeight: 600, color: data?.situationPublication?.underTraffic === 1 ? UI_COLOURS.GREEN : UI_COLOURS.RED, wordBreak: "break-word" }}>{data?.situationPublication?.underTraffic === 1 ? t("yes") : t("no")}</Typography>
                                                    </Stack>
                                                    : <Stack direction="row">
                                                        <Typography variant="body2" sx={{ fontWeight: 600 }}>{"-"}</Typography>
                                                    </Stack>}
                                            </Stack>
                                            <Stack spacing={2} sx={{ border: "1px solid lightgrey", borderRadius: "4px", alignItems: "center", padding: "5px", margin: "5px" }}>
                                                <Typography variant="body2" sx={textBoldBlueSx}>{t("source")}</Typography>
                                                <Typography variant="body2" sx={{ ...textBoldBlackSx, textAlign: "center" }}>{data?.situationPublication?.source || "-"}</Typography>
                                            </Stack>
                                        </Stack>
                                        <Stack direction="row" sx={{ ...eventSituationDetailsItemSx, bgcolor: UI_COLOURS.LIGHT_BLUE }}>
                                            <Stack spacing={2} width="50%">
                                                <Typography variant="body2" sx={textBoldBlackSx}>{t("startTime")}</Typography>
                                                <Typography variant="caption" sx={textBoldBlueSx}>{formatDateTime(data?.situationPublication?.validity?.startTime) || "-"}</Typography>
                                            </Stack>
                                            <Stack spacing={2} width="50%" >
                                                <Typography variant="body2" sx={textBoldBlackSx}>{t("endTime")}</Typography>
                                                <Typography variant="caption" sx={textBoldBlueSx}>{formatDateTime(data?.situationPublication?.validity?.endTime) || "-"}</Typography>
                                            </Stack>
                                        </Stack>
                                        {situationFirstPageRows.filter((row) => row.condition).map((row, index) => {
                                            return (
                                                <Stack key={index} direction="row" spacing={2} sx={{ ...eventSituationDetailsItemSx, bgcolor: index % 2 === 0 ? UI_COLOURS.WHITE : UI_COLOURS.LIGHT_BLUE }}>
                                                    <Typography variant="body2" sx={textBoldBlueSx}>{`${row.label} `}</Typography>
                                                    <Typography variant="caption" sx={{ ...textBoldBlackSx, textAlign: "end" }}>{row.value}</Typography>
                                                </Stack>
                                            )
                                        })}
                                    </Stack>
                                </Grid>
                                <Grid sx={contentInnerGridSx}>
                                    <Grid sx={eventsLeftGridSx}>
                                        <Link
                                            component="button"
                                            variant="body2"
                                            onClick={() => setSelectedMoreSituation(true)}>
                                            {t("more")}
                                        </Link>
                                    </Grid>
                                </Grid>
                            </Grid>
                        )}
                        {selectedType === EventType.SITUATION && selectedMoreSituation && (
                            <Grid sx={contentOuterGridSx}>
                                <Grid sx={contentInnerGridSx}>
                                    <Stack width="100%" spacing={2}>
                                        {situationSecondPageRows.filter((row) => row.condition).map((row, index) => {
                                            if (row.label === t("queueLength")) {
                                                return (
                                                    <Stack key={index} direction="row" spacing={2} sx={{ ...eventSituationDetailsItemSx, bgcolor: index % 2 === 0 ? UI_COLOURS.LIGHT_BLUE : UI_COLOURS.WHITE }}>
                                                        <Typography variant="body2" sx={textBoldBlueSx}>{`${row.label} `}</Typography>
                                                        <Typography variant="caption" sx={{ ...textBoldBlackSx, textAlign: "end" }}>
                                                            {row.value}
                                                            <span>{` ${data?.situationPublication?.queueLengthUnit || ""}`}</span>
                                                        </Typography>
                                                    </Stack>
                                                )
                                            }
                                            return (
                                                <Stack key={index} direction="row" spacing={2} sx={{ ...eventSituationDetailsItemSx, bgcolor: index % 2 === 0 ? UI_COLOURS.LIGHT_BLUE : UI_COLOURS.WHITE }}>
                                                    <Typography variant="body2" sx={textBoldBlueSx}>{`${row.label} `}</Typography>
                                                    <Typography variant="caption" sx={{ ...textBoldBlackSx, textAlign: "end" }}>{row.value}</Typography>
                                                </Stack>
                                            )
                                        })}
                                    </Stack>
                                </Grid>
                                <Grid sx={contentInnerGridSx}>
                                    <Grid sx={eventsLeftGridSx}>
                                        <Link
                                            component="button"
                                            variant="body2"
                                            onClick={() => setSelectedMoreSituation(false)}>
                                            {t("back")}
                                        </Link>
                                    </Grid>
                                </Grid>
                            </Grid>
                        )}
                        {selectedType === EventType.TRAFFIC && (
                            <Grid sx={contentOuterGridSx}>
                                <Grid sx={contentInnerGridSx}>
                                    <Grid sx={eventsLeftGridSx}>
                                        <Link
                                            component="button"
                                            variant="body2"
                                            onClick={() => handleSelectedType("")}>
                                            {t("backToAll")}
                                        </Link>
                                    </Grid>
                                </Grid>
                                <Grid sx={contentInnerGridSx}>
                                    <Stack spacing={2} direction="row" display="flex" width="100%">
                                        <Grid sx={{ padding: "5px", backgroundColor: UI_COLOURS.BLUE, borderRadius: "4px", minHeight: "50px", minWidth: "50px" }}>
                                            <Image width={"40"} height={"40"} style={{ objectFit: "contain", backgroundColor: UI_COLOURS.BLUE }} alt="TrafficRegulation" src={`${basePath}/esri/custom/yellow_regulation.svg`} />
                                        </Grid>
                                        <Stack direction="row" spacing={3} display="flex" justifyContent="space-between" width={"calc(100% - 60px)"}>
                                            <Stack display="flex" alignItems="center" textAlign="center">
                                                <Typography variant="body1" fontSize={14}>{t("speedLimitValue")}</Typography>
                                                <Typography variant="body2" sx={{ ...textBoldBlueSx, color: UI_COLOURS.RED }}>{data?.trafficRegulation?.speedLimitValue ? `${data?.trafficRegulation?.speedLimitValue} км/ч` : "-"}</Typography>
                                            </Stack>
                                            <Stack display="flex" alignItems="center" textAlign="center">
                                                <Typography variant="body1" fontSize={14}>
                                                    {`${t("roadName")} `}
                                                    <span color={UI_COLOURS.BLUE}>&#8470;</span>
                                                </Typography>
                                                <Typography variant="body2" sx={textBoldBlueSx}>{data?.trafficRegulation?.roadName || "-"}</Typography>
                                            </Stack>
                                            <Stack display="flex" alignItems="center" textAlign="center">
                                                <Typography variant="body1" fontSize={14}>{t("trafficValidityStatus")}</Typography>
                                                {data?.trafficRegulation?.validityStatus && (
                                                    <Stack direction="row">
                                                        <Chip sx={{ width: "5px", height: "5px", borderRadius: "50%", backgroundColor: UI_COLOURS.GREEN, margin: "5px 5px 3px 5px", alignSelf: "center" }}></Chip>
                                                        <Typography variant="body2" sx={{ fontWeight: 600, color: UI_COLOURS.GREEN, wordBreak: "break-word" }}>{data?.trafficRegulation?.validityStatus || "-"}</Typography>
                                                    </Stack>
                                                )}
                                            </Stack>
                                        </Stack>
                                    </Stack>
                                </Grid>
                                <Grid sx={{ ...contentInnerGridSx }}>
                                    <Stack width="100%" spacing={2}>
                                        <Stack direction="row" sx={{ px: 1.5, py: 1, justifyContent: "space-between", width: "100%" }}>
                                            <Stack spacing={2} width="50%">
                                                <Typography variant="body2" sx={textBoldBlackSx}>{t("startTime")}</Typography>
                                                <Typography variant="caption" sx={textBoldBlueSx}>{formatDateTime(data?.trafficRegulation?.startTime) || "-"}</Typography>
                                            </Stack>
                                            <Stack spacing={2} width="50%" >
                                                <Typography variant="body2" sx={textBoldBlackSx}>{t("endTime")}</Typography>
                                                <Typography variant="caption" sx={textBoldBlueSx}>{formatDateTime(data?.trafficRegulation?.endTime) || "-"}</Typography>
                                            </Stack>
                                        </Stack>
                                        <Stack direction="row" spacing={2} sx={{ px: 1.5, py: 1, bgcolor: UI_COLOURS.LIGHT_BLUE, justifyContent: "space-between", width: "100%" }}>
                                            <Typography variant="body2" sx={textBoldBlueSx}>{`${t("description")} `}</Typography>
                                            <Typography variant="caption" sx={{ ...textBoldBlackSx, textAlign: "end" }}>{data?.trafficRegulation?.description || ""}</Typography>
                                        </Stack>
                                        <Stack direction="row" spacing={2} sx={{ px: 1.5, py: 1, justifyContent: "space-between", width: "100%" }}>
                                            <Typography variant="body2" sx={textBoldBlueSx}>{`${t("accessRestrictionType")} `}</Typography>
                                            <Typography variant="caption" sx={{ ...textBoldBlackSx, textAlign: "end" }}>{data?.trafficRegulation?.accessRestrictionType || ""}</Typography>
                                        </Stack>
                                        <Stack direction="row" spacing={2} sx={{ px: 1.5, py: 1, bgcolor: UI_COLOURS.LIGHT_BLUE, justifyContent: "space-between", width: "100%" }}>
                                            <Typography variant="body2" sx={textBoldBlueSx}>{`${t("vehicleCategories")} `}</Typography>
                                            <Typography variant="caption" sx={{ ...textBoldBlackSx, textAlign: "end" }}>{formatArray(data?.trafficRegulation?.vehicleCategories)}</Typography>
                                        </Stack>
                                        <Stack direction="row" spacing={2} sx={{ px: 1.5, py: 1, justifyContent: "space-between", width: "100%" }}>
                                            <Typography variant="body2" sx={textBoldBlueSx}>{`${t("trafficStatus")} `}</Typography>
                                            <Typography variant="caption" sx={{ ...textBoldBlackSx, textAlign: "end" }}>{data?.trafficRegulation?.status || ""}</Typography>
                                        </Stack>
                                        <Stack direction="row" spacing={2} sx={{ px: 1.5, py: 1, bgcolor: UI_COLOURS.LIGHT_BLUE, justifyContent: "space-between", width: "100%" }}>
                                            <Typography variant="body2" sx={textBoldBlueSx}>{`${t("issuingAuthority")} `}</Typography>
                                            <Typography variant="caption" sx={{ ...textBoldBlackSx, textAlign: "end" }}>{data?.trafficRegulation?.issuingAuthority || ""}</Typography>
                                        </Stack>
                                    </Stack>
                                </Grid>
                            </Grid>
                        )}
                    </Grid>
                    <Stack direction="row-reverse" spacing={0.5} sx={buttonsStackSx}>
                        {/* <RouteEndButton isMobile={isMobile} title={t("routeEnd")} onClick={() => { }} />
                        <RouteStartButton isMobile={isMobile} title={t("routeStart")} onClick={() => { }} /> */}
                        <ZoomToButton isMobile={isMobile} title={t("zoomTo")} onClick={handleZoomClick} />
                    </Stack>
                </Grid>
            </CalcitePanel>
        </ThemeProvider>
    )

}