import { Geometry } from '@arcgis/core/geometry';
import axios from 'axios';
import { string } from 'prop-types';
import { IServiceResult } from './ServicePanel';
import { IOption } from './Fields/TagSearch';

export interface IServiceParamsInterface {
    arcgis_token: string;
    token_referer: string;
    vectorRequested: boolean;
    inputGeometry: string;
    serviceParameters: {
        applicationDate: string;
        authorizedpersonname: string;
        organizationname: string;
        identificationcode: string;
        email: string;
        contactdata: string;
        spatialRange: string;
        vectorDataSelected: string;
        spatialRangeArea: string;
        amountDue: string;
        infrastructureTypes: string;
        networkOperatorDeclared: string;
        recipient?: string;
        subject?: string;
        message?: string;
        settlement?: string;
        usageterm?: {
            from: string;
            to: string;
        };
        municipalitiesDesc?: string;
    };
}
export interface IServicesParamsInterface {
    serviceParameters: IService2Params | IService51Params | IService53Params;
    eAuth?: boolean;
    eAuthSuccess?: boolean;
    eAuthUserData?: any;
    signedXMLId: string;
    networkOperatorDeclared?: boolean;
    vectorDataSelected?: boolean;
    spatialRangeArea?: number;
    amountDue?: number;
    spatialRange?: Geometry;
}

export interface IService2Params {
    vectorDataSelected: boolean;
    networkOperatorDeclared: boolean;
    spatialRangeArea: number;
    amountDue: number;
    applicationDate: string;
    identificationcode: string;
    organizationname: string;
    authorizedpersonname: any;
    email: string;
    contactdata: string;
    spatialRange: Geometry;
    infrastructureTypes?: {
        [key: string]: boolean;
    };
}

export interface IService51Params {
    applicationDate: string;
    identificationcode: string;
    organizationname: string;
    authorizedpersonname: any;
    email: string;
    contactdata: string;
    recipient: string;
    subject: string;
    message: string;
    notes: string;
}

export interface IService52Params {
    applicationDate: string;
    identificationcode: string;
    organizationname: string;
    authorizedpersonname: any;
    email: string;
    contactdata: string;
    recipient: string;
    subject: string;
    settlement: string;
    usagetermfrom: string;
    usagetermto: string;
    message: string;
    attachedfiles: string[];
}

export interface IService53Params {
    applicationDate: string;
    identificationcode: string;
    organizationname: string;
    authorizedpersonname: any;
    email: string;
    contactdata: string;
    recipient: string;
    subject: string;
    message: string[];
    municipalities: string;
    informationFileId: string;
    protocolFileId: string;
    protocol53FileId: string;
    importParams: {
        revisionDate: number;
        credibility: number;
        uploadedFileId: string;
        deleteBeforeInsert: boolean;
    };
}

interface ISCS {
    sign: (data: string) => Promise<Object>;
    Base64Encode: (data: any) => string;
    signXML: (data: any) => Promise<Object>;
    Base64Decode: (data: any) => string;
}
declare let SCS: ISCS;

export const toBase64 = (data: any): string => {
    return SCS.Base64Encode(data);
};

export const toString = (data: any): string => {
    return SCS.Base64Decode(data);
};

export const signXML = (data: string): Promise<Object> => {
    return new Promise((resolve, reject) => {
        if (SCS && SCS.signXML) {
            SCS.signXML(data)
                .then((result: any) => {
                    resolve(result.signature);
                })
                .catch((error: any) => {
                    reject(error);
                });
        } else {
            reject(new Error('SCS or SCS.signXML is not defined'));
        }
    });
};

export const generateXml = (serviceDataParams: any, serviceNr: any): string => {
    let xml = '';

    let serviceParameters = '';

    let xmlContent = '';

    let applicationDate =`<ApplicationDate>${serviceDataParams.applicationDate || ''}</ApplicationDate>`;
    let authorizedPersonName = `<AuthorizedPersonName>${serviceDataParams.authorizedpersonname || '' }</AuthorizedPersonName>`;

    let organizationName = `<OrganizationName>${serviceDataParams.organizationname || ''}</OrganizationName>`;

    let identificationCode = `<IdentificationCode>${serviceDataParams.identificationcode || ''}</IdentificationCode>`;

    let email = `<Email>${serviceDataParams.email || ""}</Email>`;

    let contactData = `<ContactData>${serviceDataParams.contactdata || ''}</ContactData>`;

    if (serviceNr == 1 || serviceNr == 2 ||serviceNr == "service1" || serviceNr == "service2") {

        let spatialRange = `<SpatialRange>${serviceDataParams.spatialRange ? JSON.stringify(serviceDataParams.spatialRange) : ''}</SpatialRange>`;

        let vectorDataSelected =  `<VectorDataSelected>${serviceDataParams.vectorDataSelected || 'false' }</VectorDataSelected>`;

        let spatialRangeArea = `<SpatialRangeArea>${serviceDataParams.spatialRangeArea || ''}</SpatialRangeArea>`;

        let amountDue = '<AmountDue/>';

        let networkOperatorDeclared = `<NetworkOperatorDeclared>${serviceDataParams.networkOperatorDeclared || ''}</NetworkOperatorDeclared>`;

        serviceParameters =
            '<ServiceParameters>' +
            applicationDate +
            authorizedPersonName +
            organizationName +
            identificationCode +
            email +
            contactData +
            spatialRange +
            vectorDataSelected +
            spatialRangeArea +
            amountDue +
            networkOperatorDeclared +
            '</ServiceParameters>';

        xmlContent = serviceParameters;
        xml += '<ServiceData>' + xmlContent + '</ServiceData>';

    } else if ([51, 52, 53, "service51", "service52", "service53"].indexOf(serviceNr) !== -1) {
        // let recipientIds = '<RecipientIds>' + serviceDataParams.recipient_ids + '</RecipientIds>';

        let subject = `<Subject>${serviceDataParams.subject || ''}</Subject>`;

    

        let message = `<Message>${serviceDataParams.message || ''}</Message>`;

        serviceParameters =
            '<ServiceParameters>' +
            applicationDate +
            authorizedPersonName +
            organizationName +
            identificationCode +
            email +
            contactData +
            message +
            '</ServiceParameters>';

        if (serviceNr == 52 || serviceNr == "service52") {
            let recipientName = `<RecipientName>${serviceDataParams.recipient.label || ''}</RecipientName>`;
            let recipientId = `<RecipientIdCode>${serviceDataParams.recipient.idCode || ''}</RecipientIdCode>`;
            let settlement = `<Settlement>${serviceDataParams.settlement || ''}</Settlement>`;

            let usagetermFrom = `<UsagetermFrom>${serviceDataParams.usagetermfrom || ''}</UsagetermFrom>`;
            let usagetermTo = `<UsagetermTo>${serviceDataParams.usagetermto || ''}</UsagetermTo>`
            serviceParameters =
                '<ServiceParameters>' +
                applicationDate +
                authorizedPersonName +
                organizationName +
                identificationCode +
                email +
                contactData +
                recipientName +
                recipientId +
                subject +
                message +
                settlement +
                usagetermFrom + 
                usagetermTo + 
                '</ServiceParameters>';
            var attachedFiles = serviceDataParams.attachedFiles && serviceDataParams.attachedFiles.length ? '<AttachedFiles>' + serviceDataParams.attachedFiles.map((file: string) => `<FileName>${file || ''}</FileName>`).join('') + '</AttachedFiles>' : '';
            xmlContent = serviceParameters + attachedFiles;
        } else if (serviceNr == 53 || serviceNr == "service53") {
            let recipient = `<Recipient>${serviceDataParams.recipient || ''}</Recipient>`;
            var municipalities = serviceDataParams.municipalities && serviceDataParams.municipalities.length ? '<Municipalities>' + serviceDataParams.municipalities.map((m: IOption) => `<Municipality><Name>${m.label || ''}</Name><IdCode>${m.idCode || ''}</IdCode></Municipality>`).join('') + '</Municipalities>' : '';
            serviceParameters =
                '<ServiceParameters>' +
                applicationDate +
                recipient +
                authorizedPersonName +
                organizationName +
                identificationCode +
                email +
                contactData +
                subject +
                message +
                municipalities +
                '</ServiceParameters>';
            var attachedFiles = '';
            if (serviceDataParams.informationFileId || serviceDataParams.protocolFileId || serviceDataParams.protocol53FileId) {
                var informationFile = serviceDataParams.informationFileId ? `<InformationFile>${serviceDataParams.informationFileId.name || ''}</InformationFile>` : '';
                var protocolFile = serviceDataParams.protocolFileId ? `<ProtocolFile>${serviceDataParams.protocolFileId.name || ''}</ProtocolFile>` : '';
                var protocol53File = serviceDataParams.protocol53FileId ? `<Protocol53File>${serviceDataParams.protocol53FileId.name || ''}</Protocol53File>` : '';
                attachedFiles =  '<AttachedFiles>' + informationFile + protocolFile + protocol53File + '</AttachedFiles>';
            }
            xmlContent = serviceParameters + attachedFiles;
        }
        xml += '<ServiceData>' + xmlContent + '</ServiceData>';
    }
    return xml;
};

export function b64toBlob(b64Data:any, contentType:any, sliceSize:any) {
    contentType = contentType || '';
    sliceSize = sliceSize || 512;

    var byteCharacters = atob(b64Data);
    var byteArrays = [];

    for (var offset = 0; offset < byteCharacters.length; offset += sliceSize) {
        var slice = byteCharacters.slice(offset, offset + sliceSize);

        var byteNumbers = new Array(slice.length);
        for (var i = 0; i < slice.length; i++) {
            byteNumbers[i] = slice.charCodeAt(i);
        }

        var byteArray = new Uint8Array(byteNumbers);

        byteArrays.push(byteArray);
    }

    return new File(byteArrays, 'signedXML.xml', { type: contentType });
}

export const attachXml = (url: string, file: FormData, attachmentType: string): Promise<string> => {
    return new Promise((resolve, reject) => {
        axios
            .post(`${url}?attachmentType=${attachmentType}`, file, {
                headers: { 'Access-Control-Allow-Origin': '*', 'Content-Type': 'multipart/form-data' },
            })
            .then((response) => {
                if (response.data) {
                    resolve(response.data);
                } else {
                    reject('Invalid response format');
                }
            })
            .catch((error) => {
                reject('Error attaching files:' + error);
            });
    });
};

export const attachMultipleDocuments = (url: string, files: File[], attachmentType: string): Promise<string[]> => {
    return new Promise((resolve, reject) => {
        let attachmentPromises: Array<Promise<string>> = [];
        files.forEach((file) => {
            const formData = new FormData();
            formData.append('File', file);
            attachmentPromises.push(attachXml(url, formData, attachmentType));
        });
        Promise.all(attachmentPromises)
            .then((results) => {
                resolve(results);
            })
            .catch((error) => {
                reject('Error attaching multiple files:' + error);
            });
    });
}

export const submitService = (
    submitServiceUrl: string,
    statusUrl: string,
    params: IServicesParamsInterface,
): Promise<any> => {
    return new Promise((resolve, reject) => {

        axios
            .post(submitServiceUrl, params, {
                headers: { 'Access-Control-Allow-Origin': '*', 'Content-Type': 'application/json' },
                withCredentials: true,
            })
            .then(async (response) => {
                if (response.data && response.data.executionStatus == 'Completed') {
                    resolve(response.data);
                } else {
                    const result = await checkStatus(statusUrl, response.data['serviceId'], response);
                    if(result.timedOut) {
                        resolve(result);
                    } else if (result.executionStatus == 'Completed') {
                        getDocumentsInfos(statusUrl, response.data['serviceId'])
                            .then((documents) => {
                                const serviceResult = {
                                    incomingNumber: result.incomingNumber,
                                    documents: documents as IServiceResult[],
                                };
                                resolve(serviceResult);
                            })
                            .catch((error) => {
                                reject('Error getting result:' + error);
                            });
                    } else {
                        reject('Service execution failed or unknown status');
                    }
                }
            })
            .catch((error) => {
                reject('Error submitting service:' + error);
            });
    });
};

const checkServerStatus = (url: string, serviceId: string) => {
    return new Promise((resolve, reject) => {
        axios
            .get(`${url}/${serviceId}`, {
                headers: { 'Access-Control-Allow-Origin': '*', 'Content-Type': 'application/json' },
            })
            .then((response) => {
                resolve(response);
            })
            .catch((error) => {
                reject('Error in checkServerStatus' + error);
            });
    });
};

const checkStatus = (statusUrl: string, serviceId: string, response: any) => {
    const started = Date.now();

    const tick = () => {
        return checkServerStatus(statusUrl, serviceId).then((resp: any) => {
            const data = resp.data;
            if (data.executionStatus === 'Completed') return data;
            if (data.executionStatus === 'Failed') return Promise.reject(new Error('Service execution failed'));
            if (Date.now() - started >= 120000) return {...data, timedOut: true};
            return new Promise(res => setTimeout(res, 5000)).then(tick); 
        });
    };

    return tick();
};

const getDocumentsInfos = (statusUrl: string, serviceId: string) => {
    return new Promise((resolve, reject) => {
        var url = `${statusUrl}/${serviceId}/documents`;
        axios
            .get(url, { headers: { 'Access-Control-Allow-Origin': '*', 'Content-Type': 'application/json' } })
            .then((response) => {
                if (response.data) {
                    resolve(response.data);
                } else {
                    reject('Invalid response format');
                }
            })
            .catch((error) => {
                reject('Error getting result:' + error);
            });
    });
};
export const createServiceState = (value: any)=> {
    localStorage.setItem("EITServiceState", JSON.stringify(value));
}

export const deleteServiceState = () => {
    localStorage.removeItem("EITServiceState");
}

export const getServiceState = () => {
    const item = localStorage.getItem("EITServiceState");
    return item ? JSON.parse(item) : null;
}