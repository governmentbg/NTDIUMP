type LayerType = "Road"
    | "Railway"
    | "Transport"
    | "Event"
    | "Roadside";

export const LAYERS_TITLES: Record<LayerType, string> = {
    Road: "Данни от АПИ",
    Railway: "Данни от НКЖИ",
    Transport: "Транспортни данни",
    Event: "Събития",
    Roadside: "Крайпътни обекти"
} as const;

type TrasportSublayer = "Stops"
    | "Routes";

export const TRANSPORT_SUBLAYERS_TITLES: Record<TrasportSublayer, string> = {
    Stops: "Спирки",
    Routes: "Маршрути"
} as const;

type EventSublayer = "Events"
    | "EventsLines"
    | "EventsZones";

export const EVENT_SUBLAYERS_TITLES: Record<EventSublayer, string> = {
    Events: "Събития",
    EventsLines: "Събития (линии)",
    EventsZones: "Събития (зони)",
} as const;

export type RailwaySublayer =
    | "Stations"
    | "Crossings"
    | "Culverts"
    | "LevelCrossings"
    | "Tunnels"
    | "Bridges"
    | "Tracks"
    | "RetainingWalls"
    | "RailwayLines"
    | "Interstations";

export const RAILWAY_SUBLAYERS_TITLES: Record<RailwaySublayer, string> = {
    Stations: "Гари",
    Crossings: "Пресичания",
    Culverts: "Водостоци",
    LevelCrossings: "Прелези",
    Tunnels: "Тунели",
    Bridges: "Мостове",
    Tracks: "Коловози",
    RetainingWalls: "Подпорни стени",
    RailwayLines: "ЖП линии",
    Interstations: "Междугария",
} as const;

export type RiaSublayer =
    | "BridgesRia"
    | "RoadNetwork"
    | "Roads"
    | "ParallelTransverseInfrastructure";

export const RIA_SUBLAYERS_TITLES: Record<RiaSublayer, string> = {
    BridgesRia: "Мостове",
    RoadNetwork: "Пътна мрежа",
    Roads: "Пътища",
    ParallelTransverseInfrastructure: "Успоредна и напречна инфраструктура",
} as const;

export type RoadsideSublayer =
    | "FuelAndChargingStations"
    | "Parkings"
    | "RestAndServiceAreas"
    | "InfrastructureFacilities"
    | "TollPurchasePoints"
    | "OtherRoadsideObjects"
    | "CyclingNetwork"
    | "ParkingsLines"
    | "RestAndServiceAreasLines"
    | "InfrastructureFacilitiesLines"
    | "OtherRoadsideObjectsLines"
    | "PaidParkingZones"
    | "FuelAndChargingStationsZones"
    | "ParkingsZones"
    | "RestAndServiceAreasZones"
    | "InfrastructureFacilitiesZones"
    | "OtherRoadsideObjectsZones";

export const ROADSIDE_SUBLAYERS_TITLES: Record<RoadsideSublayer, string> = {
    FuelAndChargingStations: "Горивни и зарядни станции",
    Parkings: "Паркинги",
    RestAndServiceAreas: "Места за почивка и предоставяне на услуги",
    InfrastructureFacilities: "Инфраструктурни съоръжения",
    TollPurchasePoints: "Места за заплащане на тол такси",
    OtherRoadsideObjects: "Други крайпътни обекти",
    CyclingNetwork: "Велосипедна мрежа",
    ParkingsLines: "Паркинги (линии)",
    RestAndServiceAreasLines: "Места за почивка и предоставяне на услуги (линии)",
    InfrastructureFacilitiesLines: "Инфраструктурни съоръжения (линии)",
    OtherRoadsideObjectsLines: "Други крайпътни обекти (линии)",
    PaidParkingZones: "Зони за платено паркиране",
    FuelAndChargingStationsZones: "Горивни и зарядни станции (зони)",
    ParkingsZones: "Паркинги (зони)",
    RestAndServiceAreasZones: "Места за почивка и предоставяне на услуги (зони)",
    InfrastructureFacilitiesZones: "Инфраструктурни съоръжения (зони)",
    OtherRoadsideObjectsZones: "Други крайпътни обекти (зони)",
} as const;

type ЕventGeometryType = "Point"
    | "Line"
    | "Poly";

export const EVENT_GEOMETRIES: Record<ЕventGeometryType, string> = {
    Point: "Point",
    Line: "Line",
    Poly: "Poly"
} as const;

type PopupType = "Stop"
    | "Route"
    | "Parking"
    | "Charger"
    | "Bikepath"
    | "EventPoint"
    | "EventLine"
    | "EventPoly"
    | "ParkingZone"
    | "Energy";

export const POPUPS: Record<PopupType, string> = {
    Stop: "stop",
    Route: "route",
    Parking: "parking",
    Charger: "charger",
    Bikepath: "bikepath",
    EventPoint: "event-Point",
    EventLine: "event-Line",
    EventPoly: "event-Poly",
    ParkingZone: "parkingzone",
    Energy: "energy"
} as const;