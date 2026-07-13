import React, { useEffect, useState } from 'react';
import {
    TextField,
    MenuItem,
    Select,
    InputLabel,
    FormControl,
    Checkbox,
    ListItemText,
    OutlinedInput,
    Button,
    Typography,
    Grid,
    FormControlLabel,
    Box,
    IconButton
} from '@mui/material';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import bgLocale from 'date-fns/locale/bg';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import Sketch from '@arcgis/core/widgets/Sketch';
import GraphicsLayer from '@arcgis/core/layers/GraphicsLayer';
import SimpleLineSymbol from '@arcgis/core/symbols/SimpleLineSymbol';
import SimpleFillSymbol from '@arcgis/core/symbols/SimpleFillSymbol';
import SimpleMarkerSymbol from '@arcgis/core/symbols/SimpleMarkerSymbol';
import ActionsController from '../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/ActionsController/ActionsController';
import { appConfig } from '../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/Base/configs/appConfig';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import axios from 'axios';
import SearchField from './SearchField';
import FileUploadForm from './FileUploadForm';
import Loader from '../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/Base/components/Loading/Loader';
import { IUrlInfo } from '../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/Base/interfaces/reducers/IAppConfig';
import UrlHelper from '../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/Base/helpers/UrlHelper';

type FieldType = 'text' | 'multiselect' | 'dropdown' | 'date' | 'autocomplete' | 'yesNoCheckbox';

interface FieldConfig {
    label: string;
    type: FieldType;
    textOptions: true;
    multiline?: number;
    required?: boolean;
    options?: Record<string, string>;
    url?: string;
    keyFieldName: string;
    valueFieldName: string;
    keyValueName: string;
    maxLength?: number;
}

interface GeometryConfig {
    hasGeometry: boolean;
    geometryType?: 'polygon' | 'point' | 'polyline';
}

interface Config {
    url: string;
    sketchId: string;
    hasGeometry: boolean;
    numberOfAttachments?: number;
    attachUrl: string;
    attachLabel: string;
    buttonLabelSelect: string;
    buttonLabelChange: string;
    loadingLabel: string;
    errorFormatString: string;
    errorRequiredFormatString: string;
    errorMessage: string;
    title: string;
    geometryType: GeometryConfig['geometryType'];
    symbolId: string;
    geometryLabel: string;
    fields: Record<string, FieldConfig>;
    buttons: {
        save: { label: string };
        cancel: { label: string, iconUrl: IUrlInfo };
    };
    additionalValues: {
        [key: string]: any;
    };
    messages: Record<string, string>;
}

interface Props {
    config: Config;
    panelKey: string;
}

interface IResponseData {
    issuccessful: boolean;
    message: string;
    data: any;
}

const CreateRemovalInvitationPanel: React.FC<Props> = ({ config, panelKey }) => {
    const [formValues, setFormValues] = useState<Record<string, any>>({});
    const [geometry, setGeometry] = useState<any>(null);
    const [loading, setLoading] = useState<any>(null);
    const [error, setError] = useState<string>('');
    const [files, setFiles] = useState<(File | null)[]>([]);

    useEffect(() => {
        config.fields &&
            Object.keys(config.fields).forEach((key) => {
                if (config.fields[key].type == 'yesNoCheckbox') {
                    setFormValues((prev) => ({ ...prev, [key]: 'No' }));
                }
            });
        return () => {
            removeSketchRelatedComponentsFromMap();
        };
    }, []);

    const handleSketch = () => {
        var find = ActionsController.getMapView().mapView.ui.find(config.sketchId) as Sketch;
        if (config.hasGeometry && (!find || (find && find.destroyed))) {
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
                    setGeometry(event.graphic.geometry.toJSON());
                    if (createSketch && createSketch.layer.graphics.length > 1) {
                        createSketch.layer.graphics.remove(createSketch.layer.graphics.getItemAt(0));
                    }
                }
            });
        }
    };

    const handleChangeAutoComplete = (key: string, value: string, field: FieldConfig, valueName: string) => {
        setFormValues((prev) => ({ ...prev, [field.keyValueName]: key, [valueName]: value }));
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

    const handleChange = (key: string, value: any) => {
        setFormValues((prev) => ({ ...prev, [key]: value }));
    };
    const handleCheckboxChange = (event: React.ChangeEvent<HTMLInputElement>, key: string) => {
        const isChecked = event.target.checked;
        const value: 'Yes' | 'No' = isChecked ? 'Yes' : 'No';
        setFormValues((prev) => ({ ...prev, [key]: value }));
    };
    const getErrorMessage = () => {
        var messages = new Array<string>();
        Object.keys(config.fields).forEach((key: string) => {
            if (config.fields[key]?.required) {
                if (!formValues[key]) {
                    messages.push(config.errorRequiredFormatString.replace('{value}', config.fields[key].label));
                }
            } else if (config.fields[key]?.maxLength) {
                if (
                    !formValues[key] ||
                    (config.fields[key].type === 'text' && formValues[key].length > config.fields[key].maxLength)
                ) {
                    var currentMessage = config.errorFormatString.replace('{value}', config.fields[key].label).replace('{length}', config.fields[key].maxLength?.toString());
                    messages.push(currentMessage);
                }
            }
        });
        if (messages.length > 0) {
            return messages[0];
        }
        return '';
    };

    const handleSubmitWithDocuments = () => {
        const validationMessage = getErrorMessage();
        setError(validationMessage);
        if (validationMessage) {
            return;
        }

        const newFormValues = { ...formValues };
        Object.keys(formValues).forEach((key, index) => {
            const field = config.fields[key];
            if (formValues[key] && Array.isArray(formValues[key])) {
                if (field.options) {
                    if (field.textOptions) {
                        const newArray = Array<string>();
                        formValues[key].map((x) => {
                            newArray.push((field.options as any)[x]);
                        });
                        const newValue = newArray.join(', ');
                        newFormValues[key] = newValue;
                    } else {
                        newFormValues[key] = formValues[key].join(', ');
                    }
                }
            }
            if (field && field.type == 'date' && formValues[key]) {
                const dateTimeNow = new Date();
                (formValues[key] as Date).setHours(
                    dateTimeNow.getHours(),
                    dateTimeNow.getMinutes(),
                    dateTimeNow.getSeconds(),
                );
                newFormValues[key] = (formValues[key] as Date).getTime();
                // newFormValues[key] += 7200 * 1000;
            }
        });
        if (config.additionalValues) {
            Object.keys(config.additionalValues).forEach((x) => {
                newFormValues[x] = config.additionalValues[x];
            });
        }
        const payload = {
            ...newFormValues,
            geometry: config.hasGeometry ? geometry : undefined,
        };
        var feature = {
            attributes: { ...newFormValues },
            geometry: config.hasGeometry ? geometry : undefined,
        };
        var payloadDetails = [
            {
                mapGroupId: '',
                operationalLayerId: '',
                layerId: '',
                features: [feature],
            },
        ];
        setLoading(true);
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
                        (payload as any)['attachmentsid'] = attachmentId;
                        handleSubmit(config.url, payload);
                    } else {
                        setLoading(false);
                        setError(config.errorMessage);
                        console.error('Error submitting form:', error);
                    }
                })
                .catch((error) => {
                    setLoading(false);
                        setError(config.errorMessage);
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
                var result = response.data as IResponseData;
                if (result && result.issuccessful) {
                    setLoading(false);
                    var feature = {
                        attributes: { ...result.data },
                        geometry: result['data'].geometry ? geometry : undefined,
                    };
                    if (feature.attributes['geometry']) {
                        delete feature.attributes['geometry'];
                    }
                    var payloadDetails = [
                        {
                            mapGroupId: '',
                            operationalLayerId: '',
                            layerId: '',
                            features: [feature],
                        },
                    ];
                    ActionsController.trigger(
                        {
                            buttonPath: `${panelKey}/createSuccess`,
                            activity: 'buttonClicked'
                        },
                        payloadDetails,
                    );
                    ActionsController.sbMessages.showMessage('createSuccess');
                } else {
                    setLoading(false);
                    setError(config.errorMessage);
                }
            })
            .catch((error) => {
                setLoading(false);
                setError(config.errorMessage);
                console.error('Error submitting form:', error);
            });
    };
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

    return (
         <Box className={'content-panel'}>
            {loading ? <Loader size="60px" title={config.loadingLabel} /> : null}
            <Grid container spacing={2}>
                <Grid item xs={12} style={{ textAlign: 'center', position: 'relative', paddingBottom: '15px' }}>
                    <Typography className={'panel-title'} >{config.title}</Typography>
                    <IconButton data-testid={`iconButton-close`} 
                        style={{ position: 'absolute', top: '0px', right: '0px', marginTop: '8px' }}
                        onClick={handleCloseButton}
                    >
                        <img
                            style={{ height: '25px' }}
                            src={UrlHelper.getUrlPath(config.buttons.cancel.iconUrl as IUrlInfo, window.configUrl)}
                        />
                    </IconButton>
                </Grid>
                {Object.entries(config.fields).map(([key, field]) => (
                    <Grid item xs={12} key={key}>
                        {field.type === 'text' && (
                            <TextField
                                className={ field.multiline?"textFieldMultilineCreatePanel":"textFieldCreatePanel" }
                                label={field.label} 
                                fullWidth
                                required={field.required}
                                inputProps={{'data-testid':`textInput-${key}`}}
                                InputLabelProps={{ className: 'labelCreatePanel' }}
                                multiline={field.multiline ? true : false}
                                rows={field.multiline || 1}
                                
                                onChange={(e) => handleChange(key, e.target.value)}
                            />
                        )}

                        {field.type === 'dropdown' && field.options && (
                            <FormControl fullWidth required={field.required}>
                                <InputLabel className={'labelCreatePanel'}>{field.label}</InputLabel>
                                <Select
                                    value={formValues[key] || ''}
                                    style={{ padding: '0px 5px' }}
                                    onChange={(e) => handleChange(key, e.target.value)}
                                    input={<OutlinedInput data-testid={`selectInput-${key}`} label={field.label} className={'textFieldCreatePanel'} />}
                                >
                                    {Object.entries(field.options).map(([val, label]) => (
                                        <MenuItem key={val} value={val}>
                                            {label}
                                        </MenuItem>
                                    ))}
                                </Select>
                            </FormControl>
                        )}

                        {field.type === 'multiselect' && field.options && (
                            <FormControl fullWidth required={field.required}>
                                <InputLabel className={'labelCreatePanel'}>{field.label}</InputLabel>
                                <Select
                                    multiple
                                    multiline={field.multiline ? true : false}
                                    rows={field.multiline || 1}
                                    value={formValues[key] || []}
                                    onChange={(e) => handleChange(key, e.target.value)}
                                    input={<OutlinedInput data-testid={`selectInput-${key}`}  label={field.label} className={'textFieldCreatePanel'} />}
                                    renderValue={(selected: any) =>
                                        (selected as string[]).map((val) => field.options?.[val]).join(', ')
                                    }
                                >
                                    {Object.entries(field.options).map(([val, label]) => (
                                        <MenuItem key={val} data-testid={`menuItem-${val}`} value={val}>
                                            <Checkbox checked={formValues[key]?.includes(val) || false} />
                                            <ListItemText primary={label} />
                                        </MenuItem>
                                    ))}
                                </Select>
                            </FormControl>
                        )}

                        {field.type === 'date' && (
                            <LocalizationProvider dateAdapter={AdapterDateFns} adapterLocale={bgLocale}>
                                <DatePicker
                                    className={'datePickerCreatePanel'}
                                    label={field.label} 
                                    slotProps={{
                                        textField: {
                                            inputProps: {'data-testid': `datePicker-${key}`},
                                            style: { width: '100%' },
                                            className: 'textFieldCreatePanel',
                                            InputLabelProps: { className: 'labelCreatePanel' },
                                            required: field.required
                                        },
                                    }}
                                    value={formValues[key] || null}
                                    onChange={(newValue) => handleChange(key, newValue)}
                                />
                            </LocalizationProvider>
                        )}
                        {field.type == 'autocomplete' && (
                            <SearchField
                                url={field.url as string}
                                label={field.label}
                                required={field.required}
                                keyField={field.keyFieldName}
                                valueField={field.valueFieldName}
                                onChange={(value) => {
                                    handleChangeAutoComplete(value?.identificationCode, value?.title, field, key);
                                }}
                            />
                        )}
                        {field.type == 'yesNoCheckbox' && (
                            <FormControlLabel
                                control={
                                    <Checkbox
                                        data-testid={`checkbox-${key}`}
                                        checked={formValues[key] === 'Yes'}
                                        onChange={(event) => {
                                            handleCheckboxChange(event, key);
                                        }}
                                    />
                                }
                                label={field.label}
                            />
                        )}
                    </Grid>
                ))}

                {config.hasGeometry && (
                    <Grid item xs={12}>
                        <Button variant="contained" className={'submit-button'} onClick={handleSketch}>
                            {config.geometryLabel}
                        </Button>
                    </Grid>
                )}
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
                {error ? (
                    <Grid item xs={12} style={{ textAlign: 'center' }}>
                        <Typography className={'text-highlight'} style={{ color: '#aa0000' }}>{error}</Typography>
                    </Grid>
                ) : null}
                <Grid item xs={12} alignItems={'center'} justifyContent={'center'} style={{ display: 'flex', gap: '16px' }}>
                    <Button
                        variant="contained"
                        onClick={handleCloseButton}
                        className={'submit-button'}
                    >
                        {config.buttons.cancel.label}
                    </Button>
                    <Button
                        variant="contained"
                        onClick={handleSubmitWithDocuments}
                        
                        className={'submit-button'}
                    >
                        {config.buttons.save.label}
                    </Button>
                </Grid>
            </Grid>
        </Box>
    );
};

export default CreateRemovalInvitationPanel;
