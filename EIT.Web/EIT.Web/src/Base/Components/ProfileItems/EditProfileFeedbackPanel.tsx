import React, { useEffect, useState } from 'react';
import axios from 'axios';
import {
    MenuItem,
    Select,
    InputLabel,
    FormControl,
    OutlinedInput,
    Button,
    Typography,
    Grid,
    Box,
    IconButton
} from '@mui/material';
import ActionsController from '../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/ActionsController/ActionsController';
import EventsManager from '../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/ActionsController/EventsManager';
import {
    AttachmentConfig,
    FieldConfig,
    FormAttachmentField,
    FormDateField,
    FormErrorField,
    FormLinkField,
    FormTextField,
    FormYesNoField,
} from './helper';
import Loader from '../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/Base/components/Loading/Loader';
import UrlHelper from '../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/Base/helpers/UrlHelper';
import { IUrlInfo } from '../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/Base/interfaces/reducers/IAppConfig';

interface Config {
    updateUrl: string;
    updateField: string;
    updateActionLabel: string;
    options: Record<string, string>[];
    title: string;
    fields: Record<string, FieldConfig>;
    editFields: Record<string, FieldConfig>;
    attachments: AttachmentConfig;
    buttons: {
        save: { label: string; };
        cancel: { label: string, iconUrl: IUrlInfo };
    };
    messages: {
        required: string;
        attachmentsError: string;
        error: string;
    };
}

interface Props {
    config: Config;
    panelKey: string;
}

interface IResponseData {
    issuccessful: boolean;
    message: string;
}

const buttonPath = {
    AllReceivedFeedback: 'all_received_feedback',
};

interface IButtonPath {
    AllReceivedFeedback: string;
}

const EditProfileFeedbackPanel: React.FC<Props> = ({ config, panelKey }) => {
    const [formValues, setFormValues] = useState<Record<string, any>>({});
    const [loading, setLoading] = useState<any>(true);
    const [error, setError] = useState<string>('');
    const [activityId, setActivityId] = useState<string>('');

    const targetField = config.updateField || '';

    useEffect(() => {
        EventsManager.on('feedbackAttachCompleted', (data) => {
            setLoading(false);
            if (data?.feature && data.feature?.attributes) {
                setFormValues(data.feature.attributes);
                setError('');
                setActivityId(data.activityId || '');
            }
            if (data?.hasError) {
                setError(config.messages.attachmentsError);
            }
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
    const handleSubmit = () => {
        if (formValues && formValues['objectid']) {
            const payload = {
                objectid: formValues['objectid'],
                [targetField.toLowerCase()]: formValues[targetField],
            };
            setLoading(true);
            axios
                .post(config.updateUrl, payload)
                .then((response) => {
                    var result = response?.data as any;
                    if (result) {
                        setLoading(false);

                        const key = buttonPath[activityId as keyof IButtonPath];
                        if (key) {
                            ActionsController.trigger({
                                activity: 'buttonClicked',
                                buttonPath: `panels/profileTab/${key}`,
                            });
                            ActionsController.sbMessages.showMessage('editStatusSuccess');
                            handleCloseButton();
                        }
                    } else {
                        setLoading(false);
                        setError(config.messages.error);
                    }
                })
                .catch((error) => {
                    setLoading(false);
                    setError(config.messages.error);
                    console.error('Error submitting form:', error);
                });
        }
    };

    const renderButtons = () => {
        return (
            <>
                <Grid container item xs={12}>
                    <Grid item container xs={12}>
                        <Grid item xs={12} justifyContent="center" display="flex">
                            <Button
                                variant="contained"
                                key="inactive"
                                className={'submit-small-button'}
                                style={{ flex: '0.5'}}
                                size="small"
                                onClick={() => handleSubmit()}
                            >
                                {config.buttons.save.label}
                            </Button>
                        </Grid>
                    </Grid>
                </Grid>
            </>
        );
    };

    return (
        <Box className={'content-panel'}>
            {loading ? (
                <Loader size="60px" />
            ) : null}
            <Grid container spacing={2}>
                <Grid item xs={12} style={{ textAlign: 'center', position: 'relative', paddingBottom: '15px' }}>
                    <Typography
                        className={'panel-title'}
                    >
                        {config.title}
                    </Typography>
                    <IconButton style={{ position: 'absolute', top: '0px', right: '0px', marginTop: '8px' }} onClick={handleCloseButton}>
                        <img
                            style={{ height: '25px' }}
                            src={UrlHelper.getUrlPath(config.buttons.cancel.iconUrl as IUrlInfo, window.configUrl)}
                        />
                    </IconButton>
                </Grid>
                {Object.entries(config.fields).map(([key, field]) => (
                    <Grid item xs={12} key={key}>
                        {field.type === 'text' && (
                            
                            <FormTextField
                                field={field}
                                fieldKey={key}
                                value={formValues[key]}
                                handleChange={() => {}}
                                disabled={true}
                            />
                            
                        )}
                        {field.type === 'date' && (
                            <FormDateField
                                field={field}
                                fieldKey={key}
                                value={formValues[key]}
                                handleChange={() => {}}
                                disabled={true}
                            />
                        )}
                        {field.type == 'hyperlinkPreview' && <FormLinkField field={field} value={formValues[key]} />}
                        {field.type === 'dropdown' && field.options && (
                            <FormControl fullWidth>
                                <InputLabel className={'labelCreatePanel'}>{field.label}</InputLabel>
                                <Select
                                    value={formValues[key] || ''}
                                    style={{ padding: '0px 5px' }}
                                    onChange={(e) => handleChange(key, e.target.value)}
                                    input={<OutlinedInput label={field.label} className={'textFieldCreatePanel'} />}
                                >
                                    {Object.entries(field.options).map(([val, label]) => (
                                        <MenuItem key={val} value={val}>
                                            {label}
                                        </MenuItem>
                                    ))}
                                </Select>
                            </FormControl>
                        )}
                    </Grid>
                ))}
                {config?.attachments && config.attachments?.downloadUrl && config.attachments?.label ? (
                    <FormAttachmentField formValues={formValues} attachmentConfig={config.attachments} />
                ) : null}
                {error ? <FormErrorField error={error} /> : null}
                {renderButtons()}
            </Grid>
        </Box>
    );
};

export default EditProfileFeedbackPanel;
