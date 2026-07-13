import React, { useEffect, useState } from 'react';
import { Typography, Grid, IconButton, Box } from '@mui/material';
import ActionsController from '../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/ActionsController/ActionsController';
import { appConfig } from '../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/Base/configs/appConfig';
import axios from 'axios';
import SearchFieldGeolocator from './SearchFieldGeolocator';
import SearchFieldMapServer from './SearchFieldMapServer';
import {
    IConfigFields,
    IUrlInfo,
} from '../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/Base/interfaces/reducers/IAppConfig';
import Geometry from '@arcgis/core/geometry/Geometry';
import Polygon from '@arcgis/core/geometry/Polygon';
import * as geometryEngine from '@arcgis/core/geometry/geometryEngine';
import UrlHelper from '../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/Base/helpers/UrlHelper';
import EventsManager from '../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/ActionsController/EventsManager';
import Accordion from '@mui/material/Accordion';
import AccordionSummary from '@mui/material/AccordionSummary';
import AccordionDetails from '@mui/material/AccordionDetails';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import Field from '@arcgis/core/layers/support/Field';
import CodedValueDomain from '@arcgis/core/layers/support/CodedValueDomain';
import Pagination from '@mui/material/Pagination';
import Loader from '../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/Base/components/Loading/Loader';
import { CustomTooltip } from '../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/Base/components/Widgets/CustomMaterialTooltip';
import { isMobile } from 'react-device-detect';
import { IContentPanelConfig } from '../ContentInfo/ContentInfoPanel';
import CloseIcon from '@mui/icons-material/Close';

type FieldType = 'text' | 'multiselect' | 'dropdown' | 'date' | 'autocomplete';

interface FieldConfig {
    label: string;
}

interface IBtn {
    iconUrl: IUrlInfo;
    tooltip: string;
    label: string;
    permissions?: string[];
}

export interface IBroadbandPanelConfig {
    title: string;
    titlePanel: string;
    pointUrl: string;
    polygonUrl: string;
    loadingLabel: string;
    geolocatorFormatString: string;
    mapServerFormatString: string;
    geometryFormatString: string;
    geometryButtonsLabel: string;
    notFoundLabel: string;
    percentDataLabel: string;
    detailDataLabel: string;
    maxArea: number;
    geometryErrorMessage: string;
    geolocator: {
        url: string;
        label: string;
        keyFieldName: string;
        maxResultRecordCount: number;
        fields: {
            [key: string]: FieldConfig;
        };
    };
    mapServer: {
        mapGroupId: string;
        operationalLayerId: string;
        layerId: string;
        label: string;
        valueFieldName: string;
        valueFieldPrefix: string;
        valueFieldMun: string;
        valueFieldReg: string;
        valueFieldEkatte: string;
        fields: Array<string>;
        formatStringPrefix: string;
        formatStringName: string;
        formatStringMun: string;
        formatStringReg: string;
    };
    mobileData: {
        mapGroupId: string;
        operationalLayerId: string;
        layerId: string;
        formatString: string;
        label: string;
    };
    contentPanelGroup: string;
    fixedData: {
        mapGroupId: string;
        operationalLayerId: string;
        layerId: string;
        formatString: string;
        label: string;
    };
    mobileDataCoverage: {
        formatString: string;
        label: string;
        
        fields: {
            [key: string]: {
                label: string;
                suffix?: string;
                divide?: number;
                fixed?: number;
            };
        };
    };
    fixedDataCoverage: {
        formatString: string;
        label: string;
        fields: {
            [key: string]: {
                label: string;
                suffix?: string;
                fixed?: number;
            };
        };
    };
    privateButtons: {
        [key: string]: IBtn;
    };
    publicButtons: {
        [key: string]: IBtn;
    };
    buttons: {
        close: IBtn;
        point: IBtn;
        polygon: IBtn;
        extent: IBtn;
        zoom: IBtn;
        mark: IBtn;
        info: IBtn;
    };
}

interface Props {
    config: IBroadbandPanelConfig;
    panelKey: string;
}

interface IResponseData {
    issuccessful: boolean;
    message: string;
}

interface IAutoCompleteValue {
    value: string;
    geometry: Geometry;
    ekatte: string;
}

interface IBroadbandResult {
    fixedcoveragetotal?:IFixedCoverage;
    mobilecoveragetotal?: IMobileCoverage;
    fixedcoveragedetails: Array<IFixedCoverage>;
    mobilecoveragedetails: Array<IMobileCoverage>;
    fixedcoverage: Array<IFixedCoverage>;
    mobilecoverage: Array<IMobileCoverage>;
}
interface IFixedCoverage {
    [key: string]: string;
}
interface IMobileCoverage {
    [key: string]: string;
}

const BroadbandPanel: React.FC<Props> = ({ config, panelKey }) => {
    const [loading, setLoading] = useState<boolean>(false);
    const [error, setError] = useState<string>('');
    const [valueLocator, setValueLocator] = useState<IAutoCompleteValue>();
    const [valueMapServer, setValueMapServer] = useState<IAutoCompleteValue>();
    const [selectedGeometry, setSelectedGeometry] = useState<Geometry>();
    const [broadbandData, setBroadbandData] = useState<IBroadbandResult>();
    const [mobileFields, setMobileFields] = useState([] as Array<Field>);
    const [mobileConfigFields, setMobileConfigFields] = useState({} as IConfigFields);
    const [fixedFields, setFixedFields] = useState([] as Array<Field>);
    const [fixedConfigFields, setFixedConfigFields] = useState({} as IConfigFields);
    const [resultLabel, setResultLabel] = useState<string>();
    const [resultGeometry, setResultGeometry] = useState<Geometry>();
    const [totalPagesFixed, setTotalPagesFixed] = useState<number>(1);
    const [totalPagesMobile, setTotalPagesMobile] = useState<number>(1);
    const [pageFixed, setPageFixed] = useState<number>(1);
    const [pageMobile, setPageMobile] = useState<number>(1);
    const [configuration, setConfiguration] = useState<IContentPanelConfig>();
    const [externalHTMLContent, setExternalHTMLContent] = useState('');
    const [openInfo, setOpenInfo] = useState(false);
    const [noResultMessage, setNoResultMessage] = useState('');
    const PAGE_SIZE = 10;
    useEffect(() => {
        EventsManager.on('setBroadbandGeometry', (data) => {
            if (data && data[0] && data[0][0] && data[0][0].features && data[0][0].features[0])
                
                setError('');
                setSelectedGeometry(data[0][0].features[0].geometry);
                setValueLocator(undefined);
                setValueMapServer(undefined);
                
        });
        if (
            appConfig.data.mapGroups?.[config.fixedData.mapGroupId].operationalLayers?.[
                config.fixedData.operationalLayerId
            ].layers?.[config.fixedData.layerId].esrifields &&
            appConfig.data.mapGroups?.[config.mobileData.mapGroupId].operationalLayers?.[
                config.mobileData.operationalLayerId
            ].layers?.[config.mobileData.layerId].esrifields
        ) {
            setMobileFields(
                appConfig.data.mapGroups?.[config.mobileData.mapGroupId].operationalLayers?.[
                    config.mobileData.operationalLayerId
                ].layers?.[config.mobileData.layerId].esrifields as Array<Field>,
            );
            setMobileConfigFields(
                appConfig.data.mapGroups?.[config.mobileData.mapGroupId].operationalLayers?.[
                    config.mobileData.operationalLayerId
                ].layers?.[config.mobileData.layerId].fields as IConfigFields,
            );
            setFixedFields(
                appConfig.data.mapGroups?.[config.fixedData.mapGroupId].operationalLayers?.[
                    config.fixedData.operationalLayerId
                ].layers?.[config.fixedData.layerId].esrifields as Array<Field>,
            );
            setFixedConfigFields(
                appConfig.data.mapGroups?.[config.fixedData.mapGroupId].operationalLayers?.[
                    config.fixedData.operationalLayerId
                ].layers?.[config.fixedData.layerId].fields as IConfigFields,
            );
        }
        if(config.contentPanelGroup) {
            setConfiguration({ ...(appConfig.views.panels.contentPanel[config.contentPanelGroup] as any) });
        }
        
    }, []);
    useEffect(() => {
        if (configuration) {
            const url = UrlHelper.getUrlPath(configuration.url, window.configUrl);
            axios
                .get(url)
                .then((res) => {
                    setExternalHTMLContent(res.data);
                })
                .catch((err) => {
                    console.error(err);
                });
        }
    }, [configuration]);
    useEffect(() => {
        if (selectedGeometry) {
            var isPoly = false;
            if(selectedGeometry.type == "polygon" || selectedGeometry.type == "extent") {
                isPoly = true;
                const area = getArea(selectedGeometry)
                if(area >= config.maxArea) { 
                    setError(getAreaLabel(area));
                    return;
                }

            }
            handleSubmit(selectedGeometry, config.geometryFormatString, '', isPoly);
        } 
    }, [selectedGeometry]);

    useEffect(() => {
        if (valueMapServer && valueMapServer.ekatte){
            setError('');
            handleSubmitEkatte(valueMapServer.ekatte, valueMapServer.geometry, config.mapServerFormatString, valueMapServer.value, true);
        }

    }, [valueMapServer]);

    useEffect(() => {
        if (valueLocator && valueLocator.geometry) {
            setError('');
            handleSubmit(valueLocator.geometry, config.geolocatorFormatString, valueLocator.value);
        }
    }, [valueLocator]);

    const getAreaLabel = (area: number): string => {
        return config.geometryErrorMessage.replace('{value}', formatDouble(getSqureKilometers(area), 2));
    };

    const getSqureKilometers = (squareMeters: number): number => {
        return squareMeters / 1000000;
    };

    const formatDouble = (value: number, fractionDigits: number): string => {
        return value
            .toLocaleString('en', {
                useGrouping: true,
                minimumFractionDigits: fractionDigits,
                maximumFractionDigits: fractionDigits,
            })
            .replace(/,/g, ' ')
            .replace('.', ',');
    };

    const getArea = (geometry: any): number => {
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
    
    const handleChangeAutoCompleteLocator = (value: IAutoCompleteValue) => {
        if (value && value.value && value.geometry) {
            setValueLocator(value);
            setValueMapServer(undefined);
        } else {
            setValueLocator(undefined);
            setValueMapServer(undefined);
        }
    };

    const handleChangeAutoCompleteMap = (value: IAutoCompleteValue) => {
        if (value && value.value && value.ekatte) {
            setValueMapServer(value);
            setValueLocator(undefined);
        } else {
            setValueMapServer(undefined);
            setValueLocator(undefined);
        }
    };

    const handleChangePage = (value: number, key: 'mobile' | 'fixed') => {
        switch (key) {
            case 'mobile':
                setPageMobile(value);
                break;
            case 'fixed':
                setPageFixed(value);
                break;
        }
    };

    const handleCloseButton = () => {
        ActionsController.trigger({
            activity: 'buttonClicked',
            buttonPath: `panels/${panelKey}/closeButton`,
        });
    };

    const handleClickGeometry = (key: string, geometry: Geometry) => {
        const data = new Array();
        data.push({
            features: [
                {
                    geometry: geometry,
                    attributes: {},
                },
            ],
        });
        ActionsController.trigger(
            {
                activity: 'buttonClicked',
                buttonPath: `panels/${panelKey}/${key}`,
            },
            data,
        );
    };

    const handleClickPoint = () => {
        ActionsController.trigger({
            activity: 'buttonClicked',
            buttonPath: `panels/${isMobile?panelKey+"Mobile":panelKey}/point`,
        });
    };

    const handleClickPoly = () => {
        ActionsController.trigger({
            activity: 'buttonClicked',
            buttonPath: `panels/${isMobile?panelKey+"Mobile":panelKey}/polygon`,
        });
    };

    const handleClickExtent = () => {
        ActionsController.trigger({
            activity: 'buttonClicked',
            buttonPath: `panels/${isMobile?panelKey+"Mobile":panelKey}/extent`,
        });
    };

    const getValue = (key: string, value: string, fields: Array<Field>) => {
        var result = value;
        var field = fields.find((x) => x.name == key);
        if (key == 'technology') field = fields.find((x) => x.name == 'technologycode');
        if (field && field.domain) {
            const codeValue = (field?.domain as CodedValueDomain)?.codedValues.filter((codedValue) => {
                if (codedValue.code == value) {
                    return codedValue;
                }
            })[0];
            result = codeValue ? codeValue.name : value;
        }
        return result;
    };

    const getLabel = (key: string, fields: IConfigFields) => {
        const field = fields[key];
        return field?.label || key;
    };
    const handleSubmitEkatte = (ekatte: string, geometry: Geometry, formatString: string, value: string, isPolygon?: boolean) => {
        setLoading(true);
        axios
            .get(`${config.polygonUrl}/${ekatte}`, { headers: { 'Access-Control-Allow-Origin': '*', 'Content-Type': 'application/json' } })
            .then((result) => {
                const bbResult = result.data as IBroadbandResult;
                setBroadbandData(bbResult);
                if(bbResult.fixedcoverage  && bbResult.fixedcoverage.length > 0) {
                    setTotalPagesFixed(Math.ceil(bbResult.fixedcoverage.length / 10));
                } else if(bbResult.fixedcoveragedetails  && bbResult.fixedcoveragedetails.length > 0) {
                    setTotalPagesFixed(Math.ceil(bbResult.fixedcoveragedetails.length / 10));
                } else {
                    setTotalPagesFixed(1);
                }
                if(bbResult.mobilecoverage && bbResult.mobilecoverage.length > 0) {
                    setTotalPagesMobile(Math.ceil(bbResult.mobilecoverage.length / 10));
                } else if(bbResult.mobilecoveragedetails  && bbResult.mobilecoveragedetails.length > 0) {
                    setTotalPagesMobile(Math.ceil(bbResult.mobilecoveragedetails.length / 10));
                }  else {
                    setTotalPagesMobile(1);
                }
                setPageFixed(1);
                setPageMobile(1);
                if (formatString) {
                    setResultLabel(formatString.replace('{value}', value));
                    setResultGeometry(geometry);
                }
                setLoading(false);
            })
            .catch((error) => {
                setBroadbandData({
                    mobilecoveragedetails: new Array<IMobileCoverage>(),
                    mobilecoveragetotal: undefined,
                    fixedcoveragedetails: new Array<IFixedCoverage>(),
                    fixedcoveragetotal: undefined,
                    mobilecoverage: new Array<IMobileCoverage>(),
                    fixedcoverage: new Array<IFixedCoverage>(),
                });
                setLoading(false);
            });
    };
    const handleSubmit = (geometry: Geometry, formatString: string, value: string, isPolygon?: boolean) => {
        setLoading(true);
        const postData = { geometry: geometry };
        var url = config.pointUrl;
        if(isPolygon) {
            url = config.polygonUrl;
        }
        axios
            .post(url, postData)
            .then((result) => {
                const bbResult = result.data as IBroadbandResult;
                setBroadbandData(bbResult);
                if(bbResult.fixedcoverage  && bbResult.fixedcoverage.length > 0) {
                    setTotalPagesFixed(Math.ceil(bbResult.fixedcoverage.length / 10));
                } else if(bbResult.fixedcoveragedetails  && bbResult.fixedcoveragedetails.length > 0) {
                    setTotalPagesFixed(Math.ceil(bbResult.fixedcoveragedetails.length / 10));
                } else {
                    setTotalPagesFixed(1);
                }
                if(bbResult.mobilecoverage && bbResult.mobilecoverage.length > 0) {
                    setTotalPagesMobile(Math.ceil(bbResult.mobilecoverage.length / 10));
                } else if(bbResult.mobilecoveragedetails  && bbResult.mobilecoveragedetails.length > 0) {
                    setTotalPagesMobile(Math.ceil(bbResult.mobilecoveragedetails.length / 10));
                }  else {
                    setTotalPagesMobile(1);
                }
                setPageFixed(1);
                setPageMobile(1);
                if (formatString) {
                    setResultLabel(formatString.replace('{value}', value));
                    setResultGeometry(geometry);
                }
                setLoading(false);
            })
            .catch((error) => {
                setBroadbandData({
                    mobilecoveragedetails: new Array<IMobileCoverage>(),
                    mobilecoveragetotal: undefined,
                    fixedcoveragedetails: new Array<IFixedCoverage>(),
                    fixedcoveragetotal: undefined,
                    mobilecoverage: new Array<IMobileCoverage>(),
                    fixedcoverage: new Array<IFixedCoverage>(),
                });
                setLoading(false);
            });
    };

    const calcValue = (value: any, field: any) => {
        var newValue = value;
        if (value && field.divide) {
            newValue = value / field.divide;
        } 
        return formatNumber(Number(newValue));
    };

    const formatNumber = (num: number) => {
        return new Intl.NumberFormat('en-US', {
            useGrouping: true
        }).format(num).replace(/,/g, ' ');
    };
    const getDetailedCount = (arrayMobile: any[], arrayFixed: any[]): number => {   
        var count = 0;
        if(arrayMobile && arrayMobile.length > 0) {
            count = count + arrayMobile.length;
        }
        if(arrayFixed && arrayFixed.length > 0) {
            count = count + arrayFixed.length;
        }        
        return count;
    }
    return (
        <Box className={'content-panel'} style={{ padding: '0px', maxWidth: '100%', display: 'flex', flexDirection: 'column',  maxHeight: '100%' }}>
            {loading ? <Loader size="60px" title={config.loadingLabel} /> : null}
            <Box style={{    flex: 1, width: '100%', overflow: 'auto'}}>
                <Grid container style={{ padding: '16px' }}>
                    <Grid item xs={12} style={{ textAlign: 'center', position: 'relative' }}>
                        <Typography className={'panel-title'}>{config.titlePanel}</Typography>
                        <IconButton
                            data-testid={`iconButton-close-panel`}
                            style={{ position: 'absolute', top: '0px', right: '0px', marginTop: '-8px' }}
                            onClick={handleCloseButton}
                        >
                            <img
                                style={{ height: '25px' }}
                                src={UrlHelper.getUrlPath(config.buttons.close.iconUrl as IUrlInfo, window.configUrl)}
                            />
                        </IconButton>
                    </Grid>
                    <Grid item xs={12} style={{ padding: '10px' }}>
                        <SearchFieldGeolocator
                            url={config.geolocator.url as string}
                            label={config.geolocator.label}
                            keyField={config.geolocator.keyFieldName}
                            outFields={Object.keys(config.geolocator.fields)}
                            onChange={(value) => {
                                handleChangeAutoCompleteLocator(value);
                            }}
                            maxResultRecordCount={config.geolocator.maxResultRecordCount}
                            value={valueLocator}
                        />
                    </Grid>
                    <Grid item xs={12} style={{ padding: '10px' }}>
                        <SearchFieldMapServer
                            config={config.mapServer}
                            label={config.mapServer.label}
                            returnGeometry={true}
                            onChange={(value) => {
                                handleChangeAutoCompleteMap(value);
                            }}
                            value={valueMapServer}
                        />
                    </Grid>
                    <Grid
                        item
                        xs={12}
                        style={{
                            padding: '16px 0px 16px 16px',
                            display: 'flex',
                            justifyContent: 'center',
                            alignItems: 'center',
                            flexDirection: 'column',
                        }}
                    >
                        <Typography className={'text-highlight'}>{config.geometryButtonsLabel}</Typography>
                        <Box className={'group-container'}>
                            <CustomTooltip title={config.buttons.point.label}>
                                <IconButton data-testid={`iconButton-point`} className={'grouped-button'} onClick={handleClickPoint}>
                                    <img src={UrlHelper.getUrlPath(config.buttons.point.iconUrl, window.configUrl)} />
                                </IconButton>
                            </CustomTooltip>
                            <CustomTooltip title={config.buttons.polygon.label}>
                                <IconButton data-testid={`iconButton-poly`} className={'grouped-button'} onClick={handleClickPoly}>
                                    <img src={UrlHelper.getUrlPath(config.buttons.polygon.iconUrl, window.configUrl)} />
                                </IconButton>
                            </CustomTooltip>

                            <CustomTooltip title={config.buttons.extent.label}>
                                <IconButton data-testid={`iconButton-extent`} className={'grouped-button'} onClick={handleClickExtent}>
                                    <img src={UrlHelper.getUrlPath(config.buttons.extent.iconUrl, window.configUrl)} />
                                </IconButton>
                            </CustomTooltip>
                        </Box>
                    </Grid>
                </Grid>
                <Grid container className={'accordion-container'}>
                    {error ? (
                        <Grid item xs={12} style={{ padding: '16px', textAlign: 'center' }}>
                            <Typography style={{ fontSize: '15px', color: '#aa0000' }}>{error}</Typography>
                        </Grid>
                    ) : null}
                    {broadbandData?  (
                        (broadbandData.fixedcoveragedetails && broadbandData.fixedcoveragedetails?.length > 0) ||
                        (broadbandData.mobilecoveragedetails && broadbandData.mobilecoveragedetails?.length > 0) ||
                        (broadbandData.fixedcoverage && broadbandData.fixedcoverage?.length > 0 )||
                        (broadbandData.mobilecoverage && broadbandData.mobilecoverage?.length > 0) ||
                        (broadbandData.fixedcoveragetotal) ||
                        (broadbandData.mobilecoveragetotal)
                    ) ? (
                        <Grid item xs={12}>
                            {resultLabel ? (
                                <div className={'search-header'}>
                                    <Typography className={'text'}>{resultLabel}</Typography>
                                    {resultGeometry ? (
                                        <div className={'eit-btns'}>
                                            <CustomTooltip title={config.buttons.info.label}>
                                                <IconButton data-testid={`iconButton-open-info`}onClick={() => setOpenInfo(true)}>
                                                    <img
                                                        src={UrlHelper.getUrlPath(
                                                            config.buttons.info.iconUrl,
                                                            window.configUrl,
                                                        )}
                                                    />
                                                </IconButton>
                                            </CustomTooltip>
                                            <CustomTooltip title={config.buttons.zoom.label}>
                                                <IconButton data-testid={`iconButton-geometry`}onClick={() => handleClickGeometry('zoom', resultGeometry)}>
                                                    <img
                                                        src={UrlHelper.getUrlPath(
                                                            config.buttons.zoom.iconUrl,
                                                            window.configUrl,
                                                        )}
                                                    />
                                                </IconButton>
                                            </CustomTooltip>

                                            <CustomTooltip title={config.buttons.mark.label}>
                                                <IconButton data-testid={`iconButton-mark`} onClick={() => handleClickGeometry('mark', resultGeometry)}>
                                                    <img
                                                        src={UrlHelper.getUrlPath(
                                                            config.buttons.mark.iconUrl,
                                                            window.configUrl,
                                                        )}
                                                    />
                                                </IconButton>
                                            </CustomTooltip>
                                        </div>
                                    ) : null}
                                </div>
                            ) : null}
                            {(broadbandData.fixedcoveragetotal || broadbandData.mobilecoveragetotal) ?
                            <Typography className={'text-highlight'} style={{ padding: '8px' }}>
                                {config.percentDataLabel}
                            </Typography> : null}

                            {(broadbandData.fixedcoveragetotal) ? (
                                <Accordion className={'level1-accordion'}>
                                    <AccordionSummary
                                        expandIcon={<ExpandMoreIcon className={'level1-expand-icon'} />}
                                        className={'accordion-sum level1 level1-accordion-summary'}
                                        id="accordion-header"
                                    >
                                        <Typography
                                            className={'level1-accordion-summary-text'}
                                        >{`${config.fixedDataCoverage.label}`}</Typography>
                                    </AccordionSummary>
                                    <AccordionDetails className={'level1-accordion-details'}>
                                        <Grid item xs={12} className={'level2-accordion'}>
                                            <AccordionDetails className={'level2-accordion-details'}>
                                                <Grid container>
                                                    {Object.keys(broadbandData.fixedcoveragetotal).map((key) => {
                                                        if (config.fixedDataCoverage.fields[key]) {
                                                            var value = broadbandData.fixedcoveragetotal[key];
                                                            if (config.fixedDataCoverage.fields[key].fixed)
                                                                value = Number(broadbandData.fixedcoveragetotal[key]).toFixed(
                                                                    config.fixedDataCoverage.fields[key]
                                                                        .fixed,
                                                                );
                                                            return (
                                                                <Grid container item className={'item-row'}>
                                                                    <Grid
                                                                        item
                                                                        className={'item-row-title'}
                                                                        xs={4}
                                                                    >
                                                                        <Typography
                                                                            variant="overline"
                                                                            title={`${config.fixedDataCoverage.fields[key].label}`}
                                                                        >{`${config.fixedDataCoverage.fields[key].label}:`}</Typography>
                                                                    </Grid>
                                                                    <Grid
                                                                        item
                                                                        className={'item-row-value'}
                                                                        xs={8}
                                                                    >
                                                                        <Typography
                                                                            variant="overline"
                                                                            maxHeight="inherit"
                                                                        >
                                                                            {`${calcValue(
                                                                                value,
                                                                                config.fixedDataCoverage
                                                                                    .fields[key],
                                                                            )} ${
                                                                                config.fixedDataCoverage
                                                                                    .fields[key].suffix ||
                                                                                ''
                                                                            }`}
                                                                        </Typography>
                                                                    </Grid>
                                                                </Grid>
                                                            );
                                                        }
                                                    })}
                                                </Grid>
                                            </AccordionDetails>
                                        </Grid>
                                    </AccordionDetails>
                                </Accordion>
                            ) : null}
                            {(broadbandData.mobilecoveragetotal) ? (
                                <Accordion className={'level1-accordion'}>
                                    <AccordionSummary
                                        expandIcon={<ExpandMoreIcon className={'level1-expand-icon'} />}
                                        className={'accordion-sum level1 level1-accordion-summary'}
                                        id="accordion-header"
                                    >
                                        <Typography
                                            className={'level1-accordion-summary-text'}
                                        >{`${config.mobileDataCoverage.label}`}</Typography>
                                    </AccordionSummary>
                                    <AccordionDetails className={'level1-accordion-details'}>
                                        <Grid item xs={12} className={'level2-accordion'}>
                                            
                                            <AccordionDetails className={'level2-accordion-details'}>
                                                <Grid container>
                                                    {Object.keys(broadbandData.mobilecoveragetotal).map((key) => {
                                                        if (config.mobileDataCoverage.fields[key]) {
                                                            var value = broadbandData.mobilecoveragetotal[key];
                                                            if (config.mobileDataCoverage.fields[key].fixed)
                                                                value = Number(broadbandData.mobilecoveragetotal[key]).toFixed(
                                                                    config.mobileDataCoverage.fields[key]
                                                                        .fixed,
                                                                );
                                                            return (
                                                                <Grid container item className={'item-row'}>
                                                                    <Grid
                                                                        item
                                                                        className={'item-row-title'}
                                                                        xs={4}
                                                                    >
                                                                        <Typography
                                                                            variant="overline"
                                                                            title={`${config.mobileDataCoverage.fields[key].label}`}
                                                                        >{`${config.mobileDataCoverage.fields[key].label}:`}</Typography>
                                                                    </Grid>
                                                                    <Grid
                                                                        item
                                                                        className={'item-row-value'}
                                                                        xs={8}
                                                                    >
                                                                        <Typography
                                                                            variant="overline"
                                                                            maxHeight="inherit"
                                                                        >
                                                                            {`${calcValue(
                                                                                value,
                                                                                config.mobileDataCoverage
                                                                                    .fields[key],
                                                                            )} ${
                                                                                config.mobileDataCoverage
                                                                                    .fields[key].suffix ||
                                                                                ''
                                                                            }`}
                                                                        </Typography>
                                                                    </Grid>
                                                                </Grid>
                                                            );
                                                        }
                                                    })}
                                                </Grid>
                                            </AccordionDetails>
                                        </Grid>
                                    </AccordionDetails>
                                </Accordion>
                            ) : null}
                            {(broadbandData.fixedcoveragedetails && broadbandData.fixedcoveragedetails.length > 0 ) ||
                            (broadbandData.mobilecoveragedetails && broadbandData.mobilecoveragedetails.length > 0) ? 
                            <Typography className={'text-highlight'} style={{ padding: '8px' }}>
                                {config.detailDataLabel}
                            </Typography>: null}
                            {broadbandData.fixedcoveragedetails && broadbandData.fixedcoveragedetails.length > 0 ? (
                                <Accordion className={'level1-accordion'}>
                                    <AccordionSummary
                                        expandIcon={<ExpandMoreIcon className={'level1-expand-icon'} />}
                                        className={'accordion-sum level1 level1-accordion-summary'}
                                        id="accordion-header"
                                    >
                                        <Typography
                                            className={'level1-accordion-summary-text'}
                                        >{`${config.fixedData.label}: ${broadbandData.fixedcoveragedetails.length} бр.`}</Typography>
                                    </AccordionSummary>
                                    <AccordionDetails className={'level1-accordion-details'}>
                                        <Grid item xs={12}>
                                            {broadbandData.fixedcoveragedetails
                                                .slice(pageFixed * PAGE_SIZE - PAGE_SIZE, pageFixed * PAGE_SIZE)
                                                .map((item) => {
                                                    var titleLevel2 = config.fixedDataCoverage.formatString.replace(
                                                                        '{value}',
                                                                        item.networkoperatorname,
                                                                    )
                                                    return (
                                                        <Accordion className={'level2-accordion'}>
                                                            <AccordionSummary
                                                                expandIcon={
                                                                    <ExpandMoreIcon className={'level2-expand-icon'} />
                                                                }
                                                                className={'level2-accordion-summary'}
                                                                id="accordion-header"
                                                            >
                                                                <Typography
                                                                    className={'level2-accordion-summary-text'}
                                                                    title={titleLevel2}
                                                                >{titleLevel2}</Typography>
                                                            </AccordionSummary>
                                                            <AccordionDetails className={'level2-accordion-details'}>
                                                                <Grid container>
                                                                    {Object.keys(item).map((key) => {
                                                                        if (config.fixedDataCoverage.fields[key]) {
                                                                            var value = item[key];
                                                                            if (config.fixedDataCoverage.fields[key].fixed)
                                                                                value = Number(item[key]).toFixed(
                                                                                    config.fixedDataCoverage.fields[key]
                                                                                        .fixed,
                                                                                );
                                                                        return (
                                                                            <Grid container item className={'item-row'}>
                                                                                <Grid
                                                                                    item
                                                                                    className={'item-row-title'}
                                                                                    xs={4}
                                                                                >
                                                                                    <Typography
                                                                                        variant="overline"
                                                                                        title={config.fixedDataCoverage.fields[key]?.label}
                                                                                    >
                                                                                        {config.fixedDataCoverage.fields[key]?.label +
                                                                                            ':'}
                                                                                    </Typography>
                                                                                </Grid>
                                                                                <Grid
                                                                                    item
                                                                                    className={'item-row-value'}
                                                                                    xs={8}
                                                                                >
                                                                                    <Typography
                                                                                        variant="overline"
                                                                                        maxHeight="inherit"
                                                                                    >
                                                                                        {`${calcValue(
                                                                                value,
                                                                                config.fixedDataCoverage
                                                                                    .fields[key],
                                                                            )} ${
                                                                                config.fixedDataCoverage
                                                                                    .fields[key].suffix ||
                                                                                ''
                                                                            }`}
                                                                                    </Typography>
                                                                                </Grid>
                                                                            </Grid>
                                                                        );
                                                                    }})}
                                                                </Grid>
                                                            </AccordionDetails>
                                                        </Accordion>
                                                    );
                                                })}
                                        </Grid>
                                        {broadbandData.fixedcoveragedetails.length > 10 ? (
                                            <Pagination
                                                className={'level1-pagination'}
                                                count={totalPagesFixed}
                                                page={pageFixed}
                                                onChange={(event, value) => handleChangePage(value, 'fixed')}
                                            />
                                        ) : null}
                                    </AccordionDetails>
                                </Accordion>
                            ) : null}
                            {broadbandData.mobilecoveragedetails && broadbandData.mobilecoveragedetails.length > 0 ? (
                                <Accordion style={{ width: '100%' }} className={'level1-accordion'}>
                                    <AccordionSummary
                                        expandIcon={<ExpandMoreIcon className={'level1-expand-icon'} />}
                                        className={'accordion-sum level1 level1-accordion-summary'}
                                        id="accordion-header"
                                    >
                                        <Typography
                                            className={'level1-accordion-summary-text'}
                                        >{`${config.mobileData.label}: ${broadbandData.mobilecoveragedetails.length} бр.`}</Typography>
                                    </AccordionSummary>
                                    <AccordionDetails className={'level1-accordion-details'}>
                                        <Grid item xs={12}>
                                            {broadbandData.mobilecoveragedetails
                                                .slice(pageMobile * PAGE_SIZE - PAGE_SIZE, pageMobile * PAGE_SIZE)
                                                .map((item) => {
                                                    var titleLevel2 = config.mobileDataCoverage.formatString.replace('{value}', item.networkoperatorname)
                                                    return (
                                                        <Accordion className={'level2-accordion'}>
                                                            <AccordionSummary
                                                                expandIcon={
                                                                    <ExpandMoreIcon className={'level2-expand-icon'} />
                                                                }
                                                                className={'level2-accordion-summary'}
                                                                id="accordion-header"
                                                            >
                                                                <Typography
                                                                    className={'level2-accordion-summary-text'}
                                                                    title={titleLevel2}
                                                                >
                                                                    {titleLevel2}
                                                                </Typography>
                                                            </AccordionSummary>
                                                            <AccordionDetails className={'level2-accordion-details'}>
                                                                <Grid container>
                                                                    {Object.keys(item).map((key) => {
                                                                        if (config.mobileDataCoverage.fields[key]) {
                                                                            var value = item[key];
                                                                            if (config.mobileDataCoverage.fields[key].fixed)
                                                                                value = Number(item[key]).toFixed(
                                                                                    config.mobileDataCoverage.fields[key]
                                                                                        .fixed,
                                                                                );
                                                                        return (
                                                                            <Grid container item className={'item-row'}>
                                                                                <Grid
                                                                                    item
                                                                                    className={'item-row-title'}
                                                                                    xs={4}
                                                                                >
                                                                                    <Typography
                                                                                        variant="overline"
                                                                                        title={config.mobileDataCoverage.fields[key]?.label}
                                                                                    >{`${config.mobileDataCoverage.fields[key]?.label}:`}</Typography>
                                                                                </Grid>
                                                                                <Grid
                                                                                    item
                                                                                    className={'item-row-value'}
                                                                                    xs={8}
                                                                                >
                                                                                    <Typography
                                                                                        variant="overline"
                                                                                        maxHeight="inherit"
                                                                                    >
                                                                                        {`${calcValue(
                                                                                value,
                                                                                config.mobileDataCoverage
                                                                                    .fields[key],
                                                                            )} ${
                                                                                config.mobileDataCoverage
                                                                                    .fields[key].suffix ||
                                                                                ''
                                                                            }`}
                                                                                    </Typography>
                                                                                </Grid>
                                                                            </Grid>
                                                                        );
                                                                    }})}
                                                                </Grid>
                                                            </AccordionDetails>
                                                        </Accordion>
                                                    );
                                                })}
                                        </Grid>
                                        {broadbandData.mobilecoveragedetails.length > 10 ? (
                                            <Pagination
                                                className={'level1-pagination'}
                                                count={totalPagesMobile}
                                                page={pageMobile}
                                                onChange={(event, value) => handleChangePage(value, 'mobile')}
                                            />
                                        ) : null}
                                    </AccordionDetails>
                                </Accordion>
                            ) : null}
                            {broadbandData.fixedcoverage &&broadbandData.fixedcoverage.length > 0 ? (
                                <Accordion className={'level1-accordion'}>
                                    <AccordionSummary
                                        expandIcon={<ExpandMoreIcon className={'level1-expand-icon'} />}
                                        className={'accordion-sum level1 level1-accordion-summary'}
                                        id="accordion-header"
                                    >
                                        <Typography
                                            className={'level1-accordion-summary-text'}
                                        >{`${config.fixedData.label}: ${broadbandData.fixedcoverage.length} бр.`}</Typography>
                                    </AccordionSummary>
                                    <AccordionDetails className={'level1-accordion-details'}>
                                        <Grid item xs={12}>
                                            {broadbandData.fixedcoverage
                                                .slice(pageFixed * PAGE_SIZE - PAGE_SIZE, pageFixed * PAGE_SIZE)
                                                .map((item) => {
                                                    var titleLevel2 = `${item.networkoperatorname
                                                                            ? item.networkoperatorname + ' - '
                                                                            : ''}${config.fixedData.formatString.replace(
                                                                        '{value}',
                                                                        getValue(
                                                                            'maxuploadspeed',
                                                                            item['maxuploadspeed'] as string,
                                                                            fixedFields,
                                                                        ),
                                                                    )}`;
                                                    return (
                                                        <Accordion className={'level2-accordion'}>
                                                            <AccordionSummary
                                                                expandIcon={
                                                                    <ExpandMoreIcon className={'level2-expand-icon'} />
                                                                }
                                                                className={'level2-accordion-summary'}
                                                                id="accordion-header"
                                                            >
                                                                <Typography
                                                                    className={'level2-accordion-summary-text'}
                                                                    title={titleLevel2}
                                                                >{titleLevel2}</Typography>
                                                            </AccordionSummary>
                                                            <AccordionDetails className={'level2-accordion-details'}>
                                                                <Grid container>
                                                                    {Object.keys(item).map((key) => {
                                                                        return (
                                                                            <Grid container item className={'item-row'}>
                                                                                <Grid
                                                                                    item
                                                                                    className={'item-row-title'}
                                                                                    xs={4}
                                                                                >
                                                                                    <Typography
                                                                                        variant="overline"
                                                                                        title={getLabel(
                                                                                            key,
                                                                                            fixedConfigFields,
                                                                                        )}
                                                                                    >
                                                                                        {getLabel(key, fixedConfigFields) +
                                                                                            ':'}
                                                                                    </Typography>
                                                                                </Grid>
                                                                                <Grid
                                                                                    item
                                                                                    className={'item-row-value'}
                                                                                    xs={8}
                                                                                >
                                                                                    <Typography
                                                                                        variant="overline"
                                                                                        maxHeight="inherit"
                                                                                    >
                                                                                        {getValue(
                                                                                            key,
                                                                                            item[key] as string,
                                                                                            fixedFields,
                                                                                        )}
                                                                                    </Typography>
                                                                                </Grid>
                                                                            </Grid>
                                                                        );
                                                                    })}
                                                                </Grid>
                                                            </AccordionDetails>
                                                        </Accordion>
                                                    );
                                                })}
                                        </Grid>
                                        {broadbandData.fixedcoverage.length > 10 ? (
                                            <Pagination
                                                className={'level1-pagination'}
                                                count={totalPagesFixed}
                                                page={pageFixed}
                                                onChange={(event, value) => handleChangePage(value, 'fixed')}
                                            />
                                        ) : null}
                                    </AccordionDetails>
                                </Accordion>
                            ) : null}
                            {broadbandData.mobilecoverage &&broadbandData.mobilecoverage.length > 0 ? (
                                <Accordion style={{ width: '100%' }} className={'level1-accordion'}>
                                    <AccordionSummary
                                        expandIcon={<ExpandMoreIcon className={'level1-expand-icon'} />}
                                        className={'accordion-sum level1 level1-accordion-summary'}
                                        id="accordion-header"
                                    >
                                        <Typography
                                            className={'level1-accordion-summary-text'}
                                        >{`${config.mobileData.label}: ${broadbandData.mobilecoverage.length} бр.`}</Typography>
                                    </AccordionSummary>
                                    <AccordionDetails className={'level1-accordion-details'}>
                                        <Grid item xs={12}>
                                            {broadbandData.mobilecoverage
                                                .slice(pageMobile * PAGE_SIZE - PAGE_SIZE, pageMobile * PAGE_SIZE)
                                                .map((item) => {
                                                    var titleLevel2 = `${item.networkoperatorname
                                                                            ? item.networkoperatorname + ' - '
                                                                            : ''}${config.mobileData.formatString.replace(
                                                                        '{value}',
                                                                        getValue(
                                                                            'maxuploadspeed',
                                                                            item['maxuploadspeed'] as string,
                                                                            mobileFields,
                                                                        ),
                                                                    )}`;
                                                    return (
                                                        <Accordion className={'level2-accordion'}>
                                                            <AccordionSummary
                                                                expandIcon={
                                                                    <ExpandMoreIcon className={'level2-expand-icon'} />
                                                                }
                                                                className={'level2-accordion-summary'}
                                                                id="accordion-header"
                                                            >
                                                                <Typography
                                                                    className={'level2-accordion-summary-text'}
                                                                    title={titleLevel2}
                                                                >
                                                                    {titleLevel2}
                                                                </Typography>
                                                            </AccordionSummary>
                                                            <AccordionDetails className={'level2-accordion-details'}>
                                                                <Grid container>
                                                                    {Object.keys(item).map((key) => {
                                                                        return (
                                                                            <Grid container item className={'item-row'}>
                                                                                <Grid
                                                                                    item
                                                                                    className={'item-row-title'}
                                                                                    xs={4}
                                                                                >
                                                                                    <Typography
                                                                                        variant="overline"
                                                                                        title={`${getLabel(
                                                                                            key,
                                                                                            mobileConfigFields,
                                                                                        )}`}
                                                                                    >{`${getLabel(
                                                                                        key,
                                                                                        mobileConfigFields,
                                                                                    )}:`}</Typography>
                                                                                </Grid>
                                                                                <Grid
                                                                                    item
                                                                                    className={'item-row-value'}
                                                                                    xs={8}
                                                                                >
                                                                                    <Typography
                                                                                        variant="overline"
                                                                                        maxHeight="inherit"
                                                                                    >
                                                                                        {getValue(
                                                                                            key,
                                                                                            item[key] as string,
                                                                                            mobileFields,
                                                                                        )}
                                                                                    </Typography>
                                                                                </Grid>
                                                                            </Grid>
                                                                        );
                                                                    })}
                                                                </Grid>
                                                            </AccordionDetails>
                                                        </Accordion>
                                                    );
                                                })}
                                        </Grid>
                                        {broadbandData.mobilecoverage.length > 10 ? (
                                            <Pagination
                                                className={'level1-pagination'}
                                                count={totalPagesMobile}
                                                page={pageMobile}
                                                onChange={(event, value) => handleChangePage(value, 'mobile')}
                                            />
                                        ) : null}
                                    </AccordionDetails>
                                </Accordion>
                            ) : null}
                        </Grid>
                    ) : <Grid item xs={12} style={{ textAlign: 'center', padding: '20px' }}><Typography className={'text'}>{config.notFoundLabel || 'No results found'}</Typography></Grid> : null}

                    {/* <Grid item xs={12} alignItems={'center'} justifyContent={ "end" } style={{ display: 'flex' }}>
            <Button variant="contained" onClick={handleCloseButton} style={{ minWidth: '150px', marginRight: '5px', flex: 1 }}>
                {config.buttons.cancel.label}
            </Button>
            <Button variant="contained" onClick={handleSubmit} style={{ minWidth: '150px', marginLeft: '5px', flex: 1 }}>
                {config.buttons.save.label}
            </Button>
            </Grid> */}
                </Grid>
            </Box>
            {openInfo && configuration ? (
            <Box className={'content-panel'} style={{ height: '100%', padding: '0', maxWidth: '100%',  margin: '0', maxHeight: '100%', position: 'relative' }}>
             {configuration?<Grid style={{ backgroundColor: '#015b94', width:' 100%', display: 'flex', alignItems:'center', flex: 1 }} className={'system-info-header'}>
                <Typography component={'p'} textAlign={'center'} style={{ color: 'white' }} >
                   {configuration?.title}
                </Typography>
                    <IconButton data-testid={`iconButton-close-box`}style={{ position: 'absolute', top: '5px', right: '5px'}} onClick={()=> setOpenInfo(false)}>
                        <CloseIcon style={{ color: 'white' }}/>
                    </IconButton>
            </Grid>
            :null}
            <div style={{ display: 'flex', width: '100%' }} dangerouslySetInnerHTML={{ __html: externalHTMLContent }} />
        </Box>) : null}
        </Box>
    );
};

export default BroadbandPanel;
