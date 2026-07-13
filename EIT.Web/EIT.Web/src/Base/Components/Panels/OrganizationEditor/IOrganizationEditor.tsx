import { Point, Polygon } from "@arcgis/core/geometry";
import { IButtonInfo } from "../../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/Base/interfaces/reducers/IAppConfig";

export interface IOrganizationData {
    origin: string;
    countrycode: number;
    identificationcode: string;
    typeid: string;
    name: string;
    address: string;
    phonenumber: string;
    email: string;
    website: string;
    shortname: string;
    statusid: string;
    isecnlisted: number;
    isphnlisted: number;
    statusdescription: string;
    locationpoint: Point;
    zone: Polygon;
    zonedescription: string;
    hyperlinks: IHyperlink[];
}

export interface IHyperlink{
    name: string;
    url: string;
    description: string;
    typeid: number;
}

export interface ICreateOrganizationProps {
    createModeTitle: string;
    editModeTitle: string;
    requiredMessage: string;
    emailErrorMessage: string;
    websiteErrorMessage: string;
    listOrganizations: string;
    getRegixStatus: string;
    organizationSection: IOrganizationSection;
    responsibilityZoneSection: IResponsibilityZoneSection;
    authorityPowersSection: IAuthorityPowersSection;
    buttons: {
        [key: string]: IButtonInfo;
    }
}

export interface IFieldError {
    error: boolean;
    message?: string;
}

export interface IOrganizationSection {
    label: string;
    fields: {
        [key: string]: IField;
    };
}

export interface IResponsibilityZoneSection {
    label: string;
    fields: {
        [key: string]: any;
    };
    buttons: {
        zoom: IButtonInfo;
        mark: IButtonInfo;
        clear: IButtonInfo;
    }
    locationPicker: ILocationPicker;
}

export interface ILocationPicker {
    label: string;
    mapDraw: IMapDraw;
    coordinates: ICoordinates
}

export interface IMapDraw {
    label: string;
    
    buttons: {
        [key: string]: IButtonInfo;
    }
}

export interface ICoordinates {
    label: string;
    hint: string;
    fields: {
        [key: string]: IField;
    };
    errorMessagePoint: string;
    errorMessagePolygon: string;
    errorMessageLine: string;
    buttons: {
        [key: string]: IButtonInfo;
    }
}

export interface IAuthorityPowersSection {
    label: string;
    subSection: {
        [key: string]: ISubSection;
    };
    locationPicker: ILocationPicker;
}

export interface ISubSection {
    label: string;
    createNewDocument: string;
    fields: {
        [key: string]: IField;
    }
}

export interface IField {
    label: string;
    type: string;
    defaultLabel?: string;
    errorMessage?: string;
    radioOptions?: {
        bulgarian: {
            label: string;
        };
        foreign: {
            label: string;
        };
    };
    options?: Option[];
    domainUrl?: string;
}

export interface Option {
    id: string;
    label: string;
}