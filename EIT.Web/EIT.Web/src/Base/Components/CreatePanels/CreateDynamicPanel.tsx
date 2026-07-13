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
import UrlHelper from '../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/Base/helpers/UrlHelper';
import { IUrlInfo } from '../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/Base/interfaces/reducers/IAppConfig';
import GeometrySelect from './GeometrySelect';
import EventsManager from '../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/ActionsController/EventsManager';
import { buffer, } from '@arcgis/core/geometry/geometryEngineAsync';
import * as geometryEngine from '@arcgis/core/geometry/geometryEngine';
import { Geometry, Polygon } from '@arcgis/core/geometry';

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
}

interface GeometryConfig {
    hasGeometry: boolean;
    geometryType?: 'polygon' | 'point' | 'polyline';
}

interface Config {
    url: string;
    hasGeometry: boolean;
    numberOfAttachments?: number;
    attachUrl: string;
    title: string;
    errorMessage: string;
    successMessage: string;
	errorFormatString: string;
    attachLabel: string;
    buttonLabelSelect: string;
    buttonLabelChange: string;
    symbolId: string;
    sketchId: string;
    loadingLabel: string;
    geometryType: GeometryConfig['geometryType'];
    geometryLabel: string;
    additionalValues: {
        [key: string]: any;
    };
    fields: Record<string, FieldConfig>;
    geometryConfig?: any;
    buttons: {
        save: { label: string };
        cancel: { label: string, iconUrl: IUrlInfo };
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

const CreateDynamicPanel: React.FC<Props> = ({ config, panelKey }) => {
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
            EventsManager.on(`set${panelKey}Geometry`, (data) => {
                const payload = data[0];
                const geometry = payload[0].features[0].geometry;
                if(geometry.type !== 'polygon'){
                    createBuffer(geometry, 50, 'meters').then((bufferedGeometry: Polygon)=>{
                        var simpleGeometry = geometryEngine.simplify(bufferedGeometry) as Polygon;
                        setGeometry(simpleGeometry);
                    }).catch((err)=>{
                        console.error('Error creating buffer for responsibility zone:', err);
                    });
                    return;
                }
                var simpleGeometry = geometryEngine.simplify(geometry) as Polygon;
                setGeometry(simpleGeometry);
                
            });
        return () => {
        };
    }, []);

  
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

    const handleChangeAutoComplete = (key: string, value: string, field: FieldConfig, valueName: string) => {
        setFormValues((prev) => ({ ...prev, [field.keyValueName]: key, [valueName]: value }));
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
            if (config.fields[key].required) {
                if (!formValues[key]) {
                    messages.push(config.errorFormatString.replace('{value}', config.fields[key].label));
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
                newFormValues[key] += 7200 * 1000;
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
                        payload['attachmentsid'] = attachmentId;
                        handleSubmit(config.url, payload, payloadDetails);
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
                            buttonPath: 'payloadTablePanel/CreateDynamicSuccess' as any,
                            activity: 'buttonClicked',
                            activityID: config.sketchId,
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

    return (
        <Box className={'content-panel'}>
            {loading ? <Loader size="60px" title={config.loadingLabel} /> : null}
            <Grid container spacing={2}>
                <Grid item xs={12} style={{ textAlign: 'center', position: 'relative', paddingBottom: '15px' }}>
                    <Typography className={'panel-title'}>{config.title}</Typography>
                    <IconButton data-testid={`iconButton-close`} 
                        style={{ position: 'absolute', top: '0px', right: '0px', marginTop: '8px' }}
                        onClick={handleCloseButton}>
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
                                inputProps={{'data-testid':`textInput-${key}`}}
                                InputLabelProps={{ className: 'labelCreatePanel' }}
                                multiline={field.multiline ? true : false}
                                rows={field.multiline || 1}
                                required={field.required}
                                onChange={(e) => handleChange(key, e.target.value)}
                            />
                        )}

                        {field.type === 'dropdown' && field.options && (
                            <FormControl fullWidth required={field.required}>
                                <InputLabel className={'labelCreatePanel'}>{field.label}</InputLabel>
                                <Select
                                    value={formValues[key] || ''}
                                    style={{ height: '40px' }}
                                    onChange={(e) => handleChange(key, e.target.value)}
                                    input={<OutlinedInput label={field.label}
                                        inputProps={{'data-testid':`selectInput-${key}`}}
                                        className={'textFieldCreatePanel'} />}
                                >
                                    {Object.entries(field.options).map(([val, label]) => (
                                        <MenuItem key={val} data-testid={`menuItem-${val}`} value={val}>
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
                                    style={{ height: '40px' }}
                                    onChange={(e) => handleChange(key, e.target.value)}
                                    input={<OutlinedInput label={field.label} 
                                        inputProps={{'data-testid':`selectInput-${key}`}} className={'textFieldCreatePanel'} />}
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
                                            inputProps: {'data-testid':`datePicker-${key}`},
                                            style: { width: '100%' },
                                            className: 'textFieldCreatePanel',
                                            InputLabelProps: { className: 'labelCreatePanel' },
                                            required: field.required,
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
                       <GeometrySelect
                            config={config.geometryConfig as any}
                            geometry={geometry}
                            setGeometry={setGeometry}
                            locationDescription={formValues['locationdescription']}
                            setLocationDescription={(value: string) => {
                                handleChange('locationdescription', value);
                            }}
                        />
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
                        <Typography className={'text-highlight red'} style={{ color: '#aa0000' }}>{error}</Typography>
                    </Grid>
                ) : null}
                <Grid item xs={12} alignItems={'center'} justifyContent={'center'} style={{ display: 'flex', gap: '16px' }}>
                    <Button
                        variant="contained"
                        onClick={handleCloseButton}
                        
                        data-testid={`close-button`}
                        className={'submit-button'}
                    >
                        {config.buttons.cancel.label}
                    </Button>
                    <Button
                        variant="contained"
                        onClick={handleSubmitWithDocuments}
                        className={'submit-button'}
                        data-testid={`submit-button`}
                    >
                        {config.buttons.save.label}
                    </Button>
                </Grid>
            </Grid>
        </Box>
    );
};

export default CreateDynamicPanel;
