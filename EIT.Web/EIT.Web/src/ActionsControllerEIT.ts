import EventsManager from '../../../../Lib/JavaScript/ReactLib/V0.8/src/ActionsController/EventsManager';
import {
    IDetailDataFeatures,
    IDetailDataAttributes,
} from '../../../../Lib/JavaScript/ReactLib/V0.8/src/Base/interfaces/models/ICustomPopupSettings';
import ActionsController, {
    IDetailData,
} from '../../../../Lib/JavaScript/ReactLib/V0.8/src/ActionsController/ActionsController';
import { appConfig } from '../../../../Lib/JavaScript/ReactLib/V0.8/src/Base/configs/appConfig';
import {
    DestinationActivityEnumNEW,
    IAppConfig,
    ISymbolSet,
    SourceActivityEnumNEW,
} from '../../../../Lib/JavaScript/ReactLib/V0.8/src/Base/interfaces/reducers/IAppConfig';
import axios from 'axios';
import Graphic from '@arcgis/core/Graphic';
import { IServicesParamsInterface } from './Base/Components/Service/ServicesHelper';
import Polygon from '@arcgis/core/geometry/Polygon';
import Geometry from '@arcgis/core/geometry/Geometry';
import * as geometryEngine from '@arcgis/core/geometry/geometryEngine';
import { format } from 'date-fns';
import { getOrganizationData } from './Base/Helpers/OrganizationsHelper';
import { IOrganizationData } from './Base/Components/Panels/OrganizationEditor/IOrganizationEditor';
import { IImportData, IUploadData } from './Base/Components/Service/ImportCSV';
import { IUserInfo, AuthContextType } from '../../../../Lib/JavaScript/ReactLib/V0.8/src/Context/AuthContext';
import { addFeatures, zoomToGraphic } from '../../../../Lib/JavaScript/ReactLib/V0.8/src/ActionsController/Actions';
import { resolve } from 'path/win32';
import { reject } from 'lodash';
import { identify }from "@arcgis/core/rest/identify";
import IdentifyParameters from "@arcgis/core/rest/support/IdentifyParameters";

export enum EITDestinations {
    SET_SELECTED_SERVICE = 'setSelectedService',
    GET_MAP_EXTENT = 'getMapExtent',
    SET_TABLE_DATA_EIT = 'setTableDataEIT',
    OPEN_CONTENT_INFO_PANEL = 'openContentInfoPanel',
    ZOOM_TO_FIELD = 'zoomToField',
    MARK_FIELD = 'markField',
    SET_SERVICE_GEOMETRY = 'setServiceGeometry',
    CREATE_ORGANIZATION = 'createOrganization',
    EDIT_ORGANIZATION = 'editOrganization',
    EDIT_MY_ORGANIZATION = 'editMyOrganization',
    REDIRECT_LOGIN = 'redirectLogin',
    BFF_LOGOUT = 'bffLogout',
    REDIRECT_REGISTRATION = 'redirectRegistration',
    REDIRECT_E_REGISTRATION = 'redirectERegistration',
    GET_API_TABLE_DATA = 'getApiTableData',
    SET_ORGANIZATION_EDITOR_MODE = 'setOrganizationEditorMode',
    REPLACE_WITH_DELAY = 'replaceWithDelay',
    SET_EDIT_ACT = 'setEditAct',
    SET_PREVIEW_SERVICE = 'previewService',
    SET_EDIT_COMMNET_REMOVAL = 'setEditCommnetRemoval',
    SET_EDIT_NEWS = 'setEditNews',
    SET_EDIT_INFRASTRUCTURE = 'setEditInfrastructure',
    SET_API_REGISTER_QUERY = "setApiRegisterQuery",
    GET_API_ATTACHMENT_INFO = "getApiAttachmentInfo",
    SET_API_REGISTER_QUERY_WITH_GEOMETRY = "setApiRegisterQueryWithGeometry",
    SET_API_REGISTER_QUERY_WITH_EXTENT = "setApiRegisterQueryWithExtent",
    GET_RELATED_INFRASTRUCTURE = "getRelatedInfrastructure",
    GET_RELATED_INFRASTRUCTURE_API = "getRelatedInfrastructureAPI",
    REFRESH_ATTRIBUTE_TABLE = "refreshAttributeTable",
    SET_CONTENT_PANEL_BY_TYPE = "setContentPanelByType",
    SET_SERVICE_REGISTER_QUERY = "setServiceRegisterQuery",
    SET_RELATED_ELEMENTS_ESM = "setRelatedElementsESM"
}

export enum EITSources {
    SET_SELECTED_SERVICE = 'setSelectedServiceEnd',
    SET_EDIT_ACT = 'setEditActEnd',
    SET_EDIT_COMMNET_REMOVAL = 'setEditCommnetRemovalEnd',
    SET_EDIT_NEWS = 'setEditNewsEnd',
    SET_CONTENT_PANEL = 'setContentPanel',
    SET_EDIT_INFRASTRUCTURE = 'setEditInfrastructureEnd',
    SET_SERVICE_REGISTER_QUERY = "setServiceRegisterQueryEnd",
    SET_PREVIEW_SERVICE = 'previewServiceEnd',
    
    EDIT_MY_ORGANIZATION = 'editMyOrganizationEnd',
    SET_RELATED_ELEMENTS_ESM_END = "setRelatedElementsESMEnd",
    GET_MAP_EXTENT = 'getMapExtentEnd',
    SET_SERVICE_GEOMETRY = 'setServiceGeometryEnd',
    GET_API_TABLE_DATA_COMPLETED = 'getApiTableDataCompleted',
    GET_RELATED_INFRASTRUCTURE_COMPLETED = 'getRelatedInfrastructureCompleted',
    GET_RELATED_INFRASTRUCTURE_COMPLETED_API = 'getRelatedInfrastructureCompletedAPI'
}

export interface IServiceData {
    serviceKey: string;
    step?: number;
    serviceObject: IServicesParamsInterface;
    importData?: IImportData;
    uploadData?: IUploadData;
    files?: File[];
    result?: any;
}

export type IAppConfigExtended = Omit<IAppConfig, "data"> & {
    data: IAppConfig["data"] & { apiTableLinks: IApiTableLinks }
}

export interface IApiTableLinks {
    [key: string]: ITableLink | IApiTableLink;
}

interface ITableLink {
    url: string
}

export interface IApiTableLink {
    pageUrl: string,
    countUrl: string,
    exportExcelUrl: string,
    exportCSVUrl: string,
    attachmentInfoUrl?: string,
    attachmentQueryParams?: string[];
    skipServiceIds?: number[]
}
interface IRelatedInfrastructure {
    emsUrl: string;
    infrastructureUrl: string;
    
    servicesMappingESM: {
        mapGroupId: string;
        operationalLayerId: string;
        layerIdMapping:{
            [key: string]: string;
        }
    };
    servicesMappingInfrastructure: {
        mapGroupId: string;
        operationalLayerId: string;
        layerIdMapping:{
            [key: string]: string;
        }
    };
     servicesMappingESM_API: {
        layerIdMapping:{
            [key: string]: string;
        }
    };
    servicesMappingInfrastructure_API: {
        layerIdMapping:{
            [key: string]: string;
        }
    };
}
interface IRelatedInfrastructureResponse {
    features: Array<IDetailDataAttributes | Graphic>;
    name: string;
}
interface IOrg {
    id: string;
    idCode: string;
    name: string;
    nationality: string;
    type: { 
        id: string, 
        name: string
    }
}
class ActionsControllerEIT {

    static instance: ActionsControllerEIT | undefined = undefined;
    public static appConfig: IAppConfig;
    static token: string = '';
    static context: AuthContextType;
    static selectedService: {
        [key: string]: IServiceData;
    } = {};

    static organizationData: {
        features: IOrganizationData[];
        editorMode: 'create' | 'edit';
    };

    static getInstance(appConf: IAppConfig, context: AuthContextType): ActionsControllerEIT {
        if (!ActionsControllerEIT.instance) {
            ActionsControllerEIT.instance = new ActionsControllerEIT(appConf);
        }
        ActionsControllerEIT.context = context;
        return ActionsControllerEIT.instance;
    }
    static setContext( context: AuthContextType) {
        if (ActionsControllerEIT.instance) {
            ActionsControllerEIT.context = context;
        }
    }
    static setServiceStep (serviceKey: string, step: number, user?: IUserInfo) {
        ActionsController.trigger({
            "buttonPath": `panels/servicesTab/${serviceKey}`,
            "activity": "buttonClicked"
        });
        ActionsControllerEIT.selectedService[serviceKey] = {
            serviceKey: serviceKey,
            serviceObject: {
                applicationDate: format(new Date(), 'dd.MM.yyyy HH:mm'),
                identificationcode: user?.organization?.idCode,
                organizationname: user?.organization?.name,
                authorizedpersonname: user?.fullName,
                email: user?.email,
                contactdata: user?.contactData,
            },
            step: step as number,
        } as any;
        if ((appConfig.views.panels as any).servicesTab[serviceKey].areaOfInterest) {
            var infrastructureTypes =
                (appConfig.views.panels as any).servicesTab[serviceKey].areaOfInterest
                    ?.infrastructureTypes;
            if (infrastructureTypes) {
                (ActionsControllerEIT.selectedService[
                    serviceKey
                ].serviceObject as any).infrastructureTypes = {};
                Object.keys(infrastructureTypes).forEach((key) => {
                    (ActionsControllerEIT.selectedService[
                        serviceKey
                    ].serviceObject as any).infrastructureTypes[key] =
                        infrastructureTypes[key].defaultChecked || false;
                });
            }
        }
        ActionsController.trigger({
            "buttonPath": `panels/servicesTab/${serviceKey}`,
            "activity": "buttonClicked"
        });
    }
    constructor(appConf: IAppConfig) {
        ActionsControllerEIT.appConfig = appConfig;
        EventsManager.on(EITDestinations.SET_ORGANIZATION_EDITOR_MODE, (data) => {
            let destinationInfo = data[1];
            if (!data[0] && destinationInfo.editorMode) {
                const organizationData = {
                    features: [
                        { origin: 'Bulgarian' },
                    ],
                    editorMode: destinationInfo.editorMode,
                }
                EventsManager.emit('setOrganizationEditor', organizationData)
                return;
            }
            const payload = data[0][0];
            
            if (payload && payload.features && payload.features.length > 0 && destinationInfo.editorMode) {
                setTimeout(
                    () =>
                       { var organizationData = {
                            features: payload.features,
                            editorMode: destinationInfo.editorMode,
                        }
                        EventsManager.emit('setOrganizationEditor', organizationData)
                    },
                    250
                );
            }
                // const query = {
                //     page: 1,
                //     pageSize: 10,
                //     origin: payload.features[0].attributes['nationality'],
                //     name: payload.features[0].attributes['networkoperatorname'] || null,
                //     identification: payload.features[0].attributes['idcode'] || null,
                // };

                // getOrganizationData((appConfig.views.panels as any).createOrganizationTab.listOrganizationsUrl, query)
                //     .then((response: IOrganizationData[]) => {
                //         var organizationData = {
                //             features: response.map(x=>{
                //             return {...x, origin: payload.features[0].attributes['nationality']? 'Foreign': 'Bulgarian'};
                //         }),
                //             editorMode: destinationInfo.editorMode,
                //         }
                //         EventsManager.emit('setOrganizationEditor', organizationData)
                //     })
                //     .catch((error) => {
                //         console.log(error);
                //     })

        });

        //  EventsManager.on(EITDestinations.REPLACE_WITH_DELAY, (data) => {
        //      ActionsController.trigger({ activity: 'createOrganizationSuccess' as any })
        // });

        EventsManager.on(EITDestinations.OPEN_CONTENT_INFO_PANEL, (payload) => {
            const panelID = payload[1].panelID;
            setTimeout(() => EventsManager.emit(EITSources.SET_CONTENT_PANEL, panelID), 250);
        });
        EventsManager.on(EITDestinations.OPEN_CONTENT_INFO_PANEL, (payload) => {
            const panelID = payload[1].panelID;
            setTimeout(() => EventsManager.emit(EITSources.SET_CONTENT_PANEL, panelID), 250);
        });

        EventsManager.on(EITDestinations.CREATE_ORGANIZATION, (payload: any) => {
            const data = payload[0];
            const feature = data[0].features[0];
            axios
                .post((appConfig.views.panels as any).createOrganizationTab.createOrganizationUrl, feature, {
                    headers: { 'Access-Control-Allow-Origin': '*', 'Content-Type': 'application/json' },
                })
                .then((response) => {
                    if (response.data && response.data.issuccessful) {
                        ActionsController.trigger({ activity: 'createOrganizationSuccess' as any })
                    } else {
                        ActionsController.trigger({ activity: 'createOrganizationFailed' as any})
                    }
                })
                .catch((error) => {
                    ActionsController.trigger({ activity: 'createOrganizationFailed' as any })
                });
        });

        EventsManager.on(EITDestinations.EDIT_ORGANIZATION, (payload: any) => {
            const data = payload[0];
            const feature = data[0].features[0];
            if (feature['typeid']) {
                delete feature['typeid'];
            }
            axios
                .post((appConf.views.panels as any).createOrganizationTab.editOrganization, feature, {
                    headers: { 'Access-Control-Allow-Origin': '*', 'Content-Type': 'application/json' },
                })
                .then((response) => {
                    if (response.data && response.data.issuccessful) {
                        ActionsController.trigger({ activity: 'editOrganizationSuccess' as any})
                    } else {
                        ActionsController.trigger({ activity: 'editOrganizationFailed' as any})
                    }
                })
                .catch((error) => {
                    ActionsController.trigger({ activity: 'editOrganizationFailed' as any})
                });
        });

        EventsManager.on(EITDestinations.EDIT_MY_ORGANIZATION, (payload: any) => {
            axios.post((appConfig.views.panels as any).createOrganizationTab.myOrganizationUrl,null , {
                headers: { 'Access-Control-Allow-Origin': '*', accept: 'text/plain' },
            }).then((response) => {
                if(response.data){
                    ActionsController.trigger({ activity: EITSources.EDIT_MY_ORGANIZATION as any}, [response.data] )
                }
            })
        });

        EventsManager.on(EITDestinations.REDIRECT_LOGIN, (payload: any) => {
            ActionsControllerEIT.context?.login();
        });

        EventsManager.on(EITDestinations.BFF_LOGOUT, (payload: any) => {
            ActionsControllerEIT.context?.logout();
        });

        EventsManager.on(EITDestinations.REDIRECT_REGISTRATION, (payload: any) => {
            ActionsControllerEIT.context?.registration();
        });

        EventsManager.on(EITDestinations.REDIRECT_E_REGISTRATION, (payload: any) => {
            ActionsControllerEIT.context?.eRegistration();
        });

        EventsManager.on('openProfile', (payload: any) => {
            var lang = window.getCookie("eit-lang");
            if(!lang) {
                lang= 'bg'
            }
            window.open(`${appConf.data.login.myProfileUrl}&lang=${lang}`, '_blank')
        });

        EventsManager.on(EITDestinations.GET_RELATED_INFRASTRUCTURE, (payload: any) => {
            const activityId = payload[1]['instastructureID'];
            const configuration = ((appConfig.views.panels as any).relatedInfrastructure as IRelatedInfrastructure)
            var url = configuration.infrastructureUrl;
            if (activityId == "ESM") {
                url = configuration.emsUrl;
            }
            const payloadData = payload[0];
            const objectid = payloadData[0].features[0].attributes['id'];
            
            ActionsController.sbMessages.showMessage('searchRelated');
            axios.get(`${url}${objectid}`, { headers: { 'Access-Control-Allow-Origin': '*', 'Content-Type': 'application/json' } }).then((response) => {
                var responseData = response.data as Array<IRelatedInfrastructureResponse>;
                var payloadResult = [] as Array<IDetailDataFeatures>;
                payloadResult.push(payloadData[0]);
                var noData = true
                responseData.forEach((item, index) => {
                    if(item.features && item.features.length>0){
                        noData = false;
                    }
                    payloadResult.push({
                        features: item.features,
                        operationalLayerId: activityId == "ESM" ? configuration.servicesMappingInfrastructure.operationalLayerId : configuration.servicesMappingESM.operationalLayerId,
                        mapGroupId: activityId == "ESM" ? configuration.servicesMappingInfrastructure.mapGroupId : configuration.servicesMappingESM.mapGroupId,
                        layerId: activityId == "ESM" ? configuration.servicesMappingInfrastructure.layerIdMapping[`${item.name}`] : configuration.servicesMappingESM.layerIdMapping[`${item.name}`],
                        marked: true
                    } as IDetailDataFeatures)
                })
                ActionsController.trigger(
                    {
                        activity: EITSources.GET_RELATED_INFRASTRUCTURE_COMPLETED as any,
                        activityID: payload[1].activityID,
                    },
                    payloadResult,
                );
                if(noData){
                    ActionsController.sbMessages.showMessage('noRelatedInfrastructure');
                }
            }).catch((error) => {
                console.error('Error fetching related infrastructure data:', error);
            });
        });
        
        EventsManager.on(EITDestinations.GET_RELATED_INFRASTRUCTURE_API, (payload: any) => {
            const activityId = payload[1]['instastructureID'];
            const source = payload[2]
            var groupId = ''
            const payloadData = {...payload[0]};
           if(source['buttonPath']){
                const sourcePart = (source['buttonPath'] as string).replace('panels/detailsPanel/groups/','');
                groupId = sourcePart.split('/')[0];
                payloadData[0].groupId = groupId;
           }
            const configuration = ((appConfig.views.panels as any).relatedInfrastructure as IRelatedInfrastructure)
            var url = configuration.infrastructureUrl;
            if (activityId == "ESM") {
                url = configuration.emsUrl;
            }
            const objectid = payloadData[0].features[0].attributes['id'];
            ActionsController.sbMessages.showMessage('searchRelated');
            axios.get(`${url}${objectid}`, { headers: { 'Access-Control-Allow-Origin': '*', 'Content-Type': 'application/json' } }).then((response) => {
                var responseData = response.data as Array<IRelatedInfrastructureResponse>;
                var payloadResult = [] as Array<IDetailDataFeatures>;
                payloadResult.push(payloadData[0]);
                var noData = true
                responseData.forEach((item, index) => {
                    if(item.features && item.features.length>0){
                        noData = false;
                    }
                    payloadResult.push({
                        features: item.features,
                        groupId: activityId == "ESM" ? configuration.servicesMappingInfrastructure_API.layerIdMapping[`${item.name}`] : configuration.servicesMappingESM_API.layerIdMapping[`${item.name}`],
                        marked: true
                    } as any)
                })
                ActionsController.trigger(
                    {
                        activity: EITSources.GET_RELATED_INFRASTRUCTURE_COMPLETED_API as any,
                        activityID: payload[1].activityID,
                    },
                    payloadResult,
                );
                if(noData){
                    ActionsController.sbMessages.showMessage('noRelatedInfrastructure');
                }
            }).catch((error) => {
                console.error('Error fetching related infrastructure data:', error);
            });
        });
        EventsManager.on("replacePreviewByGroupId", (payload:any)=> {
            let newDetailData = [];
            const payloadData = payload[0];
            newDetailData = [...payloadData] as any;
            ActionsController.detailFeatures = newDetailData;
            EventsManager.emit(DestinationActivityEnumNEW.REPLACE_PREVIEW_FEATURES, payload);
        });
        EventsManager.on("identifyFeaturesEIT", (payload: any) => {
                var buffer = null as null| Geometry;
                if(payload[0].geometry){
                    buffer = payload[0].geometry;
                } else if(payload[0][0] && payload[0][0].features && payload[0][0].features.length>0){
                    buffer = payload[0][0].features[0].geometry;
                }
                if(!buffer){
                    console.warn("No geometry provided for identify");
                    return;
                }
                const view = ActionsController.getMapView()?.mapView;
                const identGroupId = payload[1].identifyGroupID;
                const identGroup = appConfig.data.identifyGroups[identGroupId];
                const mapImageLayers = ActionsController.appMap.mapView.map.layers.filter(
                    (layer) => layer.type === "map-image"
                );
                var newDetailData = [] as Array<IDetailData>;
               mapImageLayers.map((layer:any) =>{
                    layer.allSublayers.map((sublayer:any) => {
                        if(layer.visible && sublayer.visible){
                            newDetailData.push({
                                features: [],
                                mapGroupId: 'webmap',
                                operationalLayerId: layer.id,
                                layerId: `${sublayer.id}`,
                                marked: false,
                                loading: true
                            } as IDetailData)
                        }
                    })
                })
                 ActionsController.trigger({
                        activity: SourceActivityEnumNEW.IDENTIFY_FEATURES_COMPLETED,
                        activityID: payload[1].activityID,
                    },
                    newDetailData);
                const requests = mapImageLayers.map((layer:any) =>{
                    if(layer.visible) {
                        var visibleSublayers = new Array<number>();
                        layer.allSublayers.map((sublayer:any) => {
                            if(sublayer.visible){
                                visibleSublayers.push(sublayer.id as number);
                            }
                        });
                        var groups = new Array<number>();
                        identGroup.groups.map((g: any) => {
                            if(g.operationalLayerId === layer.id){
                                groups.push(Number(g.layerId));
                            }
                        })
                        const params = new IdentifyParameters({
                            geometry: buffer,
                            mapExtent: view.extent,
                            tolerance: 0,
                            width: view.width,
                            height: view.height,
                            returnGeometry: true,
                            layerIds: visibleSublayers,
                            layerOption: "all",
                        });
                        if(groups && groups.length>0){
                            params.layerIds = groups;
                        }
                        return new Promise((resolve, reject) => {
                            identify(layer.url, params).then(result=> {
                                var resultData = new Array<IDetailData>();
                                const grouped = result.results.reduce((acc: any, item: any) => {
                                    const key = item.layerId;
                                    if (!acc[key]) {
                                        acc[key] = [];
                                    }
                                    acc[key].push({attributes: item.feature.attributes, geometry: item.feature.geometry});
                                    return acc;
                                }, {});
                                newDetailData.forEach(x=> {
                                    if(x.operationalLayerId === layer.id) {
                                        x.loading = false;
                                    }
                                });
                                Object.keys(grouped).forEach((key) => {
                                    const curr = newDetailData.find(
                                        (x) =>
                                            x.layerId == key &&
                                            x.mapGroupId == 'webmap' &&
                                            x.operationalLayerId == layer.id,
                                    );
                                    if (curr) {
                                        curr.features = grouped[key];
                                        curr.loading = false;
                                        ActionsController.trigger(
                                            {
                                                activity: SourceActivityEnumNEW.IDENTIFY_FEATURES_COMPLETED,
                                                activityID: payload[1].activityID,
                                            },
                                            newDetailData,
                                        );
                                    }
                                    resultData.push({
                                        features: grouped[key],
                                        mapGroupId: 'webmap',
                                        operationalLayerId: layer.id,
                                        layerId: key,
                                        marked: false,
                                    } as IDetailData)
                                });
                                resolve(resultData);
                            }).catch((error) => {
                                console.error("Identify error: ", error);
                                newDetailData.forEach(x=> {
                                    if(x.operationalLayerId === layer.id) {
                                        x.loading = false;
                                    }
                                });
                                ActionsController.trigger(
                                    {
                                        activity: SourceActivityEnumNEW.IDENTIFY_FEATURES_COMPLETED,
                                        activityID: payload[1].activityID,
                                    },
                                    newDetailData,
                                );
                            });
                        });
                    }
                   
                });

                Promise.all(requests.filter((request)=> !!request )).then((results:Array<Array<IDetailData>>) => {
                     ActionsController.trigger(
                            {
                                activity: SourceActivityEnumNEW.IDENTIFY_FEATURES_COMPLETED,
                                activityID: payload[1].activityID,
                            },
                            results.flat(),
                        );
                }).catch((error:any) => {                    
                    console.error("Identify error: ", error);
                });
        });
        EventsManager.on("zoomToProject", (payload: any) => {
      
            const payloadData = payload[0];
            const feature = payloadData[0].features[0]
            var listOfFeatures = [] as Array<any>;
            if(feature.attributes["fixednetworks"]){
                feature.attributes["fixednetworks"].forEach((item: any)=>{
                    if(item.geometry){
                        listOfFeatures.push({
                            geometry: {...item.geometry, type: 'polygon'},
                            attributes: {}
                        })
                    }
                });
            } 
            if(feature.attributes["mobilenetworks"]){
                feature.attributes["mobilenetworks"].forEach((item: any)=>{
                    if(item.geometry){
                        listOfFeatures.push({
                            geometry: {...item.geometry, type: 'polygon'},
                            attributes: {}
                        })
                    }
                });
            }
            const data = new Array();
            data.push({
                features: listOfFeatures
            });
            ActionsController.trigger(
                {
                    activity: 'buttonClicked',
                    buttonPath: `panels/createProjectTab/zoom`,
                },
                data,
            );
        });
        EventsManager.on(EITDestinations.ZOOM_TO_FIELD, (payload: any) => {
            const payloadData = payload[0];
            const feature = payloadData[0].features[0]
            const fieldName = payload[1]['fieldName'];
            const geometry = feature['attributes'][fieldName]
             if(!geometry)
                ActionsController.sbMessages.showMessage('noGeometry');
            else 
                zoomToGraphic({geometry: geometry} as any, ActionsController.appMap);
        });
        EventsManager.on(EITDestinations.MARK_FIELD, (payload: any) => {
            const payloadData = payload[0];
            const feature = payloadData[0].features[0]
            const fieldName = payload[1]['fieldName'];
            const symbolID = payload[1]['symbolSetID'];
            const geometry = feature['attributes'][fieldName]
            const featureSymbol = appConfig.data.symbolGallery[symbolID]
            if(geometry)
                addFeatures([{geometry: geometry }] as any, ActionsController.appMap, featureSymbol as ISymbolSet, undefined);
        });
        EventsManager.on("markProject", (payload: any) => {
            const payloadData = payload[0];
            const feature = payloadData[0].features[0]
            var listOfFeatures = [] as Array<any>;
            if(feature.attributes["fixednetworks"]){
                feature.attributes["fixednetworks"].forEach((item: any)=>{
                    if(item.geometry){
                        listOfFeatures.push({
                            geometry:  {...item.geometry, type: 'polygon'},
                            attributes: {}
                        })
                    }
                });
            } 
            if(feature.attributes["mobilenetworks"]){
                feature.attributes["mobilenetworks"].forEach((item: any)=>{
                    if(item.geometry){
                        listOfFeatures.push({
                            geometry: {...item.geometry, type: 'polygon'},
                            attributes: {}
                        })
                    }
                });
            }
            const data = new Array();
            data.push({
                features: listOfFeatures
            });
            ActionsController.trigger(
                {
                    activity: 'buttonClicked',
                    buttonPath: `panels/createProjectTab/mark`,
                },
                data,
            );
        });
        EventsManager.on(EITDestinations.GET_API_TABLE_DATA, (payload: any) => {
            const linkId = payload[1].linkId;
            const url = ((appConf as IAppConfigExtended).data.apiTableLinks[linkId] as ITableLink).url;
            if (url) {
                axios
                    .get(`${url}?Page=0&PageSize=10`, {
                        headers: { 'Access-Control-Allow-Origin': '*', 'Content-Type': 'application/json' },
                    })
                    .then((response) => {
                        let features = new Array();
                        if (response.data.result) {
                            response.data.result.forEach((item: any) => {
                                const feature = {
                                    geometry: null,
                                    attributes: item,
                                };
                                features.push(feature);
                            });
                        } else {
                            response.data.forEach((item: any) => {
                                const feature = {
                                    geometry: null,
                                    attributes: item,
                                };
                                features.push(feature);
                            });
                        }

                        ActionsController.trigger(
                            {
                                activity: EITSources.GET_API_TABLE_DATA_COMPLETED as any,
                                activityID: payload[1].activityID,
                            },
                            [{ features: features }],
                        );
                    })
                    .catch((error) => {
                        console.error('Error fetching API table data:', error);
                    });
            }
        });

        EventsManager.on(EITDestinations.SET_SERVICE_REGISTER_QUERY, (payload: any) => {
            const linkId = payload[1].linkId;
            const activityId = payload[1].activityID;
            const pageUrl = ((appConf as IAppConfigExtended).data.apiTableLinks[linkId] as IApiTableLink).pageUrl;
            const countUrl = ((appConf as IAppConfigExtended).data.apiTableLinks[linkId] as IApiTableLink).countUrl;
            if (pageUrl && countUrl) {
                ActionsController.trigger({
                    activity: SourceActivityEnumNEW.BUTTON_CLICK,
                    buttonPath: `panels/payloadTablePanel/${payload[1].payloadTableId}`
                }, [{
                    pageUrl: pageUrl,
                    countUrl: countUrl,
                    query: { query: payload[0], paging: {} },
                    activityId: activityId,
                    exportExcelUrl: ((appConf as IAppConfigExtended).data.apiTableLinks[linkId] as IApiTableLink).exportExcelUrl,
                    exportCSVUrl: ((appConf as IAppConfigExtended).data.apiTableLinks[linkId] as IApiTableLink).exportCSVUrl
                }]);
            }
        });

        EventsManager.on(EITDestinations.SET_API_REGISTER_QUERY, (payload: any) => {
            const linkId = payload[1].linkId;
            const activityId = payload[1].activityID;
            const pageUrl = ((appConf as IAppConfigExtended).data.apiTableLinks[linkId] as IApiTableLink).pageUrl;
            const countUrl = ((appConf as IAppConfigExtended).data.apiTableLinks[linkId] as IApiTableLink).countUrl;
            if (pageUrl && countUrl) {
                ActionsController.trigger({
                    activity: SourceActivityEnumNEW.BUTTON_CLICK,
                    buttonPath: `panels/payloadTablePanel/${payload[1].payloadTableId}`
                }, [{
                    pageUrl: pageUrl,
                    countUrl: countUrl,
                    query: { query: {}, paging: {} },
                    activityId: activityId,
                    exportExcelUrl: ((appConf as IAppConfigExtended).data.apiTableLinks[linkId] as IApiTableLink).exportExcelUrl,
                    exportCSVUrl: ((appConf as IAppConfigExtended).data.apiTableLinks[linkId] as IApiTableLink).exportCSVUrl
                }]);
            }
        });
        EventsManager.on(EITDestinations.SET_API_REGISTER_QUERY_WITH_GEOMETRY, (payload: any) => {
            const linkId = payload[1].linkId;
            const activityId = payload[1].activityID;
            const feature = payload && payload[0] && payload[0][0] && payload[0][0].features && payload[0][0].features[0];
            const pageUrl = ((appConf as IAppConfigExtended).data.apiTableLinks[linkId] as IApiTableLink).pageUrl;
            const countUrl = ((appConf as IAppConfigExtended).data.apiTableLinks[linkId] as IApiTableLink).countUrl;
            if (pageUrl && countUrl) {
                ActionsController.trigger({
                    activity: SourceActivityEnumNEW.BUTTON_CLICK,
                    buttonPath: `panels/payloadTablePanel/${payload[1].payloadTableId}`
                }, [{
                    pageUrl: pageUrl,
                    countUrl: countUrl,
                    query: { query: {geometry : feature.geometry }, paging: {} },
                    activityId: activityId,
                    exportExcelUrl: ((appConf as IAppConfigExtended).data.apiTableLinks[linkId] as IApiTableLink).exportExcelUrl,
                    exportCSVUrl: ((appConf as IAppConfigExtended).data.apiTableLinks[linkId] as IApiTableLink).exportCSVUrl
                }]);
            }
        });
        EventsManager.on(EITDestinations.SET_API_REGISTER_QUERY_WITH_EXTENT, (payload: any) => {
            const linkId = payload[1].linkId;
            const activityId = payload[1].activityID;
            const pageUrl = ((appConf as IAppConfigExtended).data.apiTableLinks[linkId] as IApiTableLink).pageUrl;
            const countUrl = ((appConf as IAppConfigExtended).data.apiTableLinks[linkId] as IApiTableLink).countUrl;
            if (pageUrl && countUrl) {
                ActionsController.trigger({
                    activity: SourceActivityEnumNEW.BUTTON_CLICK,
                    buttonPath: `panels/payloadTablePanel/${payload[1].payloadTableId}`
                }, [{
                    pageUrl: pageUrl,
                    countUrl: countUrl,
                    query: { query: { geometry: ActionsController.getMapView()?.mapView?.extent }, paging: {} },
                    activityId: activityId,
                    exportExcelUrl: ((appConf as IAppConfigExtended).data.apiTableLinks[linkId] as IApiTableLink).exportExcelUrl,
                    exportCSVUrl: ((appConf as IAppConfigExtended).data.apiTableLinks[linkId] as IApiTableLink).exportCSVUrl
                }]);
            }
        });

        EventsManager.on(EITDestinations.GET_API_ATTACHMENT_INFO, (payload: any) => {
            const linkId = payload[1].linkId;
            const activityId = payload[1].activityID;
            const payloadTableId = payload[1].payloadTableId;
            const editId = payload[1].editId;
            const attachmentInfoUrl = ((appConf as IAppConfigExtended).data.apiTableLinks[linkId] as IApiTableLink).attachmentInfoUrl;
            const attachmentQueryParams = ((appConf as IAppConfigExtended).data.apiTableLinks[linkId] as IApiTableLink).attachmentQueryParams;
            const skipServiceIds = ((appConf as IAppConfigExtended).data.apiTableLinks[linkId] as IApiTableLink).skipServiceIds;
            const feature = payload && payload[0] && payload[0][0] && payload[0][0].features && payload[0][0].features[0];
            if (feature?.attributes) {
                if (skipServiceIds && skipServiceIds.length) {
                    if (skipServiceIds.find(i => i === feature.attributes["serviceId"])) {
                        ActionsController.trigger({
                            activity: SourceActivityEnumNEW.BUTTON_CLICK,
                            buttonPath: `panels/payloadTablePanel/${payloadTableId}/rowDetails`
                        }, [{ features: [feature] }]);
                        return;
                    }
                }
                if (attachmentInfoUrl) {
                    const attachmentQuery = {};
                    let hasError = false;
                    attachmentQueryParams?.forEach((f) => {
                        Object.assign(attachmentQuery, { [f]: `${feature.attributes[f]}` })
                    });
                    axios.post(attachmentInfoUrl as string, attachmentQuery)
                        .then((res) => {
                            feature.attributes["attachments"] = res.data ? res.data : [];
                        }).catch((e) => {
                            console.log(e)
                            feature.attributes["attachments"] = [];
                            hasError = true;
                        }).finally(() => {
                            if (editId) {
                                setTimeout(
                                    () =>
                                        EventsManager.emit(
                                            editId,
                                            { feature: feature, hasError: hasError, activityId: activityId }
                                        ),
                                    250,
                                );
                            } else {
                                ActionsController.trigger({
                                    activity: SourceActivityEnumNEW.BUTTON_CLICK,
                                    buttonPath: `panels/payloadTablePanel/${payloadTableId}/rowDetails`
                                }, [{ features: [feature] }]);
                            }
                        })
                } else {
                    if (editId) {
                        setTimeout(
                            () =>
                                EventsManager.emit(
                                    editId,
                                    { feature: feature, hasError: false, activityId: activityId }
                                ),
                            250,
                        );
                    } else {
                        ActionsController.trigger({
                            activity: SourceActivityEnumNEW.BUTTON_CLICK,
                            buttonPath: `panels/payloadTablePanel/${payloadTableId}/rowDetails`
                        }, [{ features: [feature] }]);
                    }
                }
            }
        });

        EventsManager.on(EITDestinations.SET_SELECTED_SERVICE, (payload: any) => {
            if (payload && payload[1] && payload[1]['serviceId']) {
                if (
                    ActionsControllerEIT.selectedService &&
                    ActionsControllerEIT.selectedService[payload[1]['serviceId']]
                ) {
                    var selectedServ = ActionsControllerEIT.selectedService[payload[1]['serviceId']] as IServiceData;
                    var newObject = {
                        ...selectedServ,
                        serviceObject: {
                            ...selectedServ.serviceObject,
                            identificationcode: ActionsControllerEIT.context?.user?.organization?.idCode,
                            organizationname: ActionsControllerEIT.context?.user?.organization?.name,
                            authorizedpersonname: ActionsControllerEIT.context?.user?.fullName,
                            email: ActionsControllerEIT.context?.user?.email,
                            contactdata: ActionsControllerEIT.context?.user?.contactData,
                        },
                        step: selectedServ.step ? selectedServ.step : (0 as number),
                    };
                    (newObject.serviceObject as any).applicationDate =
                        (newObject.serviceObject as any).applicationDate || format(new Date(), 'dd.MM.yyyy HH:mm');
                    ActionsControllerEIT.selectedService[payload[1]['serviceId']] = newObject;
                    ActionsControllerEIT.selectedService[payload[1]['serviceId']]['serviceKey'] =
                        payload[1]['serviceId'];
                } else {
                   this.resetService(payload[1]['serviceId'], ActionsControllerEIT.context?.user)
                }
                setTimeout(
                    () =>
                        EventsManager.emit(
                            EITSources.SET_SELECTED_SERVICE,
                            (ActionsControllerEIT.selectedService as any)[payload[1]['serviceId']],
                        ),
                    250,
                );
            }
        });
        EventsManager.on(EITDestinations.SET_EDIT_ACT, (payload: any) => {
            setTimeout(
                () =>
                    EventsManager.emit(
                        EITSources.SET_EDIT_ACT,
                        payload,
                    ),
                250,
            );
        });
         EventsManager.on(EITDestinations.SET_PREVIEW_SERVICE, (payload: any) => {
            setTimeout(
                () =>
                    EventsManager.emit(
                        EITSources.SET_PREVIEW_SERVICE,
                        payload,
                    ),
                250,
            );
        });
        EventsManager.on(EITDestinations.SET_EDIT_COMMNET_REMOVAL, (payload: any) => {
            setTimeout(
                () =>
                    EventsManager.emit(
                        EITSources.SET_EDIT_COMMNET_REMOVAL,
                        payload,
                    ),
                300,
            );
        });
         EventsManager.on(EITDestinations.SET_EDIT_NEWS, (payload: any) => {
            setTimeout(
                () =>
                    EventsManager.emit(
                        EITSources.SET_EDIT_NEWS,
                        payload,
                    ),
                250,
            );
        });
        EventsManager.on("setPreviewProject", (payload: any) => {
            setTimeout(
                () =>
                    EventsManager.emit(
                        "setPreviewProjectCompleted",
                        payload,
                    ),
                250,
            );
        });EventsManager.on("setEditProject", (payload: any) => {
            setTimeout(
                () =>
                    EventsManager.emit(
                        "setEditProjectCompleted",
                        payload,
                    ),
                250,
            );
        });
        EventsManager.on("setEditProjectStage", (payload: any) => {
            setTimeout(
                () =>
                    EventsManager.emit(
                        "setEditProjectStageCompleted",
                        payload,
                    ),
                250,
            );
        });
        
        EventsManager.on(EITDestinations.SET_RELATED_ELEMENTS_ESM, (payload: any) => {
            setTimeout(
                () =>
                    EventsManager.emit(
                        EITSources.SET_RELATED_ELEMENTS_ESM_END,
                        payload,
                    ),
                250,
            );
        });
        EventsManager.on(EITDestinations.REFRESH_ATTRIBUTE_TABLE, (payload: any) => {
            const tableId = payload && payload.length && payload[1]?.tableId;
            if (tableId) {
                EventsManager.emit(`${EITDestinations.REFRESH_ATTRIBUTE_TABLE}_${tableId}`);
            }
        });
        EventsManager.on(EITDestinations.SET_EDIT_INFRASTRUCTURE, (payload: any) => {
            setTimeout(
                () =>
                    EventsManager.emit(
                        EITSources.SET_EDIT_INFRASTRUCTURE,
                        payload,
                    ),
                250,
            );
        });
        EventsManager.on(EITDestinations.SET_SERVICE_GEOMETRY, (payload: any) => {
            if (payload && payload[1]['serviceId']) {
                if (
                    ActionsControllerEIT.selectedService &&
                    ActionsControllerEIT.selectedService[payload[1]['serviceId']] &&
                    payload[0] &&
                    payload[0][0] &&
                    payload[0][0].features[0] &&
                    payload[0][0].features[0].geometry
                ) {
                    var geometry: Polygon = payload[0][0].features[0].geometry as Polygon;
                    (
                        ActionsControllerEIT.selectedService[payload[1]['serviceId']] as any
                    ).serviceObject.spatialRange = geometry;
                    (
                        ActionsControllerEIT.selectedService[payload[1]['serviceId']] as any
                    ).serviceObject.spatialRangeArea = this.getArea(geometry);
                    EventsManager.emit(
                        EITSources.SET_SELECTED_SERVICE,
                        (ActionsControllerEIT.selectedService as any)[payload[1]['serviceId']],
                    );
                }
            }
        });

        EventsManager.on(EITDestinations.SET_TABLE_DATA_EIT, (payload: any) => {
            console.log('SET_TABLE_DATA', payload);
            var geometry: any = null;
            if (payload && payload[0] && Array.isArray(payload[0]) && payload[0].length > 0) {
                const details = payload[0].find(
                    (x) => (x as IDetailData)?.features && (x as IDetailData).features.length > 0,
                );
                if (details && details.features && details.features.length > 0) {
                    geometry = details.features[0].geometry;
                }
            }
            if (geometry && payload?.[1]?.['tableId']) {
                EventsManager.emit('setTableGeometry', { tableId: payload[1]['tableId'], geometry: geometry });
            }
        });
    }

    resetService = (serviceKey:string, user: IUserInfo | null) => {
         ActionsControllerEIT.selectedService[serviceKey] = {
            serviceKey: serviceKey,
            serviceObject: {
                applicationDate: format(new Date(), 'dd.MM.yyyy HH:mm'),
                identificationcode: ActionsControllerEIT.context?.user?.organization?.idCode,
                organizationname: ActionsControllerEIT.context?.user?.organization?.name,
                authorizedpersonname: ActionsControllerEIT.context?.user?.fullName,
                email: ActionsControllerEIT.context?.user?.email,
                contactdata: ActionsControllerEIT.context?.user?.contactData,
            },
            step: 0 as number,
        } as any;
        if ((appConfig.views.panels as any).servicesTab[serviceKey].areaOfInterest) {
            var infrastructureTypes =
                (appConfig.views.panels as any).servicesTab[serviceKey].areaOfInterest
                    ?.infrastructureTypes;
            if (infrastructureTypes) {
                (ActionsControllerEIT.selectedService[
                    serviceKey
                ].serviceObject as any).infrastructureTypes = {};
                Object.keys(infrastructureTypes).forEach((key) => {
                    (ActionsControllerEIT.selectedService[
                        serviceKey
                    ].serviceObject as any).infrastructureTypes[key] =
                        infrastructureTypes[key].defaultChecked || false;
                });
            }
        }
    }

    getArea = (geometry: any): number => {
        let area = geometryEngine.geodesicArea(geometry, 'square-meters');
        if (area < 0) {
            let simplifiedPolygon = geometryEngine.simplify(geometry) as Polygon;
            if (simplifiedPolygon) {
                area = geometryEngine.geodesicArea(simplifiedPolygon, 'square-meters');
            }
        }
        if (area === -0) {
            area = 0;
        }
        return area;
    };
}

export default ActionsControllerEIT;
