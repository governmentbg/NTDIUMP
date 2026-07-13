import * as React from 'react';
import App from './App';
import { appConfig } from '../../../../Lib/JavaScript/ReactLib/V0.8/src/Base/configs/appConfig';
import LoginContainer from '../../../../Lib/JavaScript/ReactLib/V0.8/src/Base/components/LoginContainer';
import { connect } from 'react-redux';
import {
    detailsDispatcher,
    specificConfigObjectDispatcher,
    panelItemDispatcher,
} from '../../../../Lib/JavaScript/ReactLib/V0.8/src/Base/actions/dispatchers';
import {
    ISpecificConfigObjectDispatcher,
    IPanelItemsDispatcher,
} from '../../../../Lib/JavaScript/ReactLib/V0.8/src/Base/interfaces/dispatchers';
import { useEffect } from 'react';
// import createHashSource from 'hash-source';
import SitePropertiesHelper from '../../../../Lib/JavaScript/ReactLib/V0.8/src/Base/helpers/SitePropertiesHelper';
import ActionsController from '../../../../Lib/JavaScript/ReactLib/V0.8/src/ActionsController/ActionsController';
import UrlHelper from '../../../../Lib/JavaScript/ReactLib/V0.8/src/Base/helpers/UrlHelper';
import {
    IAppConfig,
    IConfigLayer,
    IConfigMapGroups,
    IConfigMapGroup,
    IConfigWebMaps,
    IMapOperationalLayer,
    IConfigOperationalLayer,
    ITemplateOperationalLayer,
} from '../../../../Lib/JavaScript/ReactLib/V0.8/src/Base/interfaces/reducers/IAppConfig';
import axios from 'axios';
import Field from '@arcgis/core/layers/support/Field';
import ISpecificConfigObject from '../../../../Lib/JavaScript/ReactLib/V0.8/src/Base/interfaces/reducers/ISpecificConfigObject';
import ErrorBoundary from './Boundary';
import { setTheme, createAppTheme } from '../../../../Lib/JavaScript/ReactLib/V0.8/src/Base/theme';
import { Theme, ThemeProvider } from '@mui/material/styles';
import DefaultValues from '../../../../Lib/JavaScript/ReactLib/V0.8/src/Base/DefaultValues';
import EventsManager from '../../../../Lib/JavaScript/ReactLib/V0.8/src/ActionsController/EventsManager';
import { useNavigate,BrowserRouter, Routes, Route } from 'react-router-dom';
import ActionsControllerEIT from './ActionsControllerEIT';
import { registerEsriTokenInterceptor, registerResponseInterceptor, registerRequestInterceptor } from '../../../../Lib/JavaScript/ReactLib/V0.8/src/Base/configs/configEsri';
import { useAuth } from '../../../../Lib/JavaScript/ReactLib/V0.8/src/Context/AuthContext';
import AuthPage from './Base/Components/AuthPage';
import { isMobile } from 'react-device-detect';

interface Dispatechers extends ISpecificConfigObjectDispatcher, IPanelItemsDispatcher {
}

interface Props extends Dispatechers {}


export type IUiContents = Array<{ name: string; code: string; icon: JSX.Element }>;

export enum SideDrawerOptions {
    MAIN = 'main',
    LOGIN = 'login',
}

let theme: Theme;

const AppContainer: React.FunctionComponent<Props> = (props: Props) => {
    const [isConfigObjectInProgress, setIsConfigObjectInProgress] = React.useState(false);
    const [refreshed, setRefreshed] = React.useState(false);
    const navigate = useNavigate();
    const { user, isAuthenticated, login, logout, hasRole, refreshUser, registration, eRegistration, hasPermission, hasPermissions } = useAuth();

    useEffect(() => {
        ActionsController.getInstance(appConfig);
        ActionsControllerEIT.getInstance(appConfig, { user, isAuthenticated, login, logout, hasRole, refreshUser, registration, eRegistration, hasPermission, hasPermissions } as any);
        EventsManager.getInstance();
        setPanelItems();
        SitePropertiesHelper.initSiteProperties();
        registerResponseInterceptor(appConfig.data.login.requestInterceptorUrl);
        registerEsriTokenInterceptor(appConfig.data.login.host, "", appConfig.data.login.requestInterceptorUrl);
       !isMobile? refreshUser().then(response=>{
            setRefreshed(true)
        }):setRefreshed(true);
    }, []);

    useEffect(() => {
        if(user) {
            ActionsControllerEIT.setContext({ user, isAuthenticated, login, logout, hasRole, refreshUser, registration, eRegistration, hasPermission, hasPermissions } as any);
            registerRequestInterceptor(appConfig.data.login.requestInterceptorUrl);
        }
    }, [user]);
    useEffect(() => {
        if(refreshed) {
            setIsConfigObjectInProgress(true);
            setSpecificConfigObject(appConfig);
        }
    }, [refreshed]);
    const newTheme = createAppTheme(
        (appConfig.siteProperties && appConfig.siteProperties.theme) || DefaultValues.config.siteProperties.theme,
    );
    theme = setTheme(newTheme);

    const getWebMapJson = (url: string, webMapId: string): Promise<{ data: any; webMapId: string }> => {
        return new Promise((resolve, reject) => {
            const _url = url;
            axios
                .get(_url)
                .then((response) => {
                    resolve({ data: response.data, webMapId: webMapId });
                })
                .catch((err) => {
                    console.error(err);
                    reject(err);
                    throw new Error(err);
                });
        });
    };

    const constructSpecificConfigObject = (
        webMaps: IConfigWebMaps,
        configMapgroups: IConfigMapGroups,
    ): Promise<ISpecificConfigObject> => {
        return new Promise((resolve, reject) => {
            const resultObj = {} as ISpecificConfigObject;
            const webMapPromises = new Array<Promise<any>>();
            for (const webMap in webMaps) {
                if (Object.hasOwnProperty.call(webMaps, webMap)) {
                    const url = UrlHelper.getUrlPath(webMaps[webMap], window.configUrl);
                    webMapPromises.push(getWebMapJson(url, webMap));
                }
            }

            Promise.all(webMapPromises).then((results) => {
                const layerInfoPromises = [] as Array<Promise<any>>;
                results.forEach((res, promisesIndex) => {
                    const { data, webMapId } = res;
                    for (const group in configMapgroups) {
                        if (configMapgroups.hasOwnProperty(group)) {
                            const configMapGroup = { ...configMapgroups[group] };
                            if (configMapGroup.webMapId === webMapId) {
                                if (!configMapGroup.operationalLayers) {
                                    populateOperationalLayers(configMapGroup, data);
                                }
                                for (const opLayer in configMapGroup.operationalLayers) {
                                    const operationalLayer = configMapGroup.operationalLayers[opLayer];
                                    if (configMapGroup.operationalLayers.hasOwnProperty(opLayer)) {
                                        if (!operationalLayer.layers) {
                                            populateLayers(operationalLayer, data, opLayer);
                                        }
                                        for (const layer in operationalLayer.layers) {
                                            if (operationalLayer.layers.hasOwnProperty(layer)) {
                                                if (data.operationalLayers && data.operationalLayers.length) {
                                                    data.operationalLayers.forEach((x: any) => {
                                                        if (x.id === opLayer) {
                                                            const layers = operationalLayer.layers;
                                                            if (layers) {
                                                                const l: ITemplateOperationalLayer = {
                                                                    ...layers[layer],
                                                                    url: '',
                                                                    fieldInfos: [],
                                                                };
                                                                if (operationalLayer.layerType == 'WMS') {
                                                                    if (x.layers && x.layers.length > 0) {
                                                                        l.url = `${x['mapUrl']}`;
                                                                        operationalLayer.layers![layer] = l;
                                                                    }
                                                                } else {
                                                                    if (x.layers && x.layers.length > 0) {
                                                                        (
                                                                            (
                                                                                configMapGroup.operationalLayers as IConfigOperationalLayer
                                                                            )[opLayer].layers as IConfigLayer
                                                                        )[layer].url = `${x.url}/${layer}`;
                                                                        const xLayers = x.layers.find(
                                                                            (y: any) => y.id == layer,
                                                                        );
                                                                        if (!xLayers) {
                                                                            log(layer);
                                                                        }
                                                                        if (xLayers.name)
                                                                            (
                                                                                (
                                                                                    configMapGroup.operationalLayers as IConfigOperationalLayer
                                                                                )[opLayer].layers as IConfigLayer
                                                                            )[layer].title = xLayers.name;
                                                                        (
                                                                            (
                                                                                configMapGroup.operationalLayers as IConfigOperationalLayer
                                                                            )[opLayer].layers as any
                                                                        )[layer]['spatialReference'] =
                                                                            data.spatialReference;
                                                                        if (xLayers.popupInfo) {
                                                                            (
                                                                                (
                                                                                    configMapGroup.operationalLayers as IConfigOperationalLayer
                                                                                )[opLayer].layers as any
                                                                            )[layer]['fieldInfos'] =
                                                                                xLayers.popupInfo.fieldInfos;
                                                                        }
                                                                        if (x.url)
                                                                            if(operationalLayer.addIfLogged && !isAuthenticated){
                                                                                // do nothing
                                                                            } else {
                                                                                if(hasPermissions(operationalLayer.permissions))
                                                                                layerInfoPromises.push(
                                                                                    getLayerFieldsWithCodedValues(
                                                                                        `${x.url}/${layer}`,
                                                                                        operationalLayer.layerType,
                                                                                        layer,
                                                                                        undefined,
                                                                                    ),
                                                                                );
                                                                            }
                                                                    } else {
                                                                        (
                                                                            (
                                                                                configMapGroup.operationalLayers as IConfigOperationalLayer
                                                                            )[opLayer].layers as IConfigLayer
                                                                        )[layer].url = `${x.url}`;
                                                                        (
                                                                            (
                                                                                configMapGroup.operationalLayers as IConfigOperationalLayer
                                                                            )[opLayer].layers as IConfigLayer
                                                                        )[layer].title = x.title;
                                                                        (
                                                                            (
                                                                                configMapGroup.operationalLayers as IConfigOperationalLayer
                                                                            )[opLayer].layers as any
                                                                        )[layer]['spatialReference'] =
                                                                            data.spatialReference;
                                                                        if (x.popupInfo) {
                                                                            (
                                                                                (
                                                                                    configMapGroup.operationalLayers as IConfigOperationalLayer
                                                                                )[opLayer].layers as any
                                                                            )[layer]['fieldInfos'] =
                                                                                x.popupInfo.fieldInfos;
                                                                        }
                                                                        if (x.url)
                                                                            if(operationalLayer.addIfLogged && !isAuthenticated){
                                                                                // do nothing
                                                                            } else {
                                                                                if(hasPermissions(operationalLayer.permissions))
                                                                                layerInfoPromises.push(
                                                                                    getLayerFieldsWithCodedValues(
                                                                                        `${x.url}`,
                                                                                        operationalLayer.layerType,
                                                                                        layer,
                                                                                        undefined,
                                                                                    ),
                                                                                );
                                                                        }
                                                                    }
                                                                }
                                                            }
                                                        }
                                                    });
                                                }
                                                if (data.tables && data.tables.length) {
                                                    data.tables.forEach((x: any) => {
                                                        if (x.id === opLayer) {
                                                            const layers = operationalLayer.layers;
                                                            if (layers) {
                                                                const l: ITemplateOperationalLayer = {
                                                                    ...layers[layer],
                                                                    url: '',
                                                                    fieldInfos: [],
                                                                };
                                                                (
                                                                    (
                                                                        configMapGroup.operationalLayers as IConfigOperationalLayer
                                                                    )[opLayer].layers as IConfigLayer
                                                                )[layer].url = `${x.url}`;
                                                                (
                                                                    (
                                                                        configMapGroup.operationalLayers as IConfigOperationalLayer
                                                                    )[opLayer].layers as IConfigLayer
                                                                )[layer].title = x.title;
                                                                (
                                                                    (
                                                                        configMapGroup.operationalLayers as IConfigOperationalLayer
                                                                    )[opLayer].layers as any
                                                                )[layer]['spatialReference'] = data.spatialReference;
                                                                if (x.popupInfo) {
                                                                    (
                                                                        (
                                                                            configMapGroup.operationalLayers as IConfigOperationalLayer
                                                                        )[opLayer].layers as any
                                                                    )[layer]['fieldInfos'] = x.popupInfo.fieldInfos;
                                                                }
                                                                if(operationalLayer.addIfLogged && !isAuthenticated){
                                                                                // do nothing
                                                                } else {
                                                                    if(hasPermissions(operationalLayer.permissions))
                                                                    layerInfoPromises.push(
                                                                        getLayerFieldsWithCodedValues(
                                                                            `${x.url}`,
                                                                            operationalLayer.layerType,
                                                                            layer,
                                                                            undefined,
                                                                        ),
                                                                    );
                                                                }
                                                             
                                                            }
                                                        }
                                                    });
                                                }
                                            }
                                        }
                                    }
                                }
                            }
                            (resultObj as any)[group] = configMapGroup;
                        }
                    }
                });
                if (layerInfoPromises.length) {
                    Promise.all(layerInfoPromises).then((resultsFields) => {
                        if (resultsFields.length > 0) {
                            Object.keys(resultObj).forEach((x) => {
                                // resultObj[x].mapViews.forEach((y: IConfigMapView) => {
                                if ((resultObj as any)[x].operationalLayers) {
                                    for (const opLayerId in (resultObj as any)[x].operationalLayers) {
                                        if((resultObj as any)[x].operationalLayers[opLayerId]['addIfLogged'] && hasPermissions((resultObj as any)[x].operationalLayers[opLayerId]['permissions'])){
                                            (resultObj as any)[x].operationalLayers[opLayerId]['addTomap'] = isAuthenticated ? true : false;
                                        }
                                        for (const layerId in (resultObj as any)[x].operationalLayers[opLayerId].layers) {
                                            const layer = (resultObj as any)[x].operationalLayers[opLayerId].layers[layerId];
                                            if (layer.url) {
                                                const findInfo = resultsFields.find((y) => {
                                                    if (
                                                        (resultObj as any)[x].operationalLayers[opLayerId].layerType ===
                                                        'ArcGISMapServiceLayer'
                                                    ) {
                                                        return `${y.url}` == layer.url ? y : null;
                                                    } else {
                                                        return y.url == layer.url ? y : null;
                                                    }
                                                });
                                                if (findInfo) {
                                                    (resultObj as any)[x].operationalLayers[opLayerId].layers[
                                                        layerId
                                                    ].esrifields = findInfo.fields;
                                                    (resultObj as any)[x].operationalLayers[opLayerId].layers[
                                                        layerId
                                                    ].geometryType = findInfo.geometryType;
                                                    (resultObj as any)[x].operationalLayers[opLayerId].layers[
                                                        layerId
                                                    ].subtypeField = findInfo.subtypeName;
                                                    (resultObj as any)[x].operationalLayers[opLayerId].layers[layerId].subtypes =
                                                        findInfo.subtypes;
                                                }
                                            }
                                        }
                                    }
                                }
                            });
                            resolve(resultObj);
                        }
                    });
                } else {
                    resolve(resultObj);
                }
            });
        });
    };

    const populateOperationalLayers = (configMapGroup: IConfigMapGroup, data: any) => {
        configMapGroup.operationalLayers = {};
        if (data.operationalLayers) {
            data.operationalLayers.forEach((x: any) => {
                if (configMapGroup.operationalLayers) {
                    configMapGroup.operationalLayers[x.id] = {
                        layerType: x.layerType,
                        layers: {},
                    };
                    if (x.layers && x.layers.length > 0) {
                        x.layers.forEach((y: any) => {
                            if (
                                configMapGroup.operationalLayers &&
                                configMapGroup.operationalLayers[x.id] &&
                                configMapGroup.operationalLayers[x.id].layers
                            ) {
                                ((configMapGroup.operationalLayers as IConfigOperationalLayer)[y.id]
                                    .layers as IConfigLayer) = {
                                    formatString: y.popupInfo.title,
                                    title: y.titles,
                                };
                            }
                        });
                    }
                }
            });
        }
    };
    const populateLayers = (operationalLayer: IMapOperationalLayer, data: any, opLayer: string) => {
        operationalLayer.layers = {};
        const foundLayer = data.operationalLayers.find((x: any) => (x.id = opLayer));
        foundLayer.layers.forEach((x: any) => {
            let formatString = x.title;
            if (x.popupInfo) {
                formatString = x.popupInfo.title;
            }
            (operationalLayer.layers as IConfigLayer)[x.id] = {
                formatString: formatString,
                title: x.title,
            };
        });
    };

    const setPanelItems = () => {
        const configPanelItems = isMobile? (appConfig.views as any)['panelLayoutMobile'] : appConfig.views.panelLayout;
        props.setPanelItems(configPanelItems);
    };

    const setSpecificConfigObject = async (currentAppConfig: IAppConfig) => {
        const webMaps = currentAppConfig.data.webMaps;
        const configMapgroups = currentAppConfig.data.mapGroups;

        constructSpecificConfigObject(webMaps, configMapgroups)
            .then((r) => {
                props.setSpecificConfigObject(r);
            })
            .catch((err) => {
                console.error(err);
            });
    };

    const getLayerFieldsv2 = (url: string, token: string | undefined): Promise<any> => {
        return new Promise((resolve, reject) => {
            axios.get(`${url}?${token ? `token=${token}&` : ''}f=pjson`).then((response: any) => {
                //
                const fieldsLayer: Array<Field> = response.data.fields;
                const geometryType: string = response.data.geometryType;
                resolve({ url: url, fields: fieldsLayer, geometryType: geometryType });
            });
        }).catch((error) => console.error(error));
    };

    const getLayerFieldsWithCodedValues = (
        url: string,
        layerType: string,
        layerId: string,
        token: string | undefined,
    ): Promise<any> => {
        return new Promise((resolve, reject) => {
            switch (layerType) {
                case 'ArcGISMapServiceLayer':
                    axios
                        .get(`${url}?${token ? `token=${token}&` : ''}f=pjson`)
                        .then((response: any) => {
                            const fieldsLayer: Array<Field> = response.data.fields;
                            const geometryType: string = response.data.geometryType;
                            const subtypeName: string = response.data.subtypeField;
                            const subtypes: string = response.data.subtypes;

                            resolve({
                                url: `${url}`,
                                fields: fieldsLayer,
                                geometryType: geometryType,
                                layerId: layerId,
                                subtypeName: subtypeName,
                                subtypes: subtypes,
                            });
                        })
                        .catch((error) => {
                            console.error(error);
                            resolve({});
                        });
                    break;
                case 'ArcGISFeatureLayer':
                    axios
                        .get(`${url}?${token ? `token=${token}&` : ''}f=pjson`)
                        .then((response: any) => {
                            const fieldsLayer: Array<Field> = response.data.fields;
                            const geometryType: string = response.data.geometryType;

                            const subtypeName: string = response.data.subtypeField;
                            const subtypes: string = response.data.subtypes;
                            resolve({
                                url: url,
                                fields: fieldsLayer,
                                geometryType: geometryType,
                                layerId: layerId,
                                subtypeName: subtypeName,
                                subtypes: subtypes,
                            });
                        })
                        .catch((error) => {
                            console.error(error);
                            resolve({});
                        });
                    break;
                case 'CustomLayer':
                    axios
                        .get(`${url}?${token ? `token=${token}&` : ''}f=pjson`)
                        .then((response: any) => {
                            //
                            const fieldsLayer: Array<Field> = response.data.fields;
                            const geometryType: string = response.data.geometryType;
                            const subtypeName: string = response.data.subtypeField;
                            const subtypes: string = response.data.subtypes;
                            resolve({
                                url: url,
                                fields: fieldsLayer,
                                geometryType: geometryType,
                                layerId: layerId,
                                subtypeName: subtypeName,
                                subtypes: subtypes,
                            });
                        })
                        .catch((error) => {
                            console.error(error);
                            resolve({});
                        });
                    break;
                default:
                    axios
                        .get(`${url}?${token ? `token=${token}&` : ''}f=pjson`)
                        .then((response: any) => {
                            const fieldsLayer: Array<Field> = response.data.fields;
                            const geometryType: string = response.data.geometryType;
                            const subtypeName: string = response.data.subtypeField;
                            const subtypes: string = response.data.subtypes;
                            resolve({
                                url: `${url}`,
                                fields: fieldsLayer,
                                geometryType: geometryType,
                                layerId: layerId,
                                subtypeName: subtypeName,
                                subtypes: subtypes,
                            });
                        })
                        .catch((error) => {
                            console.error(error);
                            resolve({});
                        });
                    break;
            }
        }).catch((error) => console.error(error));
    };

    const getAuthUrl = (): string => {
        return UrlHelper.getUrlPath(appConfig.data.login.tokenServiceUrl, window.configUrl);
    };

    const RouterAuthPage = () => (
        <>
            <AuthPage />
        </>
    );

    const RouterPageComponent = () => <App appConfig={appConfig} />;

    return (
        <ErrorBoundary>
            <ThemeProvider theme={theme}>
                <Routes>
                    <Route path="/" element={<App appConfig={appConfig} />} />
                    <Route
                        path="auth"
                        element={ <AuthPage />
                            
                        }
                    />
                </Routes>
            </ThemeProvider>
        </ErrorBoundary>
    );
};

export default connect< Dispatechers>(null, {
   
    ...detailsDispatcher,
    ...specificConfigObjectDispatcher,
    ...panelItemDispatcher,
})(AppContainer);
