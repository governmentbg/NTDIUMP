import React, { useState, useRef, useEffect } from 'react';
import ChildComponent from './ChildComponent';
import {
    TextField,
    Button,
    Typography,
    Grid,
    Box,
    Container,
    IconButton, 
    Card
} from '@mui/material';
import * as projection from "@arcgis/core/geometry/projection.js";
import Sketch from '@arcgis/core/widgets/Sketch';
import ActionsController from '../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/ActionsController/ActionsController';
import GraphicsLayer from '@arcgis/core/layers/GraphicsLayer';
import { appConfig } from '../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/Base/configs/appConfig';
import SimpleFillSymbol from '@arcgis/core/symbols/SimpleFillSymbol';
import SimpleLineSymbol from '@arcgis/core/symbols/SimpleLineSymbol';
import SimpleMarkerSymbol from '@arcgis/core/symbols/SimpleMarkerSymbol';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import bgLocale from 'date-fns/locale/bg';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import FileUploadForm from './FileUploadForm';
import UrlHelper from '../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/Base/helpers/UrlHelper';
import {
    IButtonInfo,
    IUrlInfo,
} from '../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/Base/interfaces/reducers/IAppConfig';
import axios from 'axios';
import * as geometryEngine from "@arcgis/core/geometry/geometryEngine.js";
import Geometry from '@arcgis/core/geometry/Geometry';
import { string } from 'prop-types';
import Loader from '../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/Base/components/Loading/Loader';

export interface IConfig {
    url: string;
    title: string;
    sketchId: string;
    hasGeometry: boolean;
    geometryType: string;
    symbolId: string;
    numberOfAttachments?: number;
    attachUrl: string;
    attachLabel: string;
    closeButton: IButtonInfo;
    errorMessage: string;
    successMessage: string;
    zoneErrorMessage: string;
    zoomButton: IButtonInfo;
    markButton: IButtonInfo;
    requiredMessage: string;
    removeGeometryButton: IButtonInfo;
    addGeometryButton: IButtonInfo;
    submitButton: IButtonInfo;
    buttonLabelSelect: string;
    buttonLabelChange: string;
    project: {
        label: string;
        fields: {
            [key: string]: {
                label: string;
                type: string;
                multiline?: number;
                required?: boolean;
            };
        };
    };
    fixednetworks: {
        url: string;
        label: string;
        buttonLabel: string;
        fields: {
            [key: string]: {
                label: string;
                type: string;
                keyField: string;
                valueField: string;
                whereClause?: string;
                multiline?: number;
                required?: boolean;
                url?: string;
                formatString?: string;
                fields?: Array<string>;
                fieldMapping?: { [key: string]: string };
                options?: Record<string, string>;
            };
        };
    };
    mobilenetworks: {
        url: string;
        label: string;
        buttonLabel: string;
        fields: {
            [key: string]: {
                label: string;
                type: string;
                keyField: string;
                valueField: string;
                multiline?: number;
                required?: boolean;
                url?: string;
                formatString?: string;
                fields?: Array<string>;
                fieldMapping?: { [key: string]: string };
                options?: Record<string, string>;
            };
        };
    };
}

interface Props {
    config: IConfig;
    panelKey: string;
}

export interface ParentObject {
    externalidentifier: string;
    projectname: string;
    projectstartdate: number | null;
    projectenddate: number | null;
    designduedate: number | null;
    projectduration: string;
    remark: string;
    locationdescription: string;
    attachmentsid: string;
}
export interface ChildObject {
    designatedareaid: string;
    designatedareacode: string;
    technologycode: string;
    vhcnclass: number | null;
    projectedcoveredcellscount: number | null;
    projectedaddressescount: number | null;
    locationdescription: string;
    geometry: any;
}
const emptyAttributes: ParentObject = {
    externalidentifier: '',
    projectname: '',
    projectstartdate: null,
    projectenddate: null,
    designduedate: null,
    projectduration: '',
    remark: '',
    locationdescription: '',
    attachmentsid: '',
};

const emptyAttributesChild = {
    designatedareaid: '',
    designatedareacode: '',
    technologycode: '',
    vhcnclass: null,
    projectedcoveredcellscount: 0,
    projectedaddressescount: 0,
    locationdescription: '',
    geometry: null,
};

const createEmptyChild = (): ChildObject => ({
    ...(emptyAttributesChild as any),
});
interface IPayload {
    project: ParentObject;
    mobilenetworks: ChildObject[];
    fixednetworks: ChildObject[];
}
interface IPayloadError {
    project: {[key:string]: boolean};
    mobilenetworks: Array<{[key:string]: boolean}>;
    fixednetworks: Array<{[key:string]: boolean}>;
}
interface IErrorMessageChild {[key:string]: {[keyInner:string]: string}} 
const CreateProject: React.FC<Props> = ({ config, panelKey }) => {
    const [loading, setLoading] = useState<boolean>(false);
    const [error, setError] = useState<boolean>(false);
    const [files, setFiles] = useState<(File | null)[]>([]);
    const [payload, setPayload] = useState<IPayload>({
        project: { ...emptyAttributes },
        mobilenetworks: [],
        fixednetworks: [],
    });  
    const [errorObject, setErrorObject] = useState<IPayloadError>({
        project: {},
        mobilenetworks: [],
        fixednetworks: []
    });
    
    const [message, setMessage] = useState<string>('');
    const [errorMessageChild, setErrorMessageChild] = useState<IErrorMessageChild>();
    const resetForm = ()=> {
        setPayload({ project: { ...emptyAttributes }, mobilenetworks: [], fixednetworks: [] });
        setFiles([]);
    }
    const setSketchSymbols = (localSketch: Sketch, featureSymbol: any) => {
        if (featureSymbol) {
            localSketch.viewModel.polygonSymbol = new SimpleFillSymbol({
                color: featureSymbol.polygonSymbol.color,
                style: featureSymbol.polygonSymbol.style,
                outline: featureSymbol.polygonSymbol.outline,
            });
            localSketch.viewModel.polylineSymbol = new SimpleLineSymbol({
                color: featureSymbol.polylineSymbol.color,
                width: featureSymbol.polylineSymbol.width,
            });
            localSketch.viewModel.pointSymbol = new SimpleMarkerSymbol({
                color: featureSymbol.pointSymbol.color,
                size: featureSymbol.pointSymbol.size,
                style: featureSymbol.pointSymbol.simpleMarkerStyle,
                outline: featureSymbol.pointSymbol.outline,
            });
        }
    };
    const validateProject = (project: IPayload) => {
        var errorObject = { 
            project: {},
            mobilenetworks: [],
            fixednetworks: []
        } as IPayloadError;
        var errorFound = false;
        Object.keys(config.project.fields).map((field) => {
            if(config.project.fields[field].required && !project.project[field as keyof ParentObject]) {
                errorObject.project[field] = true;
                errorFound = true;
            }
        });
        project.mobilenetworks.map((mobileNetwork, index) => {
            Object.keys(config.mobilenetworks.fields).map((field) => {
                if(config.mobilenetworks.fields[field].required && !mobileNetwork[field as keyof ChildObject]) {
                    if(!errorObject.mobilenetworks[index]) {
                        errorObject.mobilenetworks[index] = {};
                    }
                    errorObject.mobilenetworks[index] = { ...errorObject.mobilenetworks[index], [field]: true };
                    errorFound = true;
                }
            });
        });
        project.fixednetworks.map((fixedNetwork, index) => {
            Object.keys(config.fixednetworks.fields).map((field) => {
                if(config.fixednetworks.fields[field].required && !fixedNetwork[field as keyof ChildObject]) {
                    if(!errorObject.fixednetworks[index]) {
                        errorObject.fixednetworks[index] = {};
                    }
                    errorObject.fixednetworks[index] = { ...errorObject.fixednetworks[index], [field]: true };
                    errorFound = true;
                }
            });
        });
        setErrorObject(errorObject);
        return errorFound;
    };

    const handleSketch = (group: 'project' | 'mobilenetworks' | 'fixednetworks', index: number) => {
        removeSketchRelatedComponentsFromMap();
        setTimeout(() => {
            initiateSketch(group, index);
        }, 250);
    };

    const initiateSketch = (group: 'project' | 'mobilenetworks' | 'fixednetworks', index: number) => {
        var find = ActionsController.getMapView().mapView.ui.find(config.sketchId) as Sketch;
        if (!find || (find && find.destroyed)) {
            const graphicsLayer = new GraphicsLayer();
            graphicsLayer.id = config.sketchId;
            graphicsLayer.title = config.title;
            graphicsLayer.visible = true;
            graphicsLayer.listMode = 'hide';
            ActionsController.getMapView().mapView.map.layers.add(graphicsLayer, 200);
            const createSketch = new Sketch({
                view: ActionsController.getMapView().mapView,
                layer: graphicsLayer,
            });
            createSketch.availableCreateTools = [config.geometryType as any];
            createSketch.id = config.sketchId;
            const symbolData = appConfig.data.symbolGallery[config.symbolId];
            setSketchSymbols(createSketch, symbolData);
            ActionsController.getMapView().mapView.ui.add(createSketch, 'bottom-left');
            ActionsController.setMapClick(false);
            createSketch.on('create', (event) => {
                if (event.state === 'complete') {
                    var newPayload = { ...payload };
                    newPayload[group][index].geometry = event.graphic.geometry;
                    validateChildGeometries(group, index, newPayload[group][index]);
                    setPayload(newPayload);
                    if (createSketch && createSketch.layer.graphics.length > 1) {
                        createSketch.layer.graphics.remove(createSketch.layer.graphics.getItemAt(0));
                    }
                    removeSketchRelatedComponentsFromMap();
                }
            });
        }
    };

    const zoomToGeometry = (geometry: any) => {
        if (geometry) {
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
                    buttonPath: `panels/${panelKey}/zoom`,
                },
                data,
            );
        }
    };
    const markGeometry = (geometry: any) => {
        if (geometry) {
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
                    buttonPath: `panels/${panelKey}/mark`,
                },
                data,
            );
        }
    };
   const markZoneGeometry = (geometry: any) => {
        if (geometry) {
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
                    buttonPath: `panels/${panelKey}/markZone`,
                },
                data,
            );
        }
    };
    const removeGeometry = (group: 'project' | 'mobilenetworks' | 'fixednetworks', index: number) => {
        var newPayload = { ...payload };
        newPayload[group][index].geometry = undefined;
        validateChildGeometries(group, index, newPayload[group][index]);
        setPayload(newPayload);
    };

    const removeSketchRelatedComponentsFromMap = () => {
        if (ActionsController.getMapView() && ActionsController.getMapView().getMap()) {
            ActionsController.getMapView()
                .getMap()
                .layers.map((layer) => {
                    if (layer.id == config.sketchId) {
                        ActionsController.getMapView().getMap().layers.remove(layer);
                    }
                });
        }
        if (ActionsController.getMapView() && ActionsController.getMapView().getMap()) {
            ActionsController.getMapView().mapView.ui.components.map((component) => {
                var find = ActionsController.getMapView().mapView.ui.find(config.sketchId) as Sketch;
                if (find) {
                    ActionsController.getMapView().mapView.ui.remove(find);
                    if (!find.destroyed) {
                        find.destroy();
                    }
                }
            });
        }
        ActionsController.setMapClick(true);
    };

    const handleCloseButton = () => {
        ActionsController.trigger({
            activity: 'buttonClicked',
            buttonPath: `panels/${panelKey}/closeButton`,
        });
    };

    const handleParentChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setPayload({ ...payload, project: { ...payload.project, [name]: value } });
    };

    const handleAttrChangeDate = (key: string, val: Date) => {
        setPayload({ ...payload, project: { ...payload.project, [key]: val ? val.getTime() : null } });
    };

    const updateChild = (type: 'mobilenetworks' | 'fixednetworks', index: number, updated: ChildObject) => {
        const key = type === 'mobilenetworks' ? 'mobilenetworks' : 'fixednetworks';
        var payloadNew = { ...payload };
        payloadNew[key][index] = { ...updated };
        validateChildGeometries(key, index, payloadNew[key][index]);
        setPayload(payloadNew);
    };
    const validateChildGeometries = (key: string, index: number, childObj: ChildObject) => {
     var geom1 = childObj.geometry;
        var geom2 = childObj['zoneGeometry'];
        if(geom1 && geom2) {
            if(!checkIfContainsGeometry(geom2 as Geometry, geom1 as Geometry)) {
                var newErrMessage = {...errorMessageChild};
                newErrMessage[key] = {...newErrMessage[key], [index]: config.zoneErrorMessage};
                setErrorMessageChild({...newErrMessage});
            } else {
                 var newErrMessage = {...errorMessageChild};
                newErrMessage[key] = {...newErrMessage[key], [index]: ''};
                setErrorMessageChild({...newErrMessage});
            }
        } else {
            var newErrMessage = {...errorMessageChild};
            newErrMessage[key] = {...newErrMessage[key], [index]: ''};
            setErrorMessageChild({...newErrMessage});
        }
    }
    const checkIfContainsGeometry = (boundaryPolygon: Geometry, poly: Geometry) => {
        var proj = projection.project(boundaryPolygon, poly.spatialReference);
        return geometryEngine.contains(proj, poly);
    }

    const addChild = (type: 'mobilenetworks' | 'fixednetworks') => {
        const key = type === 'mobilenetworks' ? 'mobilenetworks' : 'fixednetworks';
        setPayload({
            ...payload,
            [key]: [...payload[key], createEmptyChild()],
        });
    };

    const removeChild = (type: 'mobilenetworks' | 'fixednetworks', index: number) => {
        const key = type === 'mobilenetworks' ? 'mobilenetworks' : 'fixednetworks';
        const updatedList = [...payload[key]];
            updatedList.splice(index, 1);
        setPayload({ ...payload, [key]: updatedList });
    };

    useEffect(() => {
        return () => {
            removeSketchRelatedComponentsFromMap();
        };
    }, []);

    const isButtonDisabled =()=> {
        var result = false;
        payload.fixednetworks.map(item=>{
            if(!item.designatedareaid) {
                result = true
            }
        })
        payload.mobilenetworks.map(item=>{
            if(!item.designatedareaid) {
                result = true
            }
        })
        if(errorMessageChild)
            Object.keys(errorMessageChild).map(key=>{
                Object.keys(errorMessageChild[key]).map(index=>{
                   if(errorMessageChild[key][index]){
                     result = true
                   }
                })
            })
        if (!payload.project?.projectname?.trim()) {
            result = true;
        }
        if(!payload.project.projectstartdate || !payload.project.projectenddate) {
            result = true;
        } 
        return result;
    }

    const handleSubmitWithDocuments = () => {
        setLoading(true);
        if(validateProject(payload)) {
            setMessage(config.requiredMessage);
            setError(true);
            setLoading(false);
            return;
        } else {             
            setError(false);
            setMessage('');
        }
        let attachmentId = null;
        if (
            config.numberOfAttachments &&
            config.numberOfAttachments > 0 &&
            config.attachUrl &&
            files &&
            files.length > 0
        ) {
            const formData = new FormData();
            files.forEach((file) => {
                if (file) {
                    formData.append('files', file);
                }
            });

            axios
                .post(config.attachUrl, formData, {
                    headers: {
                        'Content-Type': 'multipart/form-data',
                    },
                })
                .then((response) => {
                    if (response.data && response.data.itemid) {
                        attachmentId = response.data.itemid;
                        payload.project['attachmentsid'] = attachmentId;
                        var newPayload = { ...payload };    
                        newPayload.mobilenetworks.forEach((child) => {
                            if(child.vhcnclass) {
                                child.vhcnclass = Number(child.vhcnclass);
                            }
                            if(child.projectedaddressescount) {
                                child.projectedaddressescount = Number(child.projectedaddressescount);
                            }
                            if(child.projectedcoveredcellscount) {
                                child.projectedcoveredcellscount = Number(child.projectedcoveredcellscount);
                            }
                        });
                         newPayload.fixednetworks.forEach((child) => {
                            if(child.vhcnclass) {
                                child.vhcnclass = Number(child.vhcnclass);
                            }
                            if(child.projectedaddressescount) {
                                child.projectedaddressescount = Number(child.projectedaddressescount);
                            }
                            if(child.projectedcoveredcellscount) {
                                child.projectedcoveredcellscount = Number(child.projectedcoveredcellscount);
                            }
                        });
                        handleSubmit(config.url, newPayload);
                    } else {
                        setLoading(false);
                        setMessage(config.errorMessage);
                        setError(true);
                        console.error('Error submitting form:', error);
                    }
                })
                .catch((error) => {
                    setLoading(false);
                    setMessage(config.errorMessage);
                    setError(true);
                    console.error('Error submitting form:', error);
                });
        } else {
            handleSubmit(config.url, payload);
        }
    };



    const handleSubmit = (url: string, payload: any) => {
        axios
            .post(url, payload)
            .then((response) => {
                var result = response.data as any;
                if (result && result.issuccessful) {
                    setLoading(false);
                    ActionsController.sbMessages.showMessage('createSuccess');
                    setMessage(config.successMessage);
                    resetForm();
                    ActionsController.trigger(
                    {
                        activity: "CreateProjectSuccess" as any
                    });

                } else {
                    setLoading(false);
                    setMessage(config.errorMessage);
                    setError(true);
                }
            })
            .catch((error) => {
                setLoading(false);
                setMessage(config.errorMessage);
                setError(true);
                console.error('Error submitting form:', error);
            });
    };

    return (
        <Box className={'content-panel'}>
            {loading ? (
                <Loader size="60px" />
            ) : null}
            <Grid container style={{ gap: '8px' }}>
                <Grid item xs={12} style={{ textAlign: 'center', position: 'relative', paddingBottom: '15px' }}>
                    <Typography
                        className={'panel-title'}
                    >
                        {config.title}
                    </Typography>
                    <IconButton  data-testid={`iconButton-close`} style={{ position: 'absolute', top: '0px', right: '0px', marginTop: '-8px' }} onClick={handleCloseButton}>
                        <img
                            style={{ height: '25px' }}
                            src={UrlHelper.getUrlPath(config.closeButton.iconUrl as IUrlInfo, window.configUrl)}
                        />
                    </IconButton>
                </Grid>
                <Grid container item spacing={2} sx={{ mt: 2 }}>
                    {Object.keys(config.project.fields).map((attrName) => {
                        const field = config.project.fields[attrName];
                        const errorForField = field.required && errorObject.project && errorObject.project[attrName] ? true : false;
                        return (
                            <Grid item xs={12} sm={6} key={attrName}>
                                {field.type === 'text' && (
                                    <TextField
                                        className={ field.multiline?"textFieldMultilineCreatePanel":"textFieldCreatePanel" }
                                        label={field.label}
                                        name={attrName}
                                        fullWidth
                                        value={(payload.project as any)[attrName]}
                                        error={errorForField}
                                        inputProps={{'data-testid':`textInput-${attrName}`}}
                                        InputLabelProps={{ className: 'labelCreatePanel' }}
                                        multiline={field.multiline ? true : false}
                                        rows={field.multiline || 1}
                                        required={field.required}
                                        onChange={handleParentChange}
                                    />
                                )}

                                {field.type === 'number' && (
                                    <TextField
                                        className={ field.multiline?"textFieldMultilineCreatePanel":"textFieldCreatePanel" }
                                        label={field.label}
                                        name={attrName}
                                        type="number"
                                        fullWidth
                                        error={errorForField}
                                        value={(payload.project as any)[attrName]}
                                        inputProps={{'data-testid':`textInput-${attrName}`}}
                                        InputLabelProps={{ className: 'labelCreatePanel' }}
                                        multiline={field.multiline ? true : false}
                                        rows={field.multiline || 1}
                                        required={field.required}
                                        onChange={handleParentChange}
                                    />
                                )}
                                {field.type === 'date' && (
                                    <LocalizationProvider dateAdapter={AdapterDateFns} adapterLocale={bgLocale}  >
                                        <DatePicker
                                            className={'datePickerCreatePanel'}
                                            label={field.label}
                                            slotProps={{
                                                textField: {
                                                    'data-testid': `datePicker-${attrName}`,
                                                    style: { width: '100%' },
                                                    className: 'textFieldCreatePanel',
                                                    InputLabelProps: { className: 'labelCreatePanel' },
                                                    required: field.required,
                                                    error: errorForField
                                                },
                                            }}
                                            value={
                                                (payload.project as any)[attrName]
                                                    ? new Date((payload.project as any)[attrName])
                                                    : null
                                            }
                                            onChange={(newValue) => handleAttrChangeDate(attrName, newValue as Date)}
                                        />
                                    </LocalizationProvider>
                                )}
                            </Grid>
                        );
                    })}
                </Grid>
                {config.numberOfAttachments && config.numberOfAttachments > 0 && (
                    <Grid item xs={12}>
                        <FileUploadForm
                            title={config.attachLabel}
                            buttonLabelSelect={config.buttonLabelSelect}
                            buttonLabelChange={config.buttonLabelChange}
                            filesCount={config.numberOfAttachments}
                            files={files}
                            setFiles={setFiles}
                        />
                    </Grid>
                )}
                <Button fullWidth variant="outlined" data-testid={`button-add-fixed`} sx={{ mt: 2 }} onClick={() => addChild('fixednetworks')}>
                    {config.fixednetworks.buttonLabel}
                </Button>
                {payload.fixednetworks.map((child, index) => (
                
                    <Card style={{ padding: '5px', marginTop: '5px', width: '100%' }}>
                        <Grid container>
                            <ChildComponent
                                key={`A-${index}`}
                                config={config}
                                index={index}
                                remove={(index: number)=> removeChild('fixednetworks', index)}
                                markZone={markZoneGeometry}
                                child={child}
                                errorObject={errorObject.fixednetworks && errorObject.fixednetworks[index] ? errorObject.fixednetworks[index] : {}}
                                isMobile={false}
                                onChange={(i, c) => updateChild('fixednetworks', i, c)}
                            />
                            <Grid item xs={12} style={{ textAlign: 'center' }}>
                                {errorMessageChild && errorMessageChild['fixednetworks'] && errorMessageChild['fixednetworks'][index] ? 
                                <Typography className={'text'} style={{ color: '#aa0000' }}>{errorMessageChild['fixednetworks'][index]}</Typography> : null}
                            </Grid>
                            {!child.geometry ? (
                                <Grid
                                    item
                                    xs={12}
                                    style={{
                                        display: 'flex',
                                        justifyContent: 'center',
                                        marginTop: '10px',
                                        marginBottom: '10px',
                                    }}
                                >
                                    <Button variant="outlined" data-testid={`button-geometry-fixed`} className={'text-highlight'} onClick={() => handleSketch('fixednetworks', index)}>
                                        {config.addGeometryButton.label}
                                    </Button>
                                </Grid>
                            ) : (
                                <Grid
                                    item
                                    xs={12}
                                    style={{
                                        display: 'flex',
                                        justifyContent: 'center',
                                        marginTop: '10px',
                                        marginBottom: '10px',
                                    }}
                                >
                                    <Button variant="outlined" className={'text-highlight'} data-testid={`button-fixed-zoom`} onClick={() => zoomToGeometry(child.geometry)}>
                                        {config.zoomButton.label}
                                    </Button>
                                    <Button variant="outlined" className={'text-highlight'} data-testid={`button-fixed-mark`} onClick={() => markGeometry(child.geometry)}>
                                        {config.markButton.label}
                                    </Button>
                                    <Button variant="outlined" className={'text-highlight'} data-testid={`button-fixed-remove`} onClick={() => removeGeometry('fixednetworks', index)}>
                                        {config.removeGeometryButton.label}
                                    </Button>
                                </Grid>
                            )}
                        </Grid>
                    </Card>
                ))}
                <Button fullWidth variant="outlined" data-testid={`button-add-mobile`} sx={{ mt: 2 }} onClick={() => addChild('mobilenetworks')}>
                    {config.mobilenetworks.buttonLabel}
                </Button>
                {payload.mobilenetworks.map((child, index) => (
                    <Card style={{ padding: '5px', marginTop: '5px',  width: '100%' }}>
                        <Grid container>
                            <ChildComponent
                                key={`A-${index}`}
                                config={config}
                                index={index}
                                remove={(index: number)=> removeChild('mobilenetworks', index)}
                                child={child}
                                markZone={markZoneGeometry}
                                errorObject={errorObject.mobilenetworks && errorObject.mobilenetworks[index] ? errorObject.mobilenetworks[index] : {}}
                                isMobile={true}
                                onChange={(i, c) => updateChild('mobilenetworks', i, c)}
                            />
                            {!child.geometry ? (
                                <Grid
                                    item
                                    xs={12}
                                    style={{
                                        display: 'flex',
                                        justifyContent: 'center',
                                        marginTop: '10px',
                                        marginBottom: '10px',
                                    }}
                                >
                                    <Button variant="outlined"data-testid={`button-geometry-mobile`} onClick={() => handleSketch('mobilenetworks', index)}>
                                        {config.addGeometryButton.label}
                                    </Button>
                                </Grid>
                            ) : (
                                <Grid
                                    item
                                    xs={12}
                                    style={{
                                        display: 'flex',
                                        justifyContent: 'center',
                                        marginTop: '10px',
                                        marginBottom: '10px',
                                    }}
                                >
                                    <Button variant="outlined" data-testid={`button-mobile-zoom`} onClick={() => zoomToGeometry(child.geometry)}>
                                        {config.zoomButton.label}
                                    </Button>
                                    <Button variant="outlined" data-testid={`button-mobile-mark`} onClick={() => markGeometry(child.geometry)}>
                                        {config.markButton.label}
                                    </Button>
                                    <Button variant="outlined" data-testid={`button-mobile-remove`} onClick={() => removeGeometry('mobilenetworks', index)}>
                                        {config.removeGeometryButton.label}
                                    </Button>
                                </Grid>
                            )}
                        </Grid>
                    </Card>
                ))}
                {message ? <Grid item xs={12} style={{ padding: '16px', textAlign: 'center' }}>
                    <Typography style={{ fontSize: '15px', color: error ? '#aa0000' : '#008800' }}>{message}</Typography>
                </Grid> : null}
                {isButtonDisabled()?<Grid item xs={12} style={{ padding: '16px', textAlign: 'center' }}>
                    <Typography className={'text'}>{}</Typography>
                </Grid>: null  }
                <Button fullWidth variant="contained" data-testid={`button-submot`} sx={{ mt: 4, mb: 4 }} className={'submit-button'} disabled={isButtonDisabled()} onClick={() => handleSubmitWithDocuments()}>
                    {config.submitButton.label}
                </Button>
            </Grid>
        </Box>
    );
};

export default CreateProject;
