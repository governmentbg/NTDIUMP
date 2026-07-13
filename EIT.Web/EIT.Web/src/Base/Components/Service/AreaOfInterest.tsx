import { Autocomplete, Box, Button, Grid, Typography, Checkbox, IconButton } from '@mui/material';
import React, { useEffect } from 'react';
import {
    IUrlInfo,
    SourceActivityEnumNEW,
} from '../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/Base/interfaces/reducers/IAppConfig';
import {
    IOption
} from './Fields/TagSearch';
import { IApplicationInfoField, IAreaOfInterest, IAreaOfInterestField } from './IServicesConfig';
import ActionsController from '../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/ActionsController/ActionsController';
import EventsManager from '../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/ActionsController/EventsManager';
import axios from 'axios';
import UrlHelper from '../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/Base/helpers/UrlHelper';
import OptionsField from './Fields/OptionsField';
import SearchField from './Fields/SearchField';
import SearchIcon from '@mui/icons-material/Search';
import { Geometry } from '@arcgis/core/geometry';
import * as projection from '@arcgis/core/geometry/projection.js';
import { CustomTooltip } from '../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/Base/components/Widgets/CustomMaterialTooltip';
import { useAuth } from '../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/Context/AuthContext';
import { isMobile } from 'react-device-detect';

interface ParentProps {}

interface OwnProps {
    areaOfInterest: IAreaOfInterest;
    serviceKey: string;
    serviceObject?: any;
    setVectorDataSelected?: (value: boolean) => void;
    setInfrastructureTypesChanged?: (key: string, value: boolean) => void;
    vectorDataSelected?: boolean;
}

type Props = OwnProps & ParentProps;
const AreaOfInterest = (props: Props) => {
    const [organizationType, setOrganizationType] = React.useState(0);
    const [geometry, setGeometry] = React.useState(null as null | Geometry);
    const [generateShape, setGenerateShape] = React.useState(false);
    const [searchValue, setSearchValue] = React.useState<IOption | null>(null);
    const [area, setArea] = React.useState(0);
    const { isAuthenticated } = useAuth();
    useEffect(() => {
        EventsManager.on(`getFeatures_${props.serviceKey}`, (data) => {
            const payload = data[0];
            const feature = payload[0].features[0];
            let geometry = {};
            switch (feature.geometry.type) {
                case 'point' || 'esriGeometryPoint':
                    geometry = {
                        spatialReference: feature.geometry.spatialReference,
                        x: feature.geometry.x,
                        y: feature.geometry.y,
                        type: 'point',
                    };
                    handleSearchEverywhere(undefined, geometry);

                    break;
                case 'polyline' || 'esriGeometryPolyline':
                    geometry = {
                        spatialReference: feature.geometry.spatialReference,
                        paths: feature.geometry.paths,
                        type: 'polyline',
                    };
                    handleSearchEverywhere(undefined, geometry);

                    break;
                case 'polygon' || 'esriGeometryPolygon':
                    geometry = {
                        spatialReference: feature.geometry.spatialReference,
                        rings: feature.geometry.rings,
                        type: 'polygon',
                    };
                    handleSearchEverywhere(undefined, geometry as Geometry);

                    break;
                default:
                    console.error('Unsupported geometry type:', feature.geometry.type);
                    return;
            }
        });

        if (props.serviceObject) {
            setGenerateShape(props.serviceObject?.vectorDataSelected || false);
        }

        if (props.serviceObject && props.serviceObject.spatialRange) {
            setGeometry(props.serviceObject.spatialRange);
            setArea(props.serviceObject.spatialRangeArea);
        } else {
            setGeometry(null);
            setArea(0);
        }
    }, []);

    useEffect(() => {
        if (props.serviceObject && props.serviceObject.spatialRange) {
            setGeometry(props.serviceObject.spatialRange);
            setArea(props.serviceObject.spatialRangeArea);
        
        } else {
            setGeometry(null);
            setArea(0);
        }
        if (props.serviceObject) {
            setGenerateShape(props.serviceObject.vectorDataSelected || false);
        }
    }, [props.serviceObject]);

    const handleClick = (event: React.MouseEvent<HTMLButtonElement>, buttonKey: string) => {
        ActionsController.trigger({
            activity: SourceActivityEnumNEW.BUTTON_CLICK,
            buttonPath: `servicesTab/${props.serviceKey}/${isMobile?'areaOfInterestMobile':'areaOfInterest'}/buttons/${buttonKey}`,
        });
    };

    const handleSearchEverywhere = (event?: React.MouseEvent<HTMLButtonElement>, geometry?: Geometry) => {
            const query = {
                name: searchValue? searchValue.id || '' : '',
                type: organizationType || null,
                geometry: geometry ? geometry : null,
            };

            ActionsController.trigger(
                {
                    activity: 'loadData',
                    activityID: isMobile?`${props.serviceKey}Mobile`: isAuthenticated?`${props.serviceKey}Auth`:`${props.serviceKey}`,
                },
                query,
            );
    };

    

    const handleChangeChecked = (event: React.ChangeEvent<HTMLInputElement>) => {
        if (props.setVectorDataSelected) {
            props.setVectorDataSelected(event.target.checked);
        }
    };
    const handleChangeInfrastructureTypes = (event: React.ChangeEvent<HTMLInputElement>, key: string) => {
        if (props.setInfrastructureTypesChanged) {
            props.setInfrastructureTypesChanged(key, event.target.checked);
        }
    };

    const getInfrastructureTypesChecked = (infrastructureTyps: { [key: string]: boolean }, key: string) => {
        var key = Object.keys(infrastructureTyps).find((typeKey) => typeKey == key) as string;
        if (key && infrastructureTyps[key] !== undefined) {
            return infrastructureTyps[key];
        } else {
            return false;
        }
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
    const getAreaLabel = (area: number): string => {
        return props.areaOfInterest.valueFormatString?.replace('{value}', formatDouble(getSqureKilometers(area), 2));
    };
    const triggerZoomToGeometry = (geometry: Geometry) => {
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
                activity: SourceActivityEnumNEW.BUTTON_CLICK,
                buttonPath: `servicesTab/${props.serviceKey}/areaOfInterest/buttons/zoomToGeometry`,
            },
            data,
        );
    };
    return (
        <Grid container spacing={3} style={{ display: 'block', flexDirection: 'column', alignItems: 'center', paddingTop: '20px' }}>
            <Grid item >
                <Typography className={'text'}>
                    {props.areaOfInterest.description}
                </Typography>
            </Grid>
            {props.areaOfInterest.fields ? (
                <Grid style={{ width: '100%', paddingLeft: '24px' }}>
                    {Object.keys(props.areaOfInterest.fields).map((key) => {
                        const field = props.areaOfInterest.fields?.[key] as IAreaOfInterestField;
                        return (
                            <Grid item key={key} spacing={2} style={{ marginBottom: '10px', width: '100%', paddingTop: '16px' }}>
                                {/* <Typography>{field.label}</Typography> */}
                                {field.type === 'domainSelect' ? (
                                    <OptionsField
                                        fieldInfo={field}
                                        style={{ width: '100%'}}
                                        onChange={(value) => {
                                            setOrganizationType(value);
                                        }}
                                    />
                                ) : (
                                    <SearchField
                                        field={field as any}
                                        adminService={props.areaOfInterest.adminServiceSearch}
                                        setSearchValue={setSearchValue}
                                        organizationType={organizationType}
                                        searchUrl={props.areaOfInterest.apiUrl}
                                        value={searchValue}
                                        onChange={(value) => {
                                            setSearchValue(value);
                                        }}
                                        style={{ width: '100%' }}
                                    />
                                )}
                            </Grid>
                        );
                    })}
                    {props.areaOfInterest.searchButton ? (
                        <Grid
                            item
                            style={{
                                marginBottom: '2px',
                                marginTop: '24px',
                                width: '100%',
                                display: 'flex',
                                justifyContent: 'center',
                            }}
                        >
                            <Button
                                // key={key}
                                variant="contained"
                                className={'submit-button'} 
                                style={{ height: '35px', width: '230px' }}
                                onClick={(event) => {
                                    handleSearchEverywhere(event, undefined);
                                }}
                            >
                                {props.areaOfInterest.searchButton.label}
                            </Button>
                        </Grid>
                    ) : null}
                </Grid>
            ) : null}
            <Grid item container className={'group-container'}>
                {Object.keys(props.areaOfInterest.buttons).map((key) => {
                    const button = props.areaOfInterest.buttons[key];
                    const iconUrl = UrlHelper.getUrlPath(button.iconUrl, window.configUrl);
                    return ( <CustomTooltip title={button.label}>
                        <IconButton
                            key={key}
                            className={'grouped-button'}
                            onClick={(event) => {
                                handleClick(event, key);
                            }}
                        >
                            {<img src={iconUrl} />}
                            
                        </IconButton>
                    </CustomTooltip>
                        
                    );
                })}
            </Grid>
            <Grid item xs={12} spacing={1} style={{ display: 'flex', flexDirection: 'row', alignItems: 'center' }} className={'area-group'}>
                <Typography className={'text-highlight'}>
                    {getAreaLabel(area)}
                </Typography>
                {props.areaOfInterest.zoomToGeometry && geometry && area ? (
                    <IconButton
                        className={'regular-btn'}
                        onClick={() => {
                            triggerZoomToGeometry(geometry);
                        }}
                    >
                        <img
                            src={UrlHelper.getUrlPath(
                                props.areaOfInterest.zoomToGeometry.iconUrl as IUrlInfo,
                                window.configUrl,
                            )}
                        />
                    </IconButton>
                ) : null}
            </Grid>
            {props.areaOfInterest.maxRange && area > props.areaOfInterest.maxRange ? 
            <Grid item xs={12} spacing={1} style={{ display: 'flex', flexDirection: 'row', alignItems: 'center' }} className={'area-group'}>
                <Typography className={'text-highlight red'}>
                    {props.areaOfInterest.maxRangeMessage}
                </Typography>
            </Grid>: null}
            {props.areaOfInterest.infrastructureTypes && props.areaOfInterest.infrastructureTypesLabel ? (
                <>
                    <Grid item xs={12} spacing={1} style={{ paddingTop: '0px' }}>
                        <Typography fontSize="15px" marginTop="10px" marginBottom="10px">
                            {props.areaOfInterest.infrastructureTypesLabel}
                        </Typography>
                    </Grid>
                    <Grid container item xs={12} spacing={1} style={{ paddingTop: '0px' }}>
                        {Object.keys(props.areaOfInterest.infrastructureTypes).map((key) => {
                            return (
                                <Grid item xs={5} style={{ display: 'flex', alignItems: 'center' }} key={key}>
                                    <Checkbox
                                        onChange={(event) => {
                                            handleChangeInfrastructureTypes(event, key);
                                        }}
                                        checked={getInfrastructureTypesChecked(
                                            props.serviceObject?.infrastructureTypes || {},
                                            key,
                                        )}
                                        defaultChecked={false}
                                        size="small"
                                    />
                                    <Typography fontSize="15px">
                                        {props.areaOfInterest.infrastructureTypes[key].label}
                                    </Typography>
                                </Grid>
                            );
                        })}
                    </Grid>
                </>
            ) : null}
            {props.areaOfInterest.checkBoxLabel ? (
                <Grid item xs={12} spacing={1} style={{ display: 'flex', flexDirection: 'row', alignItems: 'center' }}>
                    <Checkbox
                        onChange={(event) => {
                            handleChangeChecked(event);
                        }}
                        checked={generateShape}
                        defaultChecked={false}
                        size="small"
                    />
                    <Typography className={'text'}>{props.areaOfInterest.checkBoxLabel}</Typography>
                </Grid>
            ) : null}
        </Grid>
    );
};

export default AreaOfInterest;
