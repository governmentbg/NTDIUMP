import { Grid, TextField, Typography, Tabs, Tab, IconButton, Box } from '@mui/material';
import React, { useEffect } from 'react';
import MapDrawTab from './MapDrawTab';
import TabPanel from '../Panels/OrganizationEditor/ResponibilityZoneSection/TabPanel';
import CoordinatesSelectionTab from './CoordinatesSelectionTab';
import * as geometryEngineAsync from '@arcgis/core/geometry/geometryEngineAsync';
import { CustomTooltip } from '../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/Base/components/Widgets/CustomMaterialTooltip';
import UrlHelper from '../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/Base/helpers/UrlHelper';
import { addFeatures, clearSelection, zoomToGraphic } from '../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/ActionsController/Actions';
import { appConfig } from '../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/Base/configs/appConfig';
import { ISymbolSet } from '../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/Base/interfaces/reducers/IAppConfig';
import ActionsController from '../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/ActionsController/ActionsController';

interface IResponsibilityZoneConfig {
    config: any;
    geometry: any;
    setGeometry: Function;
    locationDescription: string;
    setLocationDescription: Function;
}

type Props = IResponsibilityZoneConfig;
const GeometrySelect = (props: Props) => {
    const [selectedTab, setSelectedTab] = React.useState(0);
    
    const handleSelectTab = (event: React.SyntheticEvent, newValue: number) => {
        setSelectedTab(newValue);
    };
  
    const clickZoom=(geometry: any)=>{
        if(!geometry.type) {
            geometry.type = "esriGeometryPolygon"
        }
        zoomToGraphic({geometry: geometry} as any, ActionsController.appMap);
    }
    const clickMark=(geometry: any)=>{
        const featureSymbol = appConfig.data.symbolGallery["cyanSymbolSet"]
        if(!geometry.type) {
            geometry.type = "esriGeometryPolygon"
        }
        addFeatures([{attributes: {}, geometry: geometry }] as any, ActionsController.appMap, featureSymbol as ISymbolSet, undefined);
    }
    const clickClear=()=>{
        props.setGeometry(null)
        clearSelection(ActionsController.appMap.mapView, undefined);
    }
    return (
        <Grid container spacing={2}>
         
            {props.geometry?
             <Grid container item xs={12} spacing={1} >
                <Box className={'eit-btns'} style={{ width: '100%', display: 'flex', justifyContent: 'center', gap: '16px', paddingBottom: '8px'}}>
                    <CustomTooltip title={props.config.buttons.zoom.label}>
                        <IconButton className={"small-button primary"} data-testid={`zoom-button`} onClick={() => clickZoom(props.geometry)}>
                            <img
                                src={UrlHelper.getUrlPath(
                                    props.config.buttons.zoom.iconUrl as any,
                                    window.configUrl,
                                )}
                            />
                        </IconButton>
                    </CustomTooltip>
                    <CustomTooltip title={props.config.buttons.mark.label}>
                        <IconButton className={"small-button primary"} data-testid={`mark-button`} onClick={() => clickMark(props.geometry)}>
                            <img
                                src={UrlHelper.getUrlPath(
                                    props.config.buttons.mark.iconUrl as any,
                                    window.configUrl,
                                )}
                            />
                        </IconButton>
                    </CustomTooltip>
                    <CustomTooltip title={props.config.buttons.clear.label}>
                        <IconButton className={"small-button primary"} data-testid={`clear-button`} onClick={() => clickClear()}>
                            <img
                                src={UrlHelper.getUrlPath(
                                    props.config.buttons.clear.iconUrl as any,
                                    window.configUrl,
                                )}
                            />
                        </IconButton>
                    </CustomTooltip>
                </Box>
            </Grid>:    <Grid container item xs={12} spacing={1} className={'coord-picker'}>
                <Grid item xs={12}>
                    <Typography className={'text-highlight'}>
                        {props.config.label}
                    </Typography>
                </Grid>
                <Grid item xs={12}>
                    <Tabs value={selectedTab} onChange={handleSelectTab} className={'tabs-container'}>
                        <Tab className={'tab-text'} label={<Typography className={'text-highlight'}>{props.config.mapDraw.label || ''}</Typography>} />
                        <Tab className={'tab-text'} label={<Typography className={'text-highlight'}>{props.config.coordinates.label || ""}</Typography>} />
                    </Tabs>
                </Grid>
                <TabPanel value={selectedTab} index={0}>
                    <MapDrawTab mapDraw={props.config.mapDraw} buttonPath={props.config.mapDraw.buttonPath} />
                </TabPanel>
                <TabPanel value={selectedTab} index={1}>
                    <CoordinatesSelectionTab type='polygon' coordinatesConfig={props.config.coordinates} setGeometry={props.setGeometry} locationDescription={props.locationDescription} setLocationDescription={props.setLocationDescription} />
                </TabPanel>
            </Grid>
            }
        </Grid>
    );
};

export default GeometrySelect;