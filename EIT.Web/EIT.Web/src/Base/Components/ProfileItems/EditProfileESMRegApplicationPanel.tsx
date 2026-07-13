import React, { useEffect, useState } from 'react';
import { Box, Button, Typography, Grid, IconButton } from '@mui/material';
import axios from 'axios';
import ActionsController from '../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/ActionsController/ActionsController';
import EventsManager from '../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/ActionsController/EventsManager';
import {
    AttachmentConfig,
    FieldConfig,
    FormAttachmentDownload,
    FormDateField,
    FormErrorField,
    FormLinkField,
    FormTextField,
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
        inProgress: { label: string; value: number };
        registered: { label: string; value: number };
        rejected: { label: string; value: number };
        cancel: { label: string; iconUrl: IUrlInfo };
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
    ESMRegApplications: 'esm_reg_applications',
};

interface IButtonPath {
    ESMRegApplications: string;
}

const EditProfileESMRegApplicationPanel: React.FC<Props> = ({ config, panelKey }) => {
    const [formValues, setFormValues] = useState<Record<string, any>>({});
    const [loading, setLoading] = useState<any>(true);
    const [error, setError] = useState<string>('');
    const [activityId, setActivityId] = useState<string>('');

    const targetField = config.updateField || '';

    useEffect(() => {
        EventsManager.on('esmRegApplicationsAttachCompleted', (data) => {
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

    const handleSubmit = (status: number) => {
        if (formValues && formValues['serviceObjectId']) {
            const payload = {
                objectid: formValues['serviceObjectId'],
                [targetField.toLowerCase()]: status,
            };
            setLoading(true);
            axios
                .post(config.updateUrl, payload)
                .then((response) => {
                    var result = response?.data?.updateResults as any;
                    if (result && result[0] && result[0].success) {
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

    const renderButtons = (attribute: string | number) => {
        let value = attribute.toString();
        return (
            <>
                {value === '1' ? (
                    <Grid container item xs={12}>
                        <Grid item container xs={12}>
                            <Grid item xs={12} justifyContent="center" display="flex" padding="0px 16px">
                                <Button
                                    variant="contained"
                                    key="inProgress"
                                    className={'submit-small-button'}
                                    style={{ flex: '0.5' }}
                                    size="small"
                                    onClick={() => handleSubmit(config.buttons.inProgress.value)}
                                >
                                    {config.buttons.inProgress.label}
                                </Button>
                            </Grid>
                        </Grid>
                    </Grid>
                ) : null}
                {value === '2' ? (
                    <Grid container item xs={12}>
                        <Grid item container xs={12} spacing={2}>
                            <Grid item xs={6} justifyContent="center" display="flex">
                                <Button
                                    variant="contained"
                                    key="registered"
                                    className={'submit-small-button'}
                                    style={{ flex: '1' }}
                                    size="small"
                                    onClick={() => handleSubmit(config.buttons.registered.value)}
                                >
                                    {config.buttons.registered.label}
                                </Button>
                            </Grid>
                            <Grid item xs={6} justifyContent="center" display="flex">
                                <Button
                                    variant="contained"
                                    key="rejected"
                                    className={'submit-small-button'}
                                    style={{ flex: '1' }}
                                    size="small"
                                    onClick={() => handleSubmit(config.buttons.rejected.value)}
                                >
                                    {config.buttons.rejected.label}
                                </Button>
                            </Grid>
                        </Grid>
                    </Grid>
                ) : null}
            </>
        );
    };

    return (
        <Box className={'content-panel'}>
            {loading ? <Loader size="60px" /> : null}
            <Grid container spacing={2}>
                <Grid item xs={12} style={{ textAlign: 'center', position: 'relative', paddingBottom: '15px' }}>
                    <Typography className={'panel-title'}>{config.title}</Typography>
                    <IconButton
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
                    </Grid>
                ))}
                {config?.attachments && config.attachments?.downloadUrl && config.attachments?.label ? (
                    <FormAttachmentDownload formValues={formValues} attachmentConfig={config.attachments} />
                ) : null}
                {error ? <FormErrorField error={error} /> : null}
                {renderButtons(formValues[targetField] || '')}
            </Grid>
        </Box>
    );
};

export default EditProfileESMRegApplicationPanel;
