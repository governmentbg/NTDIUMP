import {
    Accordion,
    AccordionDetails,
    AccordionSummary,
    Button,
    Grid,
    Tab,
    Tabs,
    Typography,
    Box,
    IconButton,
    TextField,
} from '@mui/material';
import React, { useEffect } from 'react';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import {
    ICreateOrganizationProps,
    IHyperlink,
    IOrganizationData,
    IResponsibilityZoneSection,
} from './IOrganizationEditor';
import ResponibilityZone from './ResponibilityZoneSection/ResponsibilityZone';
import { renderField, renderSubSection } from './Renderer';
import EventsManager from '../../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/ActionsController/EventsManager';
import UrlHelper from '../../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/Base/helpers/UrlHelper';
import ActionsController from '../../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/ActionsController/ActionsController';
import {
    IUrlInfo,
    SourceActivityEnumNEW,
} from '../../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/Base/interfaces/reducers/IAppConfig';
import CoordinatesSelectionTab from './ResponibilityZoneSection/CoordinatesSelectionTab';
import MapDrawTab from './ResponibilityZoneSection/MapDrawTab';
import TabPanel from './ResponibilityZoneSection/TabPanel';
import NetworkOperatorType from './NetworkOperatorType';
import { Geometry, Polygon } from '@arcgis/core/geometry';
import { buffer } from '@arcgis/core/geometry/geometryEngineAsync';
import * as geometryEngine from '@arcgis/core/geometry/geometryEngine';
import { CustomTooltip } from '../../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/Base/components/Widgets/CustomMaterialTooltip';
import { addFeatures, zoomToGraphic } from '../../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/ActionsController/Actions';
import { appConfig } from '../../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/Base/configs/appConfig';
import { useAuth } from '../../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/Context/AuthContext';

interface ParentProps {
    organizationConfig: ICreateOrganizationProps;
}

interface IOrganizationDataErrors {
    [key: string]: {
        error: boolean;
        message?: string;
    };
}
type Props =  ParentProps;

const CreateOrganization = (props: Props) => {
    const [organizationData, setOrganizationData] = React.useState({ origin: 'Bulgarian', statusid: "-1", typeid: "-1" } as IOrganizationData);
    const [organizationDataErrors, setOrganizationDataErrors] = React.useState({} as IOrganizationDataErrors);
    const [hyperlinks, setHyperlinks] = React.useState<IHyperlink[]>([]);
    const [emptyFieldsMessage, setEmptyFieldsMessage] = React.useState<string>('');
    const [editorMode, setEditorMode] = React.useState<string>('create');
    const [hasZone, setHasZone] = React.useState<boolean>(false);

    const { hasRole } = useAuth();
    useEffect(() => {
        EventsManager.on('setOrganizationEditor', (data) => {
            setOrganizationDataErrors({});
            setEmptyFieldsMessage('')
            if (!data.features.length && data.editorMode) {
                setEditorMode(data.editorMode);
                return;
            }

            if (data && data.features && data.features.length > 0 && data.editorMode) {
                setEditorMode(data.editorMode);
                if(data.features[0] && data.features[0]['attributes']){
                    const featureAttrs = {...data.features[0]['attributes'] as any}
                    if(featureAttrs['foreignidentificationcode']){
                        featureAttrs['identificationcode'] = featureAttrs['foreignidentificationcode']
                    }
                    if(featureAttrs['zone']){
                        setHasZone(true);
                    }
                    if(!featureAttrs['statusdescription']){
                        featureAttrs['statusdescription'] = '';
                    }
                    setOrganizationData(featureAttrs);
                    setHyperlinks(featureAttrs.hyperlinks || []);
                }
              
            }
        });

        EventsManager.on('setResponsibilityZoneGeometry', (data) => {
            const payload = data[0];
            const geometry = payload[0].features[0].geometry;
            // if(!geometry.spatialReference.isWebMercator){
            //     projection.load().then(()=>{
            //         const geometryProjection = projection.project(geometry,  { wkid: 3857}) as Geometry;
            //         if(geometryProjection.type !== 'polygon'){
            //             createBuffer(geometryProjection, 50, 'meters').then((bufferedGeometry: Polygon)=>{
            //                 setOrganizationData((prevData) => ({
            //                     ...prevData,
            //                     zone: bufferedGeometry,
            //                 }));
            //             }).catch((err)=>{
            //                 console.error('Error creating buffer for responsibility zone:', err);
            //             });
            //             return;
            //         } else {
            //             setOrganizationData((prevData) => ({
            //                 ...prevData,
            //                 zone: geometryProjection,
            //             }));
            //         }
            //     });
            //     return;
            // }
            if(geometry.type !== 'polygon'){
                createBuffer(geometry, 50, 'meters').then((bufferedGeometry: Polygon)=>{
                    var simpleGeometry = geometryEngine.simplify(bufferedGeometry) as Polygon;
                    setOrganizationData((prevData) => ({
                        ...prevData,
                        zone: simpleGeometry,
                    }));
                }).catch((err)=>{
                    console.error('Error creating buffer for responsibility zone:', err);
                });
                return;
            }
            var simpleGeometry = geometryEngine.simplify(geometry) as Polygon;
            setOrganizationData((prevData) => ({
                ...prevData,
                zone: simpleGeometry,
            }));
        });

        EventsManager.on('setOrganizationZoneGeometry', (data) => {
            const payload = data[0];
            const geometry = payload[0].features[0].geometry;
            setOrganizationData((prevData) => ({
                ...prevData,
                locationpoint: geometry,
            }));
        });

        EventsManager.on('setLocationPointCoordinates', (data) => {
            const feature = data[0];
            const geometry = feature.geometry;
            setOrganizationData((prevData) => ({
                ...prevData,
                locationpoint: geometry,
            }));
        });

        EventsManager.on('setResponsibilityZoneCoordinates', (data) => {
            const feature = data[0];
            const geometry = feature.geometry;
            var simpleGeometry = geometryEngine.simplify(geometry) as Polygon;
            setOrganizationData((prevData) => ({
                ...prevData,
                zone: simpleGeometry,
            }));
        });

        Object.keys(props.organizationConfig.organizationSection.fields).map((key) => {
            if(key === 'statusid'){
                setOrganizationData((prevData) => ({
                    ...prevData,
                    [key]: "-1",
                }));
            } else {
                setOrganizationData((prevData) => ({
                    ...prevData,
                    [key]: '',
                }));
            }
        });
    }, []);

    
    useEffect(() => {
        console.log(organizationDataErrors);
    }, [organizationDataErrors]);

    const createBuffer = (geometry: Geometry,   distance: number | number[], unit: number | __esri.LinearUnits, unionResults?: boolean) => {
        return new Promise((resolve, reject) => {
            buffer(geometry, distance, unit, unionResults)
                .then((res) => {
                    resolve(res as Polygon);
                })
                .catch((err) => {
                    reject(err);
                });
            });
    }

    const handleClick = (event: React.MouseEvent<HTMLButtonElement>, key: string) => {
        if (key !== 'cancelButton') {
            if (validateOrganizationData(organizationData)) {
                if(!validateEmailAndWebsite(organizationData)){
                    return;
                }
                const updatedOrganizationData = {
                    ...organizationData,
                    hyperlinks: hyperlinks,
                };
                ActionsController.trigger(
                    {
                        activity: SourceActivityEnumNEW.BUTTON_CLICK,
                        buttonPath: `createOrganizationTab/${key}`,
                    },
                    [{ features: [updatedOrganizationData] }],
                );
                setEmptyFieldsMessage('')
            } else {
                setEmptyFieldsMessage(props.organizationConfig.requiredMessage);
            }
        } else {
            ActionsController.trigger({
                activity: SourceActivityEnumNEW.BUTTON_CLICK,
                buttonPath: `createOrganizationTab/${key}`,
            });
        }
    };

    const validateEmail = (email: string) => {
        // const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        const emailRegex = /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9-]+(?:\.[a-zA-Z0-9-]+)*$/;
        return emailRegex.test(email);
    };

    const validateWebsite = (website: string) => {
        const websiteRegex = /^(https?:\/\/)?([a-zA-Z0-9-]+\.)+[a-zA-Z]{2,}(:\d+)?(\/[^\s]*)?$/;

        return websiteRegex.test(website);
    };
    const validateEmailAndWebsite = (organizationData: IOrganizationData) => {
        let valid = true;
        let errorEmail = false;
        let errorWebsite = false;
        if (organizationData.email && !validateEmail(organizationData.email)) {
            errorEmail= true;
            valid = false;
            setEmptyFieldsMessage(props.organizationConfig.emailErrorMessage);
        } else {
              errorEmail= false;
        }
        if (organizationData.website && !validateWebsite(organizationData.website)) {
            errorWebsite = true;
            valid = false;
            setEmptyFieldsMessage(props.organizationConfig.websiteErrorMessage);
        } else {
            errorWebsite = false;
        }
        setOrganizationDataErrors((prevData) => ({
            ...prevData,
            website: { error: errorWebsite },
            email: { error: errorEmail },
        }));
        return valid;
    };
    const validateOrganizationData = (organizationData: IOrganizationData) => {
        let valid = true;
        const newDataError = {...organizationDataErrors};
        Object.keys(organizationData).map((key) => {
            if (organizationData[key] === '' || organizationData[key] === "-1" || organizationData[key] === -1) {
                if ((key == 'identificationcode' && organizationData['origin'] == 'Foreign') || key == 'regix' || key == 'zonedescription' || key == 'countrycode' || key == 'operatorType' || key == 'website') {
                    newDataError[key] = { error: false };
                } else {
                   newDataError[key] = { error: true };
                   valid = false;
                }
                // setOrganizationDataErrors((prevData) => ({
                //     ...prevData,
                //     [key]: { error: !valid },
                // }));
                return;
            } else {
                newDataError[key] = { error: false };
            }
        });
        setOrganizationDataErrors(newDataError)
        return valid;
    };

    const [selectedTab, setSelectedTab] = React.useState(0);

    const handleSelectTab = (event: React.SyntheticEvent, newValue: number) => {
        setSelectedTab(newValue);
    };

    const handleOnChange = (value: string, key: string) => {
        setOrganizationData({ ...organizationData, [key]: value });
    };

    const clickZoom=(geometry: any)=>{
        var newGeom=  {...geometry} as any;
        if(!newGeom.type) {
            newGeom.type = "polygon"
        }
        zoomToGraphic({geometry: newGeom} as any, ActionsController.appMap);
    }

    const clickMark=(geometry: any)=>{
        const featureSymbol = appConfig.data.symbolGallery["cyanSymbolSet"]
         var newGeom=  {...geometry} as any;
        if(!newGeom.type) {
            newGeom.type = "polygon"
        }
        addFeatures([{attributes: {}, geometry: newGeom }] as any, ActionsController.appMap, featureSymbol as any, undefined);
    }

    return (
        <Box className={'content-panel'}>
            {/* {loading ? (
            <Loader size="60px" />
        ) : null} */}
            <Grid container spacing={2}>
                <Grid item xs={12} style={{ textAlign: 'center', position: 'relative' }}>
                    <Typography className={'panel-title'}>
                        {editorMode == 'create'
                            ? props.organizationConfig.createModeTitle
                            : props.organizationConfig.editModeTitle}
                    </Typography>
                    <IconButton
                        style={{ position: 'absolute', top: '0px', right: '0px', marginTop: '8px' }}
                        onClick={(event) => handleClick(event, 'cancelButton')}
                    >
                        <img
                            style={{ height: '25px' }}
                            src={UrlHelper.getUrlPath(
                                props.organizationConfig.buttons['cancelButton'].iconUrl as IUrlInfo,
                                window.configUrl,
                            )}
                        />
                    </IconButton>
                </Grid>
                <Grid item xs={12} className={'accordion-container'}>
                    <Accordion defaultExpanded={true} className={'level2-accordion'}>
                        <AccordionSummary
                            expandIcon={<ExpandMoreIcon />}
                            aria-controls="panel1-content"
                            id="panel1-header"
                            className={'level2-accordion-summary'}
                        >
                            <Typography component="span" className={'level2-accordion-summary-text'}>
                                {props.organizationConfig.organizationSection.label}
                            </Typography>
                        </AccordionSummary>
                        <AccordionDetails className={'level2-accordion-details'}>
                            <Grid container spacing={2}>
                                <Grid container item xs={12} spacing={1}>
                                    {Object.keys(props.organizationConfig.organizationSection.fields).map((key) => {
                                        const field = props.organizationConfig.organizationSection.fields[key];
                                        let disabled = false;
                                        const isEditMode = editorMode === 'edit';
                                        const isType = key === 'typeid';
                                        const isStatus = key === 'statusid';
                                        const isIdentification = key === 'identificationcode';
                                        const hasIdentificationValue = (organizationData as any)[key];

                                        if (isEditMode && (isType || isStatus || (isIdentification && hasIdentificationValue))) {
                                            if (isType || (isIdentification && hasIdentificationValue)) {
                                                disabled = true;
                                            } else {
                                                disabled = !hasRole('EIT_Admin');
                                            }
                                        }

                                        if(key === 'regix'){
                                            if(organizationData['identificationcode'] && organizationData['typeid'] == 1)
                                             return renderField(
                                                field,
                                                key,
                                                organizationData['identificationcode'] as string,
                                                (value, fieldKey) => {},
                                                organizationDataErrors[key]
                                            );
                                        } else if (key === 'operatorType') { 
                                                if(organizationData['typeid'] == 1)
                                                return <NetworkOperatorType 
                                                    fiValue={organizationData['isphnlisted']}
                                                    esmValue={organizationData['isecnlisted']}
                                                    onChange={(value, fieldKey) => handleOnChange(value, fieldKey || key)}
                                                    errors = {organizationDataErrors[key]}
                                                    disabled = {disabled}
                                                    field = {field as any}
                                                />
                                        } else {
                                            return renderField(
                                                field,
                                                key,
                                                organizationData[key] as string,
                                                (value, fieldKey) => handleOnChange(value, fieldKey || key),
                                                organizationDataErrors[key],
                                                disabled,
                                                organizationData['origin'],
                                            );
                                        }})}
                                </Grid>

                                <Grid container item xs={12} spacing={1} className={'coord-picker'}>
                                    <Grid item xs={12}>
                                        <Typography className={'text-highlight'}>
                                            {props.organizationConfig.organizationSection.locationPicker.label}
                                        </Typography>
                                    </Grid>
                                    <Grid item xs={12}>
                                        <Tabs value={selectedTab} onChange={handleSelectTab} className={'tabs-container'}>
                                            <Tab
                                                className={'tab-text'}
                                                label={
                                                    <Typography className={'text-highlight'}>
                                                        {props.organizationConfig.organizationSection.locationPicker.mapDraw
                                                            .label || ''}
                                                    </Typography>
                                                }
                                            />
                                            <Tab
                                                className={'tab-text'}
                                                label={
                                                    <Typography className={'text-highlight'}>
                                                        {props.organizationConfig.organizationSection.locationPicker
                                                            .coordinates.label || ''}
                                                    </Typography>
                                                }
                                            />
                                        </Tabs>
                                    </Grid>
                                    <TabPanel value={selectedTab} index={0}>
                                        <MapDrawTab
                                            mapDraw={props.organizationConfig.organizationSection.locationPicker.mapDraw}
                                        />
                                    </TabPanel>
                                    <TabPanel value={selectedTab} index={1}>
                                        <CoordinatesSelectionTab
                                            coordinatesConfig={
                                                props.organizationConfig.organizationSection.locationPicker.coordinates
                                            }
                                            type="point"
                                        />
                                    </TabPanel>
                                </Grid>
                            </Grid>
                        </AccordionDetails>
                    </Accordion>
                </Grid>
                <Grid item xs={12} className={'accordion-container'}>
                    <Accordion defaultExpanded={true} className={'level2-accordion'}>
                        <AccordionSummary
                            expandIcon={<ExpandMoreIcon />}
                            aria-controls="panel2-content"
                            id="panel3-header"
                            className={'level2-accordion-summary'}
                        >
                            <Typography component="span" className={'level2-accordion-summary-text'}>
                                {props.organizationConfig.responsibilityZoneSection.label}
                            </Typography>
                        </AccordionSummary>
                        <AccordionDetails className={'level2-accordion-details'}>
                            {hasZone &&  editorMode != 'create' && !hasRole('EIT_Admin') ?
                            <Grid container item xs={12} spacing={1} >
                                {props.organizationConfig.responsibilityZoneSection.fields['zonedescription']?
                                <Grid item xs={12}>
                                    <TextField
                                        className={'textFieldCreatePanel'}
                                        label={props.organizationConfig.responsibilityZoneSection.fields['zonedescription'].label}
                                        fullWidth
                                        disabled
                                        InputLabelProps={{ className: 'labelCreatePanel' }}
                                        data-testid={`createOrganization-zoneDescription`}
                                        inputProps={{'data-testid':`createOrganization-textInput-zoneDescription` }}
                                        id={`text-input-zoneDescription`}
                                        value={organizationData['zonedescription'] || ''}
                                    />
                                </Grid>: null}
                                <Box className={'eit-btns'} style={{ width: '100%', display: 'flex', justifyContent: 'center', gap: '16px', paddingBottom: '8px'}}>
                                    <CustomTooltip title={(props.organizationConfig.responsibilityZoneSection as IResponsibilityZoneSection).buttons.zoom.label}>
                                        <IconButton className={"small-button primary"} onClick={() => clickZoom(organizationData['zone'])}>
                                            <img
                                                src={UrlHelper.getUrlPath(
                                                    (props.organizationConfig.responsibilityZoneSection as IResponsibilityZoneSection).buttons.zoom.iconUrl as any,
                                                    window.configUrl,
                                                )}
                                            />
                                        </IconButton>
                                    </CustomTooltip>
                                    <CustomTooltip title={(props.organizationConfig.responsibilityZoneSection as IResponsibilityZoneSection).buttons.mark.label}>
                                        <IconButton className={"small-button primary"} onClick={() => clickMark(organizationData['zone'])}>
                                            <img
                                                src={UrlHelper.getUrlPath(
                                                    (props.organizationConfig.responsibilityZoneSection as IResponsibilityZoneSection).buttons.mark.iconUrl as any,
                                                    window.configUrl,
                                                )}
                                            />
                                        </IconButton>
                                    </CustomTooltip>
                                </Box>
                            </Grid>: 
                            <ResponibilityZone
                                responsibilityZoneConfig={
                                    props.organizationConfig.responsibilityZoneSection as IResponsibilityZoneSection
                                }
                                geometry={organizationData['zone']}
                                zoneDescription={organizationData['zonedescription']}
                                setGeometry={(geom: any)=> setOrganizationData((prevData) => ({
                                    ...prevData,
                                    zone: geom,
                                }))}
                                setZoneDescription={(zonedescription: any)=> setOrganizationData((prevData) => ({
                                    ...prevData,
                                    zonedescription: zonedescription,
                                }))}
                            />}
                        </AccordionDetails>
                    </Accordion>
                </Grid>
                <Grid item xs={12} className={'accordion-container'}>
                    <Accordion defaultExpanded={true} className={'level2-accordion'}>
                        <AccordionSummary
                            expandIcon={<ExpandMoreIcon />}
                            aria-controls="panel3-content"
                            id="panel3-header"
                            className={'level2-accordion-summary'}
                        >
                            <Typography component="span" className={'level2-accordion-summary-text'}>
                                {props.organizationConfig.authorityPowersSection.label}
                            </Typography>
                        </AccordionSummary>
                        <AccordionDetails className={'level2-accordion-details'}>
                            <Grid container spacing={1}>
                                {Object.keys(props.organizationConfig.authorityPowersSection.subSection).map(
                                    (key, index) => {
                                        const subSection = props.organizationConfig.authorityPowersSection.subSection[key];
                                        return (
                                            <Grid item key={key} style={{ marginBottom: '10px', width: '100%' }}>
                                                {renderSubSection(subSection, index, hyperlinks, setHyperlinks)}
                                            </Grid>
                                        );
                                    },
                                )}
                            </Grid>
                        </AccordionDetails>
                    </Accordion>
                </Grid>
                <Grid item xs={12} alignItems={'center'} justifyContent={'center'}>
                    {emptyFieldsMessage ? (
                        <Typography className={'text-highlight red'}>{emptyFieldsMessage}</Typography>
                    ) : null}
                </Grid>
                <Grid item xs={12} style={{ display: 'flex', gap: '16px' }} alignItems={'center'} justifyContent={'center'}>
                    {Object.keys(props.organizationConfig.buttons).map((key) => {
                        if (key === 'createOrganizationButton' && editorMode === 'edit') {
                            return null;
                        }

                        if (key === 'editOrganizationButton' && editorMode === 'create') {
                            return null;
                        }

                        const button = props.organizationConfig.buttons[key];
                        const iconUrl = button.iconUrl ? UrlHelper.getUrlPath(button.iconUrl, window.configUrl) : '';
                        return (
                            <Button
                                key={key}
                                variant="contained"
                                className={'submit-button'}
                                onClick={(event) => {
                                    handleClick(event, key);
                                }}
                            >
                                {button.label}
                            </Button>
                        );
                    })}
                </Grid>
            </Grid>
        </Box>
    );
};

export default CreateOrganization;
