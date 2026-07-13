import { Grid, TextField, Typography, Tabs, Tab, IconButton, Box } from '@mui/material';
import { IResponsibilityZoneSection } from '../IOrganizationEditor';
import React, { useEffect } from 'react';
import MapDrawTab from './MapDrawTab';
import TabPanel from './TabPanel';
import CoordinatesSelectionTab from './CoordinatesSelectionTab';
import SearchField from './SearchFieldMun';
import { IGroupedOptions } from './SearchFieldMun';
import * as geometryEngineAsync from '@arcgis/core/geometry/geometryEngineAsync';
import { CustomTooltip } from '../../../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/Base/components/Widgets/CustomMaterialTooltip';
import UrlHelper from '../../../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/Base/helpers/UrlHelper';
import { addFeatures, clearSelection, zoomToGraphic } from '../../../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/ActionsController/Actions';
import { appConfig } from '../../../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/Base/configs/appConfig';
import { ISymbolSet } from '../../../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/Base/interfaces/reducers/IAppConfig';
import ActionsController from '../../../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/ActionsController/ActionsController';

interface IResponsibilityZoneConfig {
    responsibilityZoneConfig: IResponsibilityZoneSection;
    geometry: any;
    setGeometry: Function;
    zoneDescription: any;
    setZoneDescription: Function;
}

type Props = IResponsibilityZoneConfig;
const ResponibilityZone = (props: Props) => {
    const [selectedTab, setSelectedTab] = React.useState(0);
    const [selectedChips, setSelectedChips] = React.useState([] as Array<IGroupedOptions>)
    const handleSelectTab = (event: React.SyntheticEvent, newValue: number) => {
        setSelectedTab(newValue);
    };
    useEffect(() => {
        console.log(props.responsibilityZoneConfig);
    }, []);
    const setGeometry = (tabs: Array<IGroupedOptions>) => {
        setSelectedChips(tabs)
        geometryEngineAsync.union(tabs.filter(x=>x.geometry).map(x=>x.geometry)).then(result=>{
            props.setGeometry(result)
        })
    }
    const clickZoom=(geometry: any)=>{
        if(!geometry.type) {
            geometry.type = "esriGeometryPolygon"
        }
        zoomToGraphic({geometry: geometry} as any, ActionsController.appMap);
    }
    const clickMark=(geometry: any)=>{
        const featureSymbol = appConfig.data.symbolGallery["cyanSymbolSet"]
        if(!geometry.type || geometry.type === "esriGeometryPolygon") {
            geometry.type = "polygon"
        }
        addFeatures([{attributes: {}, geometry: geometry }] as any, ActionsController.appMap, featureSymbol as ISymbolSet, undefined);
    }
    const clickClear=()=>{
        props.setGeometry(null)
        setSelectedChips([])
        clearSelection(ActionsController.appMap.mapView, undefined);
    }
    return (
        <Grid container spacing={2}>
            {props.responsibilityZoneConfig.fields['zonedescription']?
             <Grid item xs={12}>
                 <TextField
                    className={props.responsibilityZoneConfig.fields['zonedescription'].multiline ? 'textFieldMultilineCreatePanel' : 'textFieldCreatePanel'}
                    label={props.responsibilityZoneConfig.fields['zonedescription'].label}
                    fullWidth
                    InputLabelProps={{ className: 'labelCreatePanel' }}
                    data-testid={`createOrganization-zoneDescription`}
                    inputProps={{'data-testid':`createOrganization-textInput-zoneDescription` }}
                    id={`text-input-zoneDescription`}
                    value={props.zoneDescription || ''}
                    onChange={(event) => props.setZoneDescription(event.target.value)}
                    multiline={props.responsibilityZoneConfig.fields['zonedescription'].multiline ? true : false}
                    rows={props.responsibilityZoneConfig.fields['zonedescription'].multiline || 1}
                />
            </Grid>: null}
            {props.geometry && !selectedChips.length? null: 
            <Grid item xs={12}>
                <SearchField
                    field={props.responsibilityZoneConfig.fields['munSearch'] as any}
                    selectedTabs={selectedChips}
                    setSelectedTabs={setGeometry}
                />
             </Grid> }
             {!selectedChips.length?
              <Grid container item xs={12} spacing={1} className={'coord-picker'}>
                <Grid item xs={12}>
                    <Typography className={'text-highlight'}>
                        {props.responsibilityZoneConfig.locationPicker.label}
                    </Typography>
                </Grid>
                <Grid item xs={12}>
                    <Tabs value={selectedTab} onChange={handleSelectTab} className={'tabs-container'}>
                        <Tab className={'tab-text'} label={<Typography className={'text-highlight'}>{props.responsibilityZoneConfig.locationPicker.mapDraw.label || ''}</Typography>} />
                        <Tab className={'tab-text'} label={<Typography className={'text-highlight'}>{props.responsibilityZoneConfig.locationPicker.coordinates.label || ""}</Typography>} />
                    </Tabs>
                </Grid>
                <TabPanel value={selectedTab} index={0}>
                    <MapDrawTab mapDraw={props.responsibilityZoneConfig.locationPicker.mapDraw} />
                </TabPanel>
                <TabPanel value={selectedTab} index={1}>
                    <CoordinatesSelectionTab type='polygon' coordinatesConfig={props.responsibilityZoneConfig.locationPicker.coordinates} />
                </TabPanel>
            </Grid> : null}
            {props.geometry?
             <Grid container item xs={12} spacing={1} >
                <Box className={'eit-btns'} style={{ width: '100%', display: 'flex', justifyContent: 'center', gap: '16px', paddingBottom: '8px'}}>
                    <CustomTooltip title={props.responsibilityZoneConfig.buttons.zoom.label}>
                        <IconButton className={"small-button primary"} onClick={() => clickZoom(props.geometry)}>
                            <img
                                src={UrlHelper.getUrlPath(
                                    props.responsibilityZoneConfig.buttons.zoom.iconUrl as any,
                                    window.configUrl,
                                )}
                            />
                        </IconButton>
                    </CustomTooltip>
                    <CustomTooltip title={props.responsibilityZoneConfig.buttons.mark.label}>
                        <IconButton className={"small-button primary"} onClick={() => clickMark(props.geometry)}>
                            <img
                                src={UrlHelper.getUrlPath(
                                    props.responsibilityZoneConfig.buttons.mark.iconUrl as any,
                                    window.configUrl,
                                )}
                            />
                        </IconButton>
                    </CustomTooltip>
                    <CustomTooltip title={props.responsibilityZoneConfig.buttons.clear.label}>
                        <IconButton className={"small-button primary"} onClick={() => clickClear()}>
                            <img
                                src={UrlHelper.getUrlPath(
                                    props.responsibilityZoneConfig.buttons.clear.iconUrl as any,
                                    window.configUrl,
                                )}
                            />
                        </IconButton>
                    </CustomTooltip>
                </Box>
            </Grid>: null
            }
        </Grid>
    );
};

export default ResponibilityZone;