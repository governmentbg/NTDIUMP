import React, { useEffect, useState } from 'react';
import { Box, Button, Typography, Grid, IconButton } from '@mui/material';
import axios from 'axios';
import ActionsController from '../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/ActionsController/ActionsController';
import EventsManager from '../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/ActionsController/EventsManager';
import {
    AttachmentConfig,
    FieldConfig,
    FormDateField,
    FormErrorField,
    FormHtmlField,
    FormTextField,
} from '../ProfileItems/helper';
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
        active: { label: string; value: number };
        inactive: { label: string; value: number };
        cancel: { label: string, iconUrl: IUrlInfo };
    };
    messages: {
        required: string;
        error: string;
    };
}

interface Props {
    config: Config;
    panelKey: string;
}

interface IResponseData {
    isSuccessful: boolean;
    message: string;
}

const buttonPath = {
    AllNews: 'all_news',
};

interface IButtonPath {
    AllNews: string;
}

const EditNewsStatusPanel: React.FC<Props> = ({ config, panelKey }) => {
    const [formValues, setFormValues] = useState<Record<string, any>>({});
    const [loading, setLoading] = useState<any>(true);
    const [error, setError] = useState<string>('');
    const [activityId, setActivityId] = useState<string>('');

    const targetField = config.updateField || '';

    useEffect(() => {
        EventsManager.on('newsStatusAttachCompleted', (data) => {
            setLoading(false);
            if (data?.feature && data.feature?.attributes) {
                setFormValues(data.feature.attributes);
                setError('');
                setActivityId(data.activityId || '');
            }
            if (data?.hasError) {
                setError(config.messages.error);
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
        if (formValues && formValues['id']) {
            const payload = {
                id: formValues['id'],
                [targetField.toLowerCase()]: status,
            };
            setLoading(true);
            axios
                .post(config.updateUrl, payload)
                .then((response) => {
                    var result = response?.data as IResponseData;
                    if (result?.isSuccessful) {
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
                {value === '0' ? (
                    <Grid container item xs={12} >
                        <Grid item container xs={12} spacing={2}>
                            <Grid item xs={6} justifyContent="center" display="flex">
                                <Button
                                    variant="contained"
                                    key="active"
                                    size="small"
                                    onClick={() => handleSubmit(config.buttons.active.value)}
                                    className={'submit-small-button'}
                                    style={{ flex: '1' }}
                                >
                                    {config.buttons.active.label}
                                </Button>
                            </Grid>
                            <Grid item xs={6} justifyContent="center" display="flex">
                                <Button
                                    variant="contained"
                                    key="inactive"
                                    size="small"
                                    onClick={() => handleSubmit(config.buttons.inactive.value)}
                                    className={'submit-small-button'}
                                    style={{ flex: '1' }}
                                >
                                    {config.buttons.inactive.label}
                                </Button>
                            </Grid>
                        </Grid>
                    </Grid>
                ) : null}
                {value === '1' ? (
                    <Grid container item xs={12} >
                        <Grid item container xs={12}>
                            <Grid item xs={12} justifyContent="center" display="flex" padding="0px 16px">
                                <Button
                                    variant="contained"
                                    key="inactive"
                                    size="small"
                                    onClick={() => handleSubmit(config.buttons.inactive.value)}
                                    className={'submit-small-button'}
                                    style={{ flex: '0.5' }}
                                >
                                    {config.buttons.inactive.label}
                                </Button>
                            </Grid>
                        </Grid>
                    </Grid>
                ) : null}
                 {value === '2' ? (
                    <Grid container item xs={12} >
                        <Grid item container xs={12}>
                            <Grid item xs={12} justifyContent="center" display="flex" padding="0px 16px">
                                <Button
                                    variant="contained"
                                    key="active"
                                    size="small"
                                    onClick={() => handleSubmit(config.buttons.active.value)}
                                    className={'submit-small-button'}
                                    style={{ flex: '0.5' }}
                                >
                                    {config.buttons.active.label}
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
                        {field.type == 'html' && <FormHtmlField field={field} value={formValues[key]} />}
                    </Grid>
                ))}
                {/* {config?.attachments && config.attachments?.downloadUrl && config.attachments?.label
          ? <FormAttachmentDownload formValues={formValues} attachmentConfig={config.attachments} />
          : null} */}
                {error ? <FormErrorField error={error} /> : null}
                {renderButtons(typeof formValues[targetField] === 'number' ? formValues[targetField] : '')}
            </Grid>
        </Box>
    );
};

export default EditNewsStatusPanel;
