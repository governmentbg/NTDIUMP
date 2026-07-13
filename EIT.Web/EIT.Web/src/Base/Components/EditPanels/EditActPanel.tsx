import React, { useEffect, useState } from 'react';
import { TextField, Checkbox, Button, Typography, Grid, FormControlLabel, Box, IconButton } from '@mui/material';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import bgLocale from 'date-fns/locale/bg';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';

import ActionsController from '../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/ActionsController/ActionsController';
import Graphic from '@arcgis/core/Graphic';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import axios from 'axios';
import EventsManager from '../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/ActionsController/EventsManager';
import { IUrlInfo } from '../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/Base/interfaces/reducers/IAppConfig';
import UrlHelper from '../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/Base/helpers/UrlHelper';
import AttachmentsField from '../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/Base/components/DetailsPanel/AttachmentField';
import Loader from '../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/Base/components/Loading/Loader';
import { CustomTooltip } from '../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/Base/components/Widgets/CustomMaterialTooltip';
import { useAuth } from '../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/Context/AuthContext';

type FieldType = 'text' | 'multiselect' | 'dropdown' | 'date' | 'autocomplete' | 'yesNoCheckbox';

interface FieldConfig {
    label: string;
    type: FieldType;
    role?: string;
    multiline?: number;
    options?: Record<string, string>;
}

interface Config {
    url: string;
    hasGeometry: boolean;
    title: string;
    errorMessage: string;
    fields: Record<string, FieldConfig>;
    editFields: Record<string, FieldConfig>;
    attachments: {
        label: string;
        downloadUrl: string;
    };
    buttons: {
        approve: { label: string; iconUrl: IUrlInfo };
        reject: { label: string; iconUrl: IUrlInfo };
        cancel: { label: string; iconUrl: IUrlInfo };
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
}

const EditActPanel: React.FC<Props> = ({ config, panelKey }) => {
    const [formValues, setFormValues] = useState<Record<string, any>>({});
    const [loading, setLoading] = useState<any>(null);
    const [error, setError] = useState<string>('');
    const { hasPermissions, hasRole } = useAuth();
    useEffect(() => {
        EventsManager.on('setEditActEnd', (data) => {
            if (data && data[0] && data[0][0] && data[0][0].features && data[0][0].features[0])
                setFormValues(data[0][0].features[0].attributes);
        });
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

    const handleSubmit = (status: string) => {
        if (formValues && formValues['objectid']) {
            const payload = {
                objectid: formValues['objectid'],
                status: status,
            };
            setLoading(true);
            axios
                .post(config.url, payload)
                .then((response) => {
                    var result = response.data as IResponseData;
                    if (result && result.issuccessful) {
                        setLoading(false);
                        ActionsController.trigger({
                            buttonPath: 'panels/profileTab/violation_reports',
                            activity: 'buttonClicked',
                        });
                        ActionsController.sbMessages.showMessage('editStatusSuccess');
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
        }
    };

    return (
        <Box className={'content-panel'}>
            {loading ? <Loader size="60px" /> : null}
            <Grid container spacing={2}>
                <Grid item xs={12} style={{ textAlign: 'center', position: 'relative', paddingBottom: '16px' }}>
                    <Typography className={'panel-title'}>{config.title}</Typography>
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
                        {field.type === 'text' && hasRole(field.role as string) && (
                            <TextField
                                className={field.multiline ? 'textFieldMultilineCreatePanel' : 'textFieldCreatePanel'}
                                label={field.label}
                                disabled
                                fullWidth
                                value={formValues[key] || null}
                                
                                inputProps={{'data-testid':`textInput-${key}`}}
                                InputLabelProps={{ className: 'labelCreatePanel' }}
                                multiline={field.multiline ? true : false}
                                rows={field.multiline || 1}
                                onChange={(e) => handleChange(key, e.target.value)}
                            />
                        )}
                        {field.type === 'date' && (
                            <LocalizationProvider dateAdapter={AdapterDateFns} adapterLocale={bgLocale}>
                                <DatePicker
                                    className={'datePickerCreatePanel'}
                                    disabled
                                    label={field.label}
                                    slotProps={{
                                        textField: {
                                             inputProps: {'data-testid':`datePicker-${key}`},
                                            style: { width: '100%' },
                                            className: 'textFieldCreatePanel',
                                            InputLabelProps: { className: 'labelCreatePanel' },
                                        },
                                    }}
                                    value={formValues[key] || null}
                                    onChange={(newValue) => handleChange(key, newValue)}
                                />
                            </LocalizationProvider>
                        )}
                        {field.type == 'yesNoCheckbox' && (
                            <FormControlLabel
                                className={'checkbox'}
                                control={<Checkbox data-testid={`checkbox-${key}`} checked={formValues[key] === 'Yes'} disabled />}
                                label={field.label}
                            />
                        )}
                    </Grid>
                ))}
                <Grid item xs={12}>
                    <AttachmentsField
                        feature={new Graphic({ attributes: formValues })}
                        label={config.attachments.label}
                        downloadUrl={config.attachments.downloadUrl}
                        attachments={formValues['attachments']}
                    />
                </Grid>

                {error ? (
                    <Grid item xs={12} style={{ padding: '16px', textAlign: 'center' }}>
                        <Typography style={{ fontSize: '15px', color: '#aa0000' }}>{error}</Typography>
                    </Grid>
                ) : null}
                {hasPermissions(["ViolationReportAdmin"])?
                    <Grid
                        item
                        xs={12}
                        alignItems={'center'}
                        justifyContent={'center'}
                        gap={'16px'}
                        style={{ display: 'flex' }}
                    >
                        {formValues['statusid'] != 1 ? (
                            <CustomTooltip title={config.buttons.approve.label}>
                                <IconButton className={'small-button green'} data-testid={`iconButton-approve`} onClick={() => handleSubmit('Approved')}>
                                    <img src={UrlHelper.getUrlPath(config.buttons.approve.iconUrl, window.configUrl)} />
                                </IconButton>
                            </CustomTooltip>
                        ) : null}
                        {formValues['statusid'] != 2 ? (
                            <CustomTooltip title={config.buttons.reject.label}>
                                <IconButton className={'small-button red'} data-testid={`iconButton-reject`}  onClick={() => handleSubmit('Rejected')}>
                                    <img src={UrlHelper.getUrlPath(config.buttons.reject.iconUrl, window.configUrl)} />
                                </IconButton>
                            </CustomTooltip>
                        ) : null}
                    </Grid>: null}
            </Grid>
        </Box>
    );
};

export default EditActPanel;
