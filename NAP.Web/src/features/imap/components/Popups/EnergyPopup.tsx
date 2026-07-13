"use client"


import dynamic from "next/dynamic";
import { useTranslations } from "next-intl";
import React from "react";
import Image from "next/image";
import Link from "next/link";
import { Chip, Grid, Stack, ThemeProvider, Typography } from "@mui/material";

const CalcitePanel = dynamic(
    () =>
        import("@esri/calcite-components-react").then(
            (mod) => mod.CalcitePanel
        ),
    { ssr: false }
);

import { basePath } from "@/shared/utils";
import {
    buttonsStackSx, panelWrapperCss, theme, useMapContext,
    UI_COLOURS, rowStackNoWrapSx, rowStackWrapSx, keyFullRowSx,
    valueFullRowSx, keyHalfRowSx, valueHalfRowSx,
    parkingFacilitySx, parkingFacilitySvgCss, textBolderBlueSx,
    textBoldBlueSx, textBoldBlackSx,
} from "@/features/imap";
import { IconTooltip, MainImage, RouteEndButton, RouteStartButton, ZoomToButton } from "./Common";

type Props = {
    data: IEnergy;
    graphic: __esri.Graphic;
    view: __esri.MapView | null;
}

interface IEnergy {
    objectType: ObjectType | string | null;
    operator: string | null;
    accessibility: IAccessibility | null;
    accessibilityString: string | null;
    accessibilitiesDetailed: IAccessibilityDetail[] | null;
    operatingHours: IOperatingHours[] | null;
    operatingHoursString: string | null;
    name: string | null;
    amenities: Array<Amenity | string> | null;
    amenitiesDetailed: IAmenityDetail[] | null;
    siteName: string | null;
    authenticationMethods: Array<AuthMethod | string> | null;
    authenticationMethodsDetailed: IAuthMethodDetail[] | null;
    fuelTypes: string[] | null;
    fuelTypesDetailed: IFuelTypeDetail[] | null;
    capacity: ICapacity | null;
    facilities: Array<Facility | string> | null;
    facilitiesDetailed: IFacilityDetail[] | null;
    email: IEmail | null;
    price: IPrice[] | null;
    typeOfSite: string | null;
    connectors: IConnector[] | null;
    connectorsGroups: IConnectorGroup[] | null;
    address: string | null;

    organizationId: string | null;
    operatorId: string | null;
    facilityType: string | null;
    namei18n: string | null;
    chargingPointName: string | null;
    facilityStatus: string | null;
    truckSpaces: string | null;
    roadId: string | null;
    direction: string | null;
    postCode: string | null;
    closeCity: string | null;
    siteId: string | null;
    stationId: string | null;
    chargingPointId: string | null;
    facilityId: string | null;
    connectorsString: string | null;
}

interface IAuthMethodDetail {
    value: AuthMethod | string | null;
    name: string | null;
}

interface IAmenityDetail {
    value: Amenity | string | null;
    name: string | null;
}

interface IFacilityDetail {
    value: Facility | string | null;
    name: string | null;
}

interface IFuelTypeDetail {
    value: FuelType | string | null;
    name: string | null;
    type: FuelTypeGroup | string | null;
}

interface IAccessibilityDetail {
    value: string | null;
    name: string | null;
}

interface IAccessibility {
    isOpenToPublic: boolean | null;
    wheelchairAccessible: boolean | null;
}

interface IOperatingHours {
    applicableDays: string | null;
    startTime: string | null;
    endTime: string | null;
}

interface ICapacity {
    fuelPumps: number | null;
    parkingSpaces: number | null;
}

interface IEmail {
    phoneNumber: string | null;
    email: string | null;
    website: string | null;
}

interface IPrice {
    fuelType: string | null;
    price: number | null;
    currency: string | null;
}

interface IConnectorGroup {
    type: string | null;
    maxPowerKW: number | null;
    availableCount: number | null;
    totalCount: number | null;
}

interface IConnector {
    chargingPointType: string | null;
    chargingPowerKW: number | null;
    connectorTypes: string[] | null;
    numberOfChargingPoints: number | null;
}

interface ITypeInfo {
    src: string;
    group: string;
    price: string | null;
    name: string;
}

interface IIconInfo {
    src: string;
    alt: string;
}

enum ObjectType {
    ENERGY = "Energy",
    GASSTATION = "GasStation"
}

enum FuelType {
    GASOLINE95 = "gasoline95",
    GASOLINE100 = "gasoline100",
    DIESEL = "diesel",
    ADBLUE = "adblue",
    LPG = "lpg",
    PREMIUMDIESEL = "premiumDiesel"
}

enum FuelTypeGroup {
    GASOLINE = "gasoline",
    DIESEL = "diesel",
    LPG = "lpg"
}

enum AuthMethod {
    CREDIT_CARD = "creditCard",
    MOBILE_APP = "mobileApp",
    RFID_CARD = "rfidCard",
    DEBIT_CARD = "debitCard",
    CASH = "cash",
    FUEL_CARD = "fuelCard",
    MOBILE_PAYMENT = "mobilePayment",
    PREPAID_CARD = "prepaidCard",
    APPS = "apps"
}

enum Facility {
    FIRE_EXTINGUISHER = "fireExtinguisher",
    EMERGENCY_STOP_BUTTON = "emergencyStopButton",
    VIDEO_SURVEILLANCE = "videoSurveillance",
    HAZARD_SENZOR = "hazardSensor"
}

enum Amenity {
    WC = "wc",
    AIR_PUMP = "airPump",
    ATM = "atm",
    FOOD_AND_BEVERAGE = "foodAndBeverage",
    CAR_WASH = "carWash",
    WHEELCHAIR_ACCESSIBLE = "wheelchairAccessible",
    SHOP = "shop"
}

const calculateAvailableLabel = (available: number | null, total: number | null) => {
    if (typeof available === "number" && typeof total === "number" && total >= available) {
        return `${available}/${total}`;
    }
    return "";
};

const calculateAccessibilityLabel = (data: IEnergy) => {
    if (!data?.accessibilitiesDetailed?.length) return "";
    const items: string[] = [];
    (data?.accessibilitiesDetailed || []).forEach((a: IAccessibilityDetail) => {
        if (a.name) {
            items.push(a.name);
        }
    })
    return items.join(", ");
};

const services: Record<Amenity | Facility | string, IIconInfo> = {
    [Amenity.WC]: {
        src: `${basePath}/esri/custom/wc.svg`,
        alt: "WC",
    },
    [Amenity.AIR_PUMP]: {
        src: `${basePath}/esri/custom/air_pump.svg`,
        alt: "AirPump",
    },
    [Amenity.ATM]: {
        src: `${basePath}/esri/custom/atm.svg`,
        alt: "Atm",
    },
    [Amenity.FOOD_AND_BEVERAGE]: {
        src: `${basePath}/esri/custom/restaurant.svg`,
        alt: "FoodAndBeverage",
    },
    [Amenity.CAR_WASH]: {
        src: `${basePath}/esri/custom/car_wash.svg`,
        alt: "CarWash",
    },
    [Amenity.WHEELCHAIR_ACCESSIBLE]: {
        src: `${basePath}/esri/custom/wheelchair_accessible.svg`,
        alt: "WheelchairAccessible",
    },
    [Amenity.SHOP]: {
        src: `${basePath}/esri/custom/shop.svg`,
        alt: "Shop",
    },
    [Facility.FIRE_EXTINGUISHER]: {
        src: `${basePath}/esri/custom/fire_extinguisher.svg`,
        alt: "FireExtinguisher",
    },
    [Facility.EMERGENCY_STOP_BUTTON]: {
        src: `${basePath}/esri/custom/emergency_stop_button.svg`,
        alt: "EmergencyStopButton",
    },
    [Facility.VIDEO_SURVEILLANCE]: {
        src: `${basePath}/esri/custom/camera.svg`,
        alt: "VideoSurveillance",
    },
    [Facility.HAZARD_SENZOR]: {
        src: `${basePath}/esri/custom/hazard_sensor.svg`,
        alt: "HazardSensor",
    }
};

const authMethods: Record<AuthMethod | string, IIconInfo> = {
    [AuthMethod.CREDIT_CARD]: {
        src: `${basePath}/esri/custom/credit_card.svg`,
        alt: "CreditCard",
    },
    [AuthMethod.MOBILE_APP]: {
        src: `${basePath}/esri/custom/mobile_2.svg`,
        alt: "Mobile",
    },
    [AuthMethod.RFID_CARD]: {
        src: `${basePath}/esri/custom/contactless.svg`,
        alt: "Contactless",
    },
    [AuthMethod.DEBIT_CARD]: {
        src: `${basePath}/esri/custom/debit_card.svg`,
        alt: "DebitCard",
    },
    [AuthMethod.CASH]: {
        src: `${basePath}/esri/custom/cash_2.svg`,
        alt: "Cash",
    },
    [AuthMethod.FUEL_CARD]: {
        src: `${basePath}/esri/custom/fuel_card.svg`,
        alt: "FuelCard",
    },
    [AuthMethod.MOBILE_PAYMENT]: {
        src: `${basePath}/esri/custom/mobile_2.svg`,
        alt: "Mobile",
    },
    [AuthMethod.APPS]: {
        src: `${basePath}/esri/custom/mobile_2.svg`,
        alt: "Apps",
    },
    [AuthMethod.PREPAID_CARD]: {
        src: `${basePath}/esri/custom/prepaid_card.svg`,
        alt: "PrepaidCard",
    }
};

const AuthMethods: React.FC<{ data: IEnergy, methods: Record<AuthMethod | string, IIconInfo>, mobile: boolean }> = ({ data, methods, mobile }) => {
    return (
        <>
            {(data?.authenticationMethodsDetailed || []).map((m: IAuthMethodDetail, index) => {
                const method = m?.value && methods[m.value];
                if (method) {
                    return (
                        <Grid key={index} sx={{ display: "flex", justifyContent: "center", alignItems: "center", width: "25px", height: "25px" }}>
                            <IconTooltip title={m?.name || ""} offset={mobile ? [0, -14] : [0, -4]}>
                                <Image src={method.src} alt={method.alt} height={20} width={20} style={{ width: "auto" }} />
                            </IconTooltip>
                        </Grid>
                    )
                }
            })
            }
        </>
    )
};

const Services: React.FC<{ data: IEnergy, services: Record<Facility | Amenity | string, IIconInfo> }> = ({ data, services }) => {
    return (
        <>
            {(data?.amenitiesDetailed || []).map((a: IAmenityDetail, index) => {
                const amenity = a?.value && services[a.value];
                if (amenity) {
                    return (
                        <Grid key={"amenity" + index} sx={{ ...parkingFacilitySx, bgcolor: UI_COLOURS.BLUE }}>
                            <IconTooltip title={a?.name || ""} offset={[0, -4]}>
                                <Image src={amenity.src} alt={amenity.alt} height={25} width={25} style={parkingFacilitySvgCss} />
                            </IconTooltip>
                        </Grid>
                    )
                }
            })}
            {(data?.facilitiesDetailed || []).map((f: IFacilityDetail, index) => {
                const facility = f?.value && services[f.value];
                if (facility) {
                    return (
                        <Grid key={"facility" + index} sx={{ ...parkingFacilitySx, bgcolor: UI_COLOURS.BLUE }}>
                            <IconTooltip title={f?.name || ""} offset={[0, -4]}>
                                <Image src={facility.src} alt={facility.alt} height={25} width={25} style={parkingFacilitySvgCss} />
                            </IconTooltip>
                        </Grid>
                    )
                }
            })}
        </>
    )
};

const ConnectorAvailableSpaces: React.FC<{ title: string, available: number | null, total: number | null }> = ({ title, available, total }) => {
    const isFull = !available;
    const label = calculateAvailableLabel(available, total);
    let bgColor = label && isFull ? UI_COLOURS.RED : UI_COLOURS.GREEN;
    if (!label) {
        bgColor = UI_COLOURS.LIGHT_GREY;
    }
    const color = label ? UI_COLOURS.WHITE : UI_COLOURS.BLUE;
    return (
        <Chip
            label={label || "-/-"}
            title={title}
            size="small"
            sx={{
                bgcolor: bgColor,
                color: color,
                fontWeight: 600,
                height: "30px",
                width: "fit-content",
                borderRadius: "4px",
                fontSize: "16px",
                minWidth: "65px",
                maxWidth: "85px",
                px: "2px"
            }}
        />
    )
};

const WorkingHours: React.FC<{ data: IEnergy }> = ({ data }) => {
    if (data?.operatingHours && Array.isArray(data?.operatingHours)) {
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

export function EnergyPopup({ data, graphic, view }: Props) {
    const { isMobile } = useMapContext();
    const t = useTranslations("esrimap.poi");

    const handleZoomClick = () => {
        if (!view || !graphic?.geometry) return;
        view.goTo(graphic);
    };

    const calculateTypeInfos = (data: IEnergy) => {
        const types: ITypeInfo[] = [];
        if (data?.fuelTypesDetailed?.length) {
            data?.fuelTypesDetailed?.forEach((f) => {
                const _price = (data?.price || []).find(p => p.fuelType === f?.value)?.price || "";
                const _currency = (data?.price || []).find(p => p.fuelType === f?.value)?.currency || "";
                const price = _price && _currency ? `${_price}/${_currency}` : "";
                if (f?.type === FuelTypeGroup.GASOLINE) {
                    types.push({
                        group: t("gasoline"),
                        name: f?.name || "",
                        src: `${basePath}/esri/custom/fuel_station.svg`,
                        price: price
                    })
                } else if (f?.type === FuelTypeGroup.DIESEL) {
                    types.push({
                        group: t("diesel"),
                        name: f?.name || "",
                        src: `${basePath}/esri/custom/fuel_station.svg`,
                        price: price
                    })
                } else if (f?.type === FuelTypeGroup.LPG) {
                    types.push({
                        group: t("lpg"),
                        name: f?.name || "",
                        src: `${basePath}/esri/custom/gas_station.svg`,
                        price: price
                    })
                } else if (f?.name) {
                    types.push({
                        group: "",
                        name: f?.name || "",
                        src: "",
                        price: price
                    })
                }
            });
        }
        if (data?.connectors?.length) {
            data?.connectors?.forEach((c) => {
                if (c?.connectorTypes?.length) {
                    c?.connectorTypes?.forEach((t) => {
                        types.push({
                            group: t,
                            name: typeof c.chargingPowerKW === "number" ? `${c.chargingPowerKW} kW` : "",
                            src: `${basePath}/esri/custom/ev_station.svg`,
                            price: ""
                        })
                    })
                }
            })
        }
        return types;
    };

    const typesInfos = calculateTypeInfos(data);

    const validateUrl = (value: string | null | undefined) => {
        if (!value) return false;
        try {
            const url = new URL(value);
            return url.protocol === "http:" || url.protocol === "https:";
        } catch {
            return false;
        }
    };

    return (
        <ThemeProvider theme={theme}>
            <CalcitePanel style={panelWrapperCss} >
                {data?.objectType === ObjectType.ENERGY && (
                    <>
                        <Grid container spacing={1.5} alignItems="flex-start" justifyContent="space-between" pt="5px">
                            <Stack direction="row" spacing={1} justifyContent="space-between" width="100%" mt={1}>
                                <Stack direction="row" spacing={1}>
                                    <MainImage src="/esri/custom/electric_car.svg" alt="EnergyStation" />
                                    <Stack alignItems="flex-start" spacing={1}>
                                        <Grid display="flex" flexWrap="wrap">
                                            <Grid mr="8px">
                                                <Image src={`${basePath}/esri/custom/location_on.svg`} alt="Location" height={20} width={20} style={{ width: "auto" }} />
                                            </Grid>
                                            <Typography variant="body2" sx={textBoldBlueSx}>
                                                {data?.siteName || data?.name || ""}
                                            </Typography>
                                        </Grid>
                                        <Typography variant="body2" fontWeight={600} color="text.secondary">
                                            {data?.typeOfSite || ""}
                                        </Typography>
                                    </Stack>
                                    <Stack alignItems="flex-start" spacing={1}>
                                    </Stack>
                                </Stack>
                                <Stack direction="row" spacing={0} justifyContent="flex-end" flexWrap="wrap" maxWidth="60px">
                                    <AuthMethods data={data} methods={authMethods} mobile={isMobile} />
                                </Stack>
                            </Stack>
                        </Grid>
                        <Grid mt={2} overflow="hidden">
                            <Stack direction="row" spacing={3} sx={{ ...rowStackWrapSx, justifyContent: "flex-start", bgcolor: UI_COLOURS.LIGHT_BLUE }}>
                                <Stack direction="row" alignItems="center" spacing={1} sx={{ justifyContent: "space-between", width: "100%", p: 1 }}>
                                    <Grid size={6} style={{ minWidth: "25px", maxWidth: "25px", minHeight: "25px", maxHeight: "25px" }}>
                                        <Image src={`${basePath}/esri/custom/calendar.svg`} alt="WorkingHours" height={25} width={25} style={{ minWidth: "25px", maxWidth: "25px", minHeight: "25px", maxHeight: "25px" }} />
                                    </Grid>
                                    <Typography variant="body2" sx={textBolderBlueSx}>{data?.operatingHoursString?.toLocaleLowerCase() || "-"}</Typography>
                                </Stack>
                            </Stack>
                        </Grid>
                        <Grid mt={1.5} overflow="hidden">
                            {data.connectorsGroups?.map((conn, index) => {
                                return (
                                    <Stack key={index} direction="row" spacing={1} sx={{ ...rowStackNoWrapSx, bgcolor: index % 2 ? UI_COLOURS.LIGHT_BLUE : UI_COLOURS.WHITE }} >
                                        <Stack direction="row" flexBasis="42%" minWidth="42%" maxWidth="42%">
                                            <Typography variant="body2" sx={{ ...textBolderBlueSx, flexBasis: "80%" }}>
                                                {conn?.type || ""}
                                            </Typography>
                                        </Stack>
                                        <Stack direction="row" justifyContent="space-between" flexBasis="58%" minWidth="58%" maxWidth="58%">
                                            <Stack direction="row" alignItems="center" spacing={1}>
                                                <Typography variant="body2" sx={textBolderBlueSx}>{conn.maxPowerKW}kW</Typography>
                                            </Stack>
                                            <Stack direction="row" alignItems="center" spacing={2} sx={{ justifyContent: "flex-end", minWidth: "50%", maxWidth: "50%" }}>
                                                <Image src={`${basePath}/esri/custom/ev_power.svg`} alt="EvPower" height={12} width={12} />
                                                <ConnectorAvailableSpaces title={t("availableSpaces")} available={conn?.availableCount} total={conn?.totalCount} />
                                            </Stack>
                                        </Stack>
                                    </Stack>
                                )
                            })}
                            <Stack direction="row" spacing={2} sx={{ ...rowStackNoWrapSx, bgcolor: data?.connectorsGroups?.length && data?.connectorsGroups?.length % 2 === 0 ? UI_COLOURS.WHITE : UI_COLOURS.LIGHT_BLUE }}>
                                <Typography variant="body2" sx={keyFullRowSx}>{`${t("location")} `}</Typography>
                                <Typography variant="caption" sx={valueFullRowSx}>{data?.address?.toLocaleLowerCase() || ""}</Typography>
                            </Stack>
                            <Stack direction="row" spacing={2} sx={{ ...rowStackNoWrapSx, bgcolor: data?.connectorsGroups?.length && data?.connectorsGroups?.length % 2 === 0 ? UI_COLOURS.LIGHT_BLUE : UI_COLOURS.WHITE }}>
                                <Typography variant="body2" sx={keyFullRowSx}>{`${t("accessibility")} `}</Typography>
                                <Typography variant="caption" sx={valueFullRowSx}>{data?.accessibilityString?.toLocaleLowerCase() || ""}</Typography>
                            </Stack>
                            <Stack direction="row" spacing={2} sx={{ ...rowStackNoWrapSx, bgcolor: data?.connectorsGroups?.length && data?.connectorsGroups?.length % 2 === 0 ? UI_COLOURS.WHITE : UI_COLOURS.LIGHT_BLUE }}>
                                <Typography variant="body2" sx={keyFullRowSx}>{`${t("operator")} `}</Typography>
                                <Typography variant="caption" sx={valueFullRowSx}>{data?.operator || ""}</Typography>
                            </Stack>
                        </Grid>
                    </>
                )}
                {data?.objectType === ObjectType.GASSTATION && (
                    <>
                        <Grid container spacing={1.5} alignItems="flex-start" justifyContent="space-between" pt="5px">
                            <Stack direction="row" spacing={1} justifyContent="space-between" width="100%" mt={1}>
                                <Stack direction="row" spacing={1}>
                                    <MainImage src="/esri/custom/gas_station_yellow.svg" alt="GasStation" />
                                    <Stack alignItems="flex-start" spacing={1}>
                                        <Stack direction="row" spacing={1}>
                                            {typeof data?.capacity?.fuelPumps === "number" && (
                                                <Stack direction="row" spacing={1} sx={{ alignItems: "center", justifyContent: "space-between" }}>
                                                    <Grid size={6}>
                                                        <Image src={`${basePath}/esri/custom/fuel_pump.svg`} alt="FuelPump" height={20} width={20} style={{ minWidth: "20px", maxWidth: "20px", minHeight: "20px", maxHeight: "20px" }} />
                                                    </Grid>
                                                    <Typography variant="body2" sx={textBolderBlueSx}>{data?.capacity?.fuelPumps}</Typography>
                                                </Stack>
                                            )}
                                            {typeof data?.capacity?.parkingSpaces === "number" && (
                                                <Stack direction="row" spacing={1} sx={{ alignItems: "center", justifyContent: "space-between" }}>
                                                    <Grid size={6}>
                                                        <Image src={`${basePath}/esri/custom/garage.svg`} alt="Cars" height={20} width={20} style={{ minWidth: "20px", maxWidth: "20px", minHeight: "20px", maxHeight: "20px" }} />
                                                    </Grid>
                                                    <Typography variant="body2" sx={textBolderBlueSx}>{data?.capacity?.parkingSpaces}</Typography>
                                                </Stack>
                                            )}
                                        </Stack>
                                        <Grid display="flex" flexWrap="wrap">
                                            <Grid mr="8px">
                                                <Image src={`${basePath}/esri/custom/location_on.svg`} alt="Location" height={20} width={20} style={{ width: "auto" }} />
                                            </Grid>
                                            <Typography variant="body2" sx={textBoldBlueSx}>
                                                {data?.siteName || data?.name || ""}
                                            </Typography>
                                        </Grid>
                                        <Typography variant="body2" sx={textBoldBlackSx}>
                                            {data?.typeOfSite || ""}
                                        </Typography>
                                    </Stack>
                                    <Stack alignItems="flex-start" spacing={1}>
                                    </Stack>
                                </Stack>
                                <Stack direction="row" spacing={0} justifyContent="flex-end" flexWrap="wrap" maxWidth="60px">
                                    <AuthMethods data={data} methods={authMethods} mobile={isMobile} />
                                </Stack>
                            </Stack>
                        </Grid>
                        <Grid mt={2} overflow="hidden">
                            <Stack direction="row" spacing={3} sx={{ ...rowStackWrapSx, justifyContent: "flex-start", bgcolor: UI_COLOURS.LIGHT_BLUE }}>
                                <Stack direction="row" alignItems="center" spacing={1} sx={{ justifyContent: "space-between", width: "100%", p: 1 }}>
                                    <Grid size={6} style={{ minWidth: "25px", maxWidth: "25px", minHeight: "25px", maxHeight: "25px" }}>
                                        <Image src={`${basePath}/esri/custom/calendar.svg`} alt="WorkingHours" height={25} width={25} style={{ minWidth: "25px", maxWidth: "25px", minHeight: "25px", maxHeight: "25px" }} />
                                    </Grid>
                                    <WorkingHours data={data} />
                                </Stack>
                            </Stack>
                        </Grid>
                        <Grid mt={1.5} overflow="hidden">
                            {typesInfos.map((type, index) => {
                                return (
                                    <Stack key={index} direction="row" spacing={1} sx={{ ...rowStackNoWrapSx, bgcolor: index % 2 ? UI_COLOURS.LIGHT_BLUE : UI_COLOURS.WHITE }}>
                                        <Stack direction="row" flexBasis="30%" minWidth="30%" maxWidth="30%">
                                            <Typography variant="overline" sx={{ ...textBolderBlueSx, flexBasis: "80%" }}>
                                                {type.group}
                                            </Typography>
                                        </Stack>
                                        <Stack direction="row" justifyContent="space-between" flexBasis="70%" minWidth="70%" maxWidth="70%">
                                            <Stack direction="row" alignItems="center" spacing={2} sx={{ justifyContent: "flex-start", minWidth: "50%", maxWidth: "50%" }}>
                                                {type?.src
                                                    ? <Image src={type.src} alt="Type" height={12} width={12} />
                                                    : <Grid minWidth={12} minHeight={12}></Grid>}
                                                <Grid>
                                                    <Typography variant="overline" sx={textBolderBlueSx}>{type.name}</Typography>
                                                </Grid>
                                            </Stack>
                                            <Stack direction="row" alignItems="center" spacing={1}>
                                                <Typography variant="body2" sx={textBolderBlueSx}>{type.price}</Typography>
                                            </Stack>
                                        </Stack>
                                    </Stack>
                                )
                            })}
                            <Stack direction="row" mt={2} spacing={1} sx={{ ...rowStackWrapSx, justifyContent: "center", bgcolor: UI_COLOURS.WHITE }}>
                                <Services data={data} services={services} />
                            </Stack>
                            <Stack direction="row" spacing={2} sx={{ ...rowStackNoWrapSx, bgcolor: typesInfos.length % 2 === 0 ? UI_COLOURS.WHITE : UI_COLOURS.LIGHT_BLUE }}>
                                <Typography variant="body2" sx={keyFullRowSx}>{`${t("location")} `}</Typography>
                                <Typography variant="caption" sx={valueFullRowSx}>{data?.address?.toLocaleLowerCase() || ""}</Typography>
                            </Stack>
                            <Stack direction="row" spacing={2} sx={{ ...rowStackNoWrapSx, bgcolor: typesInfos.length % 2 === 0 ? UI_COLOURS.LIGHT_BLUE : UI_COLOURS.WHITE }}>
                                <Typography variant="body2" sx={keyFullRowSx}>{`${t("accessibility")} `}</Typography>
                                <Typography variant="caption" sx={valueFullRowSx}>{calculateAccessibilityLabel(data)}</Typography>
                            </Stack>
                            <Stack direction="row" spacing={2} sx={{ ...rowStackNoWrapSx, bgcolor: typesInfos.length % 2 === 0 ? UI_COLOURS.WHITE : UI_COLOURS.LIGHT_BLUE }}>
                                <Typography variant="body2" sx={keyFullRowSx}>{`${t("operator")} `}</Typography>
                                <Typography variant="caption" sx={valueFullRowSx}>{data?.operator || ""}</Typography>
                            </Stack>
                            <Stack direction="row" spacing={2} sx={{ ...rowStackNoWrapSx, bgcolor: typesInfos.length % 2 === 0 ? UI_COLOURS.LIGHT_BLUE : UI_COLOURS.WHITE }}>
                                <Typography variant="caption" sx={keyHalfRowSx}>
                                    {`${t("phone")} `}
                                    <Typography variant="caption" sx={valueHalfRowSx}>{data?.email?.phoneNumber || ""}</Typography>
                                </Typography>
                                <Typography variant="caption" sx={keyHalfRowSx}>
                                    {`${t("email")} `}
                                    <Typography variant="caption" sx={valueHalfRowSx}>{data?.email?.email || ""}</Typography>
                                </Typography>
                            </Stack>
                            <Stack direction="row" spacing={2} sx={{ ...rowStackNoWrapSx, bgcolor: typesInfos.length % 2 === 0 ? UI_COLOURS.WHITE : UI_COLOURS.LIGHT_BLUE }}>
                                <Typography variant="body2" sx={keyFullRowSx}>{`${t("website")} `}</Typography>
                                {validateUrl(data?.email?.website)
                                    ? <Link
                                        href={data?.email?.website as string}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        style={{ color: UI_COLOURS.BLUE, textDecoration: "underline" }}
                                    >
                                        {data?.email?.website}
                                    </Link>
                                    : <Typography variant="caption" sx={valueFullRowSx}>{data?.email?.website || ""}</Typography>}
                            </Stack>
                        </Grid>
                    </>
                )}
                <Stack direction="row-reverse" spacing={0.5} sx={buttonsStackSx}>
                    {/* <RouteEndButton isMobile={isMobile} title={t("routeEnd")} onClick={() => { }} />
                    <RouteStartButton isMobile={isMobile} title={t("routeStart")} onClick={() => { }} /> */}
                    <ZoomToButton isMobile={isMobile} title={t("zoomTo")} onClick={handleZoomClick} />
                </Stack>
            </CalcitePanel>
        </ThemeProvider >
    );
}
