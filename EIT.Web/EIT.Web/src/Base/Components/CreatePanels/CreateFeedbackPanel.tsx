import React, { useEffect, useState } from 'react';
import {
    TextField,
    MenuItem,
    Select,
    InputLabel,
    FormControl,
    OutlinedInput,
    Button,
    Typography,
    Grid,
    Box,
    IconButton,
} from '@mui/material';
import ActionsController from '../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/ActionsController/ActionsController';
import axios from 'axios';
import FileUploadForm from './FileUploadForm';
import Loader from '../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/Base/components/Loading/Loader';
import UrlHelper from '../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/Base/helpers/UrlHelper';
import { IUrlInfo } from '../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/Base/interfaces/reducers/IAppConfig';
import { useAuth } from '../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/Context/AuthContext';
import { isMobile } from 'react-device-detect';

interface FieldConfig {
    label: string;
    type: 'text' | 'dropdown';
    textOptions: true;
    multiline?: number;
    required?: boolean;
    options?: Record<string, string>;
    url?: string;
    maxLength?: string;
    keyFieldName: string;
    valueFieldName: string;
    keyValueName: string;
}

interface Config {
    url: string;
    sketchId: string;
    numberOfAttachments?: number;
    attachUrl: string;
    infoText: string;
    errorMessage: string;
    errorFormatString: string;
    errorEmailString: string;
    title: string;
    loadingLabel: string;
    attachLabel: string;
    buttonLabelSelect: string;
    buttonLabelChange: string;
    fields: Record<string, FieldConfig>;
    buttons: {
        save: { label: string };
        cancel: { label: string, iconUrl: IUrlInfo};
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

const CreateFeedbackPanel: React.FC<Props> = ({ config, panelKey }) => {
    const [formValues, setFormValues] = useState<Record<string, any>>({});
    const [loading, setLoading] = useState<any>(null);
    const [error, setError] = useState<string>('');
    const [files, setFiles] = useState<(File | null)[]>([]);
    const { user, isAuthenticated, hasRole } = useAuth();

    useEffect(() => {
        if (isAuthenticated) {
            setFormValues((prev) => ({
                ...prev,
                contactdata: user?.contactData || '',
                from: user?.fullName || '',
                email: user?.email || '',
            }));
        }
    }, []);

    const handleCloseButton = () => {
        ActionsController.trigger({
            activity: 'buttonClicked',
            buttonPath: `panels/${panelKey}/closeButton`,
        });
    };

    const handleChange = (key: string, value: any) => {
        setFormValues((prev) => ({ ...prev, [key]: value }));
    };

    const validateEmail = (email: string) => {
        // const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        const emailRegex = /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9-]+(?:\.[a-zA-Z0-9-]+)*$/;
        return emailRegex.test(email);
    };

    const getErrorMessage = () => {
        var messages = new Array<string>();
        Object.keys(config.fields).forEach((key: string) => {
            if (config.fields[key].required) {
                 if(key === 'email' && formValues[key]){
                    if (!validateEmail(formValues[key])) {
                        messages.push(config.errorEmailString);
                    }
                }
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

    const formatPayload = (formValues: Record<string, any>) => {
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
            if (key === 'typeid') {
                newFormValues[key] = Number(newFormValues[key]);
            }
        });
        return newFormValues;
    };

    const handleSubmitWithDocuments = () => {
        const validationMessage = getErrorMessage();
        if (validationMessage) {
            setError(validationMessage);
            return;
        }

        setLoading(true);
        const payload = { ...formatPayload(formValues) };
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
                .post(config.attachUrl, formData)
                .then((response) => {
                    if (response.data && response.data.itemid) {
                        attachmentId = response.data.itemid;
                        payload['attachmentsid'] = attachmentId;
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
                    if (hasRole('EIT_Admin')) {
                        ActionsController.trigger({
                            buttonPath: 'panels/profileTab/all_received_feedback',
                            activity: 'buttonClicked',
                        });
                    }
                    if(isMobile) {
                         ActionsController.trigger({
                            activity: 'hideTables',
                        });
                    }
                    ActionsController.sbMessages.showMessage('createSuccess');
                    handleCloseButton();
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
                <Grid item xs={12}>
                    <Typography className={'text'} >
                        {config.infoText}
                    </Typography>
                </Grid>
                {Object.entries(config.fields).map(([key, field]) => (
                    <Grid item xs={12} key={key}>
                        {field.type === 'text' && (
                            <TextField
                                className={ field.multiline?"textFieldMultilineCreatePanel":"textFieldCreatePanel" }
                                label={field.label}
                                fullWidth
                                inputProps={{'data-testid':`textInput-${key}`, maxLength: field.maxLength}}
                                value={formValues[key] || ''}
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
                                    style={{ padding: '0px 5px' }}
                                    
                                    onChange={(e) => handleChange(key, e.target.value)}
                                    input={<OutlinedInput data-testid={`selectInput-${key}`} label={field.label} className={'textFieldCreatePanel'} />}
                                >
                                    {Object.entries(field.options).map(([val, label]) => (
                                        <MenuItem key={val} data-testid={`menuItem-${val}`} value={val}>
                                            {label}
                                        </MenuItem>
                                    ))}
                                </Select>
                            </FormControl>
                        )}
                    </Grid>
                ))}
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
                    <Grid item xs={12} style={{textAlign: 'center' }}>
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

export default CreateFeedbackPanel;
