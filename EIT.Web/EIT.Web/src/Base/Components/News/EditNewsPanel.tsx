import React, { useEffect, useRef, useState } from 'react';
import ActionsController from '../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/ActionsController/ActionsController';
import axios from 'axios';
import RichTextFormEdit from './RichTextFormEdit';
import Loader from '../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/Base/components/Loading/Loader';
import UrlHelper from '../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/Base/helpers/UrlHelper';
import { IUrlInfo } from '../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/Base/interfaces/reducers/IAppConfig';
import { useAuth } from '../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/Context/AuthContext';
import EventsManager from '../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/ActionsController/EventsManager';
import { Button, Typography, Grid, Box, IconButton, List, ListItem, ListItemText, Link } from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';

interface FieldConfig {
    label: string;
    type: 'text' | 'dropdown';
    textOptions: true;
    multiline?: number;
    required?: boolean;
    options?: Record<string, string>;
    url?: string;
    keyFieldName: string;
    valueFieldName: string;
    keyValueName: string;
}

interface Config {
    url: string;
    sketchId: string;
    numberOfAttachments?: number;
    attachUrl: string;
    filesUrl: string;
    filesListUrl: string;
    title: string;
    attachLabel: string;
    buttonLabelSelect: string;
    buttonLabelChange: string;
    fields: Record<string, FieldConfig>;
    buttons: {
        save: { label: string };
        cancel: { label: string; iconUrl: IUrlInfo };
    };
    messages: Record<string, string>;
    placeholderBg: string;
    placeholderEn: string;
    infoText: string;
    errorMessage: string;
    errorFormatString: string;
}

interface Props {
    config: Config;
    panelKey: string;
}

interface IResponseData {
    isSuccessful: boolean;
    message: string;
    data: any;
}

export interface ICreateProps {
    titleBg: string;
    bodyBg: string;
    titleEn: string;
    bodyEn: string;
    // status: string;
    // createdOn: number;
}

const defaultCreateProps: ICreateProps = {
    titleBg: '',
    bodyBg: '',
    titleEn: '',
    bodyEn: '',
    // status: "",
    // createdOn: Date.now()
};
interface IFileInfo {
    id: string,
    name: string,
    url: string, 
}
const EditNewsPanel: React.FC<Props> = ({ config, panelKey }) => {
    const [formValues, setFormValues] = useState<Record<string, any>>();
    const [loading, setLoading] = useState<any>(null);
    const [error, setError] = useState<string>('');
    const { hasRole } = useAuth();

    const fileInputRef = useRef(null);
    const [files, setFiles] = useState<Array<IFileInfo>>([]);
    const [adds, setAdds] = useState<Array<string>>([]);
    const [remove, setRemove] = useState<Array<string>>([]);
    const [copied, setCopied] = useState(false);

    useEffect(() => {
        EventsManager.on('setEditNewsEnd', (data) => {
            if (data && data[0] && data[0][0] && data[0][0].features && data[0][0].features[0])
                setFormValues(data[0][0].features[0].attributes);
                if(data[0][0].features[0].attributes['id']) {
                    getFiles(data[0][0].features[0].attributes['id']);
                }
        });
    }, []);

    const handleCloseButton = () => {
        ActionsController.trigger({
            activity: 'buttonClicked',
            buttonPath: `panels/${panelKey}/closeButton`,
        });
    };

    const handleFormValuesChange = (value: any) => {
        setFormValues(value);
    };

    const handleFormChange = (key: string, value: string) => {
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
        payload['addedAttachmentIds'] = adds;
        payload['removedAttachmentIds'] = remove;
        handleSubmit(config.url, payload);
    };

    const handleSubmit = (url: string, payload: any) => {
        axios
            .post(url, payload)
            .then((response) => {
                var result = response.data as IResponseData;
                if (result && result.isSuccessful) {
                    setLoading(false);
                    if (hasRole('EIT_Admin')) {
                        ActionsController.trigger({
                            buttonPath: 'panels/profileTab/all_news',
                            activity: 'buttonClicked',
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

    const handleSelectClick = () => {
        fileInputRef?.current?.click();
    };

    const handleFileChange = async (event: any) => {
        const file = event.target.files[0];
        if (!file) return;

        const formData = new FormData();
        formData.append('file', file);

        try {
            const res = await axios.post(config.attachUrl, formData, {
                headers: { 'Content-Type': 'multipart/form-data' },
            });

            const newId = res.data.itemId;
            const url = res.data.link;

            const newFile = {
                id: newId,
                name: file.name,
                url: url,
            };

            setFiles((prev) => [...prev, newFile]);
            setAdds((prev) => [...prev, newId]);
        } catch (err) {
            console.error('Upload failed', err);
        }
        event.target.value = null;
    };

    const getFiles = (id: string) => {
        try {
            axios.get(`${config.filesListUrl}?id=${id}`).  then((res) => {
                const newFiles = res.data.map((file: any) => ({
                    id: file.itemId,
                    name: file.attName,
                    url: file.link,
                }));
                setFiles(newFiles);
            });
        } catch (err) {
            console.error('Upload failed', err);
        }
    };

    const handleDelete = (fileId: string) => {
        setFiles((prev) => prev.filter((f) => f.id !== fileId));
        if (adds.includes(fileId)) {
            setAdds((prev) => prev.filter((id) => id !== fileId));
        } else {
            setRemove((prev) => [...prev, fileId]);
        }
    };

    const handleCopy = async (url: string) => {
        try {
            await navigator.clipboard.writeText(url);
            setCopied(true);

            setTimeout(() => setCopied(false), 1500);
        } catch (err) {
            console.error('Copy failed', err);
        }
    };

    return (
        <Box className={'content-panel'}>
            {loading || !formValues ? <Loader size="60px" /> : null}
            {formValues ? (
                <Grid container spacing={2}>
                    <Grid item xs={12} style={{ textAlign: 'center', position: 'relative', paddingBottom: '16px' }}>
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
                    {config.infoText ? (
                        <Grid item xs={12}>
                            <Typography className={'text'}>{config.infoText}</Typography>
                        </Grid>
                    ) : null}
                    <RichTextFormEdit
                        initialValue={formValues['title']}
                        onChange={handleFormChange}
                        placeholderBg={config.placeholderBg}
                        placeholderEn={config.placeholderEn}
                        value={formValues as any}
                    />
                    {/* {config.numberOfAttachments && config.numberOfAttachments > 0 && (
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
                )} */}
                    {error ? (
                        <Grid item xs={12} style={{ textAlign: 'center' }}>
                            <Typography className={'text-highlight red'}>{error}</Typography>
                        </Grid>
                    ) : null}
                    <Grid
                        container
                        item
                        xs={12}
                        alignItems={'center'}
                        justifyContent={'center'}
                        style={{ display: 'flex', gap: '16px', flexDirection: 'row' }}
                    >
                        <Grid item alignItems={'center'} display={'flex'} justifyContent={'center'} xs={12}>
                            <Button variant="contained" onClick={handleSelectClick}>
                                {config.attachLabel}
                            </Button>
                            <input type="file" hidden ref={fileInputRef} onChange={handleFileChange} />
                        </Grid>
                        <Grid
                            item
                            alignItems={'center'}
                            display={'flex'}
                            justifyContent={'center'}
                            flexDirection={'column'}
                            xs={12}
                        >
                            {copied && <Typography className={'text-highlight green'}>{config.copyText}</Typography>}
                            <List
                                style={{
                                    width: '100%',
                                }}
                            >
                                {files.map((file) => (
                                    <ListItem
                                        style={{
                                            display: 'flex',
                                            flexDirection: 'column',
                                            justifyContent: 'start',
                                            alignItems: 'start',
                                            padding: '8px',
                                        }}
                                        key={file?.id}
                                        secondaryAction={
                                            <IconButton edge="end" onClick={() => handleDelete(file?.id)}>
                                                <DeleteIcon />
                                            </IconButton>
                                        }
                                    >
                                        <ListItemText
                                            primary={
                                                <Link
                                                    href={`${file?.url}`}
                                                    className={'link'}
                                                    target="_blank"
                                                    style={{ wordWrap: 'break-word', display: 'block' }}
                                                >
                                                    <svg
                                                        width="24"
                                                        height="24"
                                                        viewBox="0 0 24 24"
                                                        fill="none"
                                                        xmlns="http://www.w3.org/2000/svg"
                                                    >
                                                        <g clipPath="url(#clip0_11813_132811)">
                                                            <path
                                                                opacity="0.87"
                                                                d="M17 7H13V9H17C18.65 9 20 10.35 20 12C20 13.65 18.65 15 17 15H13V17H17C19.76 17 22 14.76 22 12C22 9.24 19.76 7 17 7ZM11 15H7C5.35 15 4 13.65 4 12C4 10.35 5.35 9 7 9H11V7H7C4.24 7 2 9.24 2 12C2 14.76 4.24 17 7 17H11V15ZM8 11H16V13H8V11Z"
                                                                fill="#0288D1"
                                                            />
                                                        </g>
                                                        <defs>
                                                            <clipPath id="clip0_11813_132811">
                                                                <rect width="24" height="24" fill="white" />
                                                            </clipPath>
                                                        </defs>
                                                    </svg>
                                                    {file?.name}
                                                </Link>
                                            }
                                        />
                                        <Typography
                                            component="span"
                                            onClick={() => handleCopy(file?.url)}
                                            title={file?.url}
                                            sx={{
                                                cursor: 'pointer',
                                                color: 'primary.main',
                                                textDecoration: 'underline',
                                                wordBreak: 'break-all',
                                            }}
                                        >
                                            {config.copyTextLabel}
                                        </Typography>
                                    </ListItem>
                                ))}
                            </List>
                        </Grid>
                    </Grid>

                    <Grid
                        item
                        xs={12}
                        alignItems={'center'}
                        justifyContent={'center'}
                        style={{ display: 'flex', gap: '16px', flexDirection: 'row' }}
                    >
                        <Button
                            variant="contained"
                            onClick={handleSubmitWithDocuments}
                            className={'submit-small-button'}
                        >
                            {config.buttons.save.label}
                        </Button>
                    </Grid>
                </Grid>
            ) : null}
        </Box>
    );
};

export default EditNewsPanel;
