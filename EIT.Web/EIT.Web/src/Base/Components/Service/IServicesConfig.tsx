import {
    IButtonInfo,
    IUrlInfo,
} from '../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/Base/interfaces/reducers/IAppConfig';
import { IField } from '../Panels/OrganizationEditor/IOrganizationEditor';

export interface IServicesConfig {
    [key: string]: IServiceInterface;
}
export interface IServiceInterface {
    submitServiceUrl: string;
    statusUrl?: string;
    uploadAttachmentUrl?: string;
    gridCountUrl?: string;
    eAuthLoginUrl?: string;
    eAuthGetUserUrl?: string;
    eAuthCheckStatusUrl?: string;
    permissions?: string[];
    permissionsMessage?: string;
    title: string;
    loadingLabel?: string;
    iconUrl: IUrlInfo;
    infoStep: IInfoStep;
    userStep: IUserStep;
    authenticationStep: IAuthenticationStep;
    applicationInfoStep: IApplicationInfoStep;
    areaOfInterest: IAreaOfInterest;
    previewStep: IPreviewStep;
    resultStep: IResultStep;
    importCSVStep: any;
    forwardButton: IButtonInfo
    backButton: IButtonInfo
    closeButton: IButtonInfo
}

export interface IApplicationInfoStep {
    stepLabel: string;
    descriptionHtml: IUrlInfo;
    resultLabel: string;
    resultInfoLabel: string;
    resultDateLabel: string;
    authLabel: string;
    buttonLabelSignature: string;
    signRequirementLabel: string;
    authInfoLabel: string;
    authButtonLabel: string;
    successAuthLabel: string;
    successUserLabel:  string;
    authError: string;
    fields: {
        [key: string]: IApplicationInfoField;
    };
    sendApplicationButton: {
        label: string;
        iconUrl: IUrlInfo;
    };
    buttons: {
        [key: string]: {
            label: string;
            iconUrl: IUrlInfo;
        };
    };
    signInfoButton: IButtonInfo;
    signInfoTitle: string;
    signInfoContent: IUrlInfo
}

export interface IApplicationInfoField {
    label: string;
    type: string;
    valueField?: [string];
    keyField?: string;
    tooltip?: string;
    required?: boolean;
    defaultValue?: string;
    width?: string;
    disabled?: boolean;
    searchUrl?: string;
    noOptionsText?: string;
    loadingText?: string;
}

export interface IInfoStep {
    stepLabel: string;
    label: string;
    infoHtmlUrl: IUrlInfo;
}
export interface IAuthenticationStep {
    stepLabel: string;
    dateLabel: string;
    nameLabel: string;
    eikLabel: string;
    organizationLabel: string;
    additionalInfo: string;
    checkBoxLabel: string;
    required: {
        [key: string]: boolean;
    };
}

export interface IAreaOfInterest {
    label: string;
    apiUrl: string;
    description: string;
    stepLabel: string;
    valueFormatString: string;
    checkBoxLabel: string;
    maxRange: number;
    maxRangeMessage: string;
    adminServiceSearch?: boolean;
    required: {
        [key: string]: boolean;
    };
    searchButton?: {
        label: string;
        iconUrl: IUrlInfo;
    };
    buttons: {
        [key: string]: {
            label: string;
            iconUrl: IUrlInfo;
        };
    };
    zoomToGeometry?: {
        label: string;
        iconUrl: IUrlInfo;
    };
    infrastructureTypesLabel?: string;
    infrastructureTypes?: {
        [key: string]: {
            label: string;
            defaultChecked?: boolean;
        };
    };
    fields?: IAreaOfInterestFields;
}
export interface IAreaOfInterestFields {
    [key: string]: IAreaOfInterestField;
}
export interface IAreaOfInterestField {
    label: string;
    type: string;
    domainUrl?: string;
    searchUrl?: string;
    options?: string[];
}
export interface IPreviewStep {
    stepLabel: string;
    additionalInfoLabel: string;
    additionalInfoFormatString: string;
    buttonLabelSignature: string;
    signRequirementLabel: string;
    checkboxLabel: string;
    buttonLabel: string;
    resetButtonLabel: string;
    authLabel: string;
    authInfoLabel: string;
    authButtonLabel: string;
    successAuthLabel: string;
    successUserLabel:  string;
    authError: string;
    signInfoButton: IButtonInfo;
    signInfoTitle: string;
    signInfoContent: IUrlInfo;
}

export interface IResultStep {
    stepLabel: string;
    resultIdLabel: string;
    downloadLabel: string;
    resultLabel: string;
    timeoutMessage: string;
}

export interface IUserStep {
    stepLabel: string;
    infoLabel: string;
    userTitle: string;
    userLabel: string;
    organizationLabel: string;
    loginButton: string;
    authLabel: string;
    authInfoLabel: string;
    
    authButtonLabel: string;
    successAuthLabel: string;
    successUserLabel:  string;
    authError: string;
    required: {
        [key: string]: boolean;
    };
}
