import React, { useEffect, useState } from 'react';
import { styled } from '@mui/material/styles';
import { Typography, Grid, Link, Button, Card, CardContent, TextField, Dialog, AppBar, Toolbar, IconButton } from '@mui/material';
import { IButtonInfo, ICodedValues, IUrlInfo } from '../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/Base/interfaces/reducers/IAppConfig';
import UrlHelper from '../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/Base/helpers/UrlHelper';
import SelectPicker from '../Broadband/SelectPicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import bgLocale from 'date-fns/locale/bg';
import ActionsControllerEIT from '../../../ActionsControllerEIT';
import { attachXml, b64toBlob, generateXml, IService53Params, signXML, toBase64 } from './ServicesHelper';
import { useAuth } from '../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/Context/AuthContext';
import axios from 'axios';
import parse from 'html-react-parser';
import CloseIcon from '@mui/icons-material/Close';
import { CustomTooltip } from '../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/Base/components/Widgets/CustomMaterialTooltip';
import InfoIcon from '@mui/icons-material/Info';
import CopyTextField from './CopyTextField';

const UploadInput = styled('input')({
    clip: 'rect(0 0 0 0)',
    clipPath: 'inset(50%)',
    height: 1,
    overflow: 'hidden',
    position: 'absolute',
    bottom: 0,
    left: 0,
    whiteSpace: 'nowrap',
    width: 1,
});

interface Config {
    title: string;
    documentsUploadUrl: string;
    importDataUrl: string;
    jobStatusUrl: string;
    fileFormatOptions: Record<string, string>;
    infrastructureTypeOptions: Record<string, string>;
    requirementsLabels: Record<string, string>;
    requirementsLinks: Record<string, IUrlInfo>;
    sampleDataLinks: Record<string, IUrlInfo>;
    credibilityOptions: Record<string, string>;
    insertOptions: Record<string, string>;
    maxFileSizeMB: number;
    jobTimeoutInMinutes: number;
     intro1: string;
    intro2: string;
    intro3: string;
    labelFormat: string;
    labelType: string;
    labelRequirement: string;
    labelSampleData: string;
    labelUpload: string;
    labelSubmit: string;
    buttonLabelSignature: string;
    signRequirementLabel: string;
    cardTitle: string;
    cardLabelAccuracy: string;
    cardLabelMethod: string;
    cardLabelKeywords: string;
    cardLabelToDate: string;
    cardFileName: string;
    cardFileSize: string;
    errorFileFormat: string;
    errorFileSize: string;
    errorMessageField: string;
    errorRequiredField: string;
    errorApiMsg: string;
    errorFileValidation: string;
    successApiMsg: string;
    signInfoButton: IButtonInfo;
    signInfoTitle: string;
    signInfoContent: IUrlInfo
}

interface Props {
    config: Config;
    serviceKey: string;
    uploadDocumentUrl: string;
    disableNextButton?: (disable: boolean) => void;
    result: any;
    requestSend: (params: any, file: File, files?: File[]) => void;
}

const defaultOption: ICodedValues = { code: '', name: '' };

const createOptions = (options: Record<string, string>) => {
    const _options: ICodedValues[] = [defaultOption];
    if (options) {
        for (const key in options) {
            _options.push({ code: key, name: options[key] });
        }
    }
    return _options;
};

export interface IUploadData {
    files: File[];
    uploadType: string;
}

export interface IImportData {
    revisionDate: number;
    credibility: string;
    keywords: string;
    deleteBeforeInsert: string;
    uploadedFileId: string;
}

interface IImportValidation {
    revisionDate: string;
    credibility: string;
    deleteBeforeInsert: string;
}

const defaultUploadData = {
    files: [],
    uploadType: 'ImportData',
} as IUploadData;

const defaultImportData = {
    revisionDate: Date.now(),
    credibility: '',
    keywords: '',
    deleteBeforeInsert: '',
    uploadedFileId: ''
} as IImportData;

const defaultImportValidation = {
    revisionDate: '',
    credibility: '',
    deleteBeforeInsert: '',
} as IImportValidation;

const ImportCSV: React.FC<Props> = ({ config, serviceKey, uploadDocumentUrl, requestSend, disableNextButton, result }) => {
    const [fileValidationError, setFileValidationError] = useState<string>('');
    const [importValidationError, setImportValidationError] = useState<IImportValidation>(defaultImportValidation);
    const [uploadData, setUploadData] = useState<IUploadData>(defaultUploadData);
    const [importData, setImportData] = useState<IImportData>(defaultImportData);

    const [signInfoText, setSignInfoText] = React.useState<string>('');
    const [openDialog, setOpenDialog] = React.useState<boolean>(false);
    const [errorMessage, setErrorMessage] = React.useState<string>('');
    const { isAuthenticated, hasRole} = useAuth();
    const credibilityOptions: ICodedValues[] = createOptions(config.credibilityOptions);
    const insertOptions: ICodedValues[] = createOptions(config.insertOptions);

    useEffect(() => {
        if (disableNextButton) {
            if(result) {
                disableNextButton(false);
            } else {
                disableNextButton(true);
            }
        }
        if(ActionsControllerEIT.selectedService[serviceKey].importData) {
            setImportData(ActionsControllerEIT.selectedService[serviceKey].importData!);
        }
         if(ActionsControllerEIT.selectedService[serviceKey].uploadData) {
            setUploadData(ActionsControllerEIT.selectedService[serviceKey].uploadData!);
        }
    }, []);

    useEffect(() => {
        if (disableNextButton) {
            if(result) {
                disableNextButton(false);
            } else {
                disableNextButton(true);
            }
        }
        setErrorMessage(getResultErrorMessage(result)); 
    }, [result]);

    useEffect(() => {
        ActionsControllerEIT.selectedService[serviceKey].importData = importData;
        ActionsControllerEIT.selectedService[serviceKey].uploadData = uploadData;
    }, [importData, uploadData]);

    const handleClickSignInfo = () => {
        if (!signInfoText)
            axios
                .get(UrlHelper.getUrlPath(config.signInfoContent, window.configUrl))
                .then((response) => {
                    setSignInfoText(response.data);
                    setOpenDialog(true);
                });
        else {
            setOpenDialog(true);
        }
    };

    const handleCloseDialog = () => {
        setOpenDialog(false);
    };
    const isValidSubmitData = uploadData.files[0] && uploadData.files[0]?.name
        && importData.credibility && importData.deleteBeforeInsert
        && importData.revisionDate;

    // useEffect(() => {
    //     console.log(ActionsControllerEIT.selectedService);
    // }, [ActionsControllerEIT.selectedService]);

    const handleFileChange = (event: any) => {
        if (event.target.files && event.target.files.length) {
            const file = event.target.files[0] as File;
            if (!file.name.toLowerCase().endsWith('.zip')) {
                resetData(config.errorFileFormat);
                return;
            }
            const maxAllowedSize = config.maxFileSizeMB * 1024 * 1024;
            if (file.size > maxAllowedSize) {
                resetData(config.errorFileSize);
                return;
            }
            setUploadData({ ...uploadData, files: [file] });
            setFileValidationError('');
            return;
        }
        resetData('');
    };

    const resetData = (fileErrorMsg: string) => {
        setUploadData(defaultUploadData);
        setImportData(defaultImportData);
        setFileValidationError(fileErrorMsg);
    };

    const getResultErrorMessage = (result: any) => {
        if (result && result.gpJobStatus && !result.gpJobStatus.success) {
            return result.gpJobStatus[config.errorMessageField] || config.errorApiMsg;
        } 
        return '';
    }

    const handleImportData = (value: any, key: keyof IImportData | keyof IImportValidation, options?: ICodedValues[],) => {
        if (options?.length) {
            const found = options.find((o) => o.code === value);
            if (found && importData[key] !== value) {
                setImportData({ ...importData, [key]: found.code });
            }
        } else if (importData[key] !== value) {
            setImportData({ ...importData, [key]: value });
        }
        if (importValidationError.hasOwnProperty(key)) {
            if (value) {
                setImportValidationError({ ...importValidationError, [key]: '' });
            } else {
                setImportValidationError({ ...importValidationError, [key]: config.errorRequiredField });
            }
        }
    };

    const handleSubmit = async (uploadData: IUploadData, importData: IImportData) => {
        const serviceObject = { ...ActionsControllerEIT.selectedService[serviceKey].serviceObject } as any;
        let attachmentPromises: Promise<void>[] = [];
        const attachmentsIds = {
            protocolFileId: "",
            protocol53FileId: "",
            informationFileId: "",
            uploadedFileId: ""
        }
        
        var xml = generateXml(serviceObject, serviceKey);
        Object.keys(serviceObject).map((key) => {
            if ((key === "protocolFileId" || key === "informationFileId" || key === "protocol53FileId") && serviceObject[key]) {
                const formData = new FormData();
                formData.append('File', serviceObject[key]);
                attachmentPromises.push(
                    attachXml(uploadDocumentUrl, formData, `${serviceKey}general`).then((response: any) => {
                        serviceObject[key] = response.attachmentId;
                        if (key === "protocolFileId") {
                            attachmentsIds.protocolFileId = response.attachmentId;
                        }
                        if (key === "protocol53FileId") {
                            attachmentsIds.protocol53FileId = response.attachmentId;
                        }
                        if (key === "informationFileId") {
                            attachmentsIds.informationFileId = response.attachmentId;
                        }
                    }),
                );
            }
        });
        await Promise.all(attachmentPromises);

        const formData = new FormData();
        formData.append('File', uploadData.files[0]);
        attachXml(uploadDocumentUrl, formData, `${serviceKey}import`).then((response: any) => {
            attachmentsIds.uploadedFileId = response.attachmentId;

            if (!attachmentsIds.informationFileId || !attachmentsIds.uploadedFileId) {
                return;
            }

            if (!isValidSubmitData) {
                return;
            }
            const params = {
                ...serviceObject,
                importParams: {
                    ...importData,
                    credibility: Number(importData.credibility),
                    deleteBeforeInsert: Number(importData.deleteBeforeInsert) ? 'Yes' : 'No',
                    uploadedFileId: response.attachmentId,
                },
            };
            if (isAuthenticated && hasRole('EIT_Admin')) {
                var blob = b64toBlob(toBase64(xml), 'text/xml', 512);
                requestSend(params, blob);
                return;
            }
            signXML(xml).then((signedXml) => {
                var blob = b64toBlob(signedXml, 'text/xml', 512);
                requestSend(params, blob);
            }).catch((error: any) => {
                console.error('Error signing XML:', error);
            });
        });
    };
    const renderFileCard = (files: File[]) => {
        const file = files[0];
        if (file && file.name && file.size) {
            const name = config.cardFileName + file.name;
            const size = config.cardFileSize + Math.round((file.size / (1024 * 1024)) * 100) / 100 + ' MB';
            return (
                <Grid item container xs={12} spacing={2}>
                    <Grid item xs={12}>
                        <Card sx={{ width: '100%', backgroundColor: 'beige' }}>
                            <CardContent>
                                <Typography className={'text'}>{name}</Typography>
                                <Typography className={'text'}>{size}</Typography>
                            </CardContent>
                        </Card>
                    </Grid>
                    <Grid item xs={12}>
                        <LocalizationProvider dateAdapter={AdapterDateFns} adapterLocale={bgLocale}>
                            <DatePicker
                                sx={{ width: '100%' }}
                                className={'datePickerCreatePanel'}
                                format="dd/MM/yyyy"
                                label={config.cardLabelToDate}
                                slotProps={{
                                    textField: {
                                        
                                        inputProps: {'data-testid':`datePicker-import`},
                                        style: { width: '100%' },
                                        className: 'textFieldCreatePanel',
                                        error: importValidationError.revisionDate ? true : false,
                                        InputLabelProps: { className: 'labelCreatePanel' },
                                        onBlur: (e) => {
                                            const value = e.currentTarget.value.trim();
                                            const incomplete = /[YMD]/i.test(value);
                                            if (!value || incomplete) {
                                                handleImportData(null, 'revisionDate');
                                            }
                                        },
                                    },
                                }}
                                value={importData.revisionDate || null}
                                onChange={(value, context) => {
                                    if (!context.validationError) {
                                        handleImportData(value ? value.getTime() : null, 'revisionDate');
                                    }
                                }}
                            />
                        </LocalizationProvider>
                    </Grid>
                    <Grid item xs={12}>
                        <SelectPicker
                            id="credibility-select"
                            required={true}
                            options={credibilityOptions}
                            field={undefined}
                            value={credibilityOptions.find((o) => o.code === importData.credibility)?.code || ''}
                            label={config.cardLabelAccuracy}
                            errorMessage={importValidationError.credibility}
                            handleOnBlur={(value: any) => handleImportData(value, 'credibility', credibilityOptions)}
                        />
                    </Grid>
                    <Grid item xs={12}>
                        <TextField
                            id="keywords-input"
                            fullWidth
                            variant="outlined"
                            className={'textFieldCreatePanel'}
                            inputProps={{'data-testid': `textInput-keywords` }}
                            InputLabelProps={{ className: "labelCreatePanel" }}
                            value={importData.keywords || ''}
                            label={config.cardLabelKeywords}
                            onChange={(event: any) => handleImportData(event.target.value, 'keywords')}
                            onBlur={(event: any) => handleImportData(event.target.value, 'keywords')}
                        />
                    </Grid>
                    <Grid item xs={12}>
                        <SelectPicker
                            id="insert-select"
                            required={true}
                            options={insertOptions}
                            field={undefined}
                            value={insertOptions.find((o) => o.code === importData.deleteBeforeInsert)?.code || ''}
                            label={config.cardLabelMethod}
                            errorMessage={importValidationError.deleteBeforeInsert}
                            handleOnBlur={(value: any) => handleImportData(value, 'deleteBeforeInsert', insertOptions)}
                        />
                    </Grid>
                </Grid>
            );
        }
        return null;
    };

    return (
        <Grid sx={{ position: 'relative' }}>
            <Grid
                container
                spacing={2}
                sx={{ padding: '16px 24px', overflow: 'unset' }}
            >
                <Grid item xs={12}>
                    <Typography className={'text'} style={{ fontWeight: 'bold' }}>
                        {config.title}
                    </Typography>
                    <Typography className={'text'}>{config.intro1}</Typography>
                    <Typography className={'text'}>{config.intro2}</Typography>
                    <Link className={'link'} href={UrlHelper.getUrlPath(config.requirementsLinks["99"], window.configUrl)} target="_blank"
                        rel="noreferrer" >
                        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                            <g clipPath="url(#clip0_11813_132811)">
                                <path opacity="0.87" d="M17 7H13V9H17C18.65 9 20 10.35 20 12C20 13.65 18.65 15 17 15H13V17H17C19.76 17 22 14.76 22 12C22 9.24 19.76 7 17 7ZM11 15H7C5.35 15 4 13.65 4 12C4 10.35 5.35 9 7 9H11V7H7C4.24 7 2 9.24 2 12C2 14.76 4.24 17 7 17H11V15ZM8 11H16V13H8V11Z" fill="#0288D1"/>
                            </g>
                            <defs>
                                <clipPath id="clip0_11813_132811">
                                    <rect width="24" height="24" fill="white"/>
                                </clipPath>
                            </defs>
                        </svg>
                        {config.intro3}
                    </Link>
                </Grid>
                <Grid item container xs={12} direction={'column'}>
                    <Typography className={'text-highlight'}>
                        {config.requirementsLabels["1"]}
                    </Typography>
                    <Link
                        className={'link'}
                        href={UrlHelper.getUrlPath(config.requirementsLinks["1"], window.configUrl)}
                        target="_blank"
                        rel="noreferrer"
                    >
                        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                            <g clipPath="url(#clip0_11813_132811)">
                                <path opacity="0.87" d="M17 7H13V9H17C18.65 9 20 10.35 20 12C20 13.65 18.65 15 17 15H13V17H17C19.76 17 22 14.76 22 12C22 9.24 19.76 7 17 7ZM11 15H7C5.35 15 4 13.65 4 12C4 10.35 5.35 9 7 9H11V7H7C4.24 7 2 9.24 2 12C2 14.76 4.24 17 7 17H11V15ZM8 11H16V13H8V11Z" fill="#0288D1"/>
                            </g>
                            <defs>
                                <clipPath id="clip0_11813_132811">
                                    <rect width="24" height="24" fill="white"/>
                                </clipPath>
                            </defs>
                        </svg>
                        {config.labelRequirement}
                    </Link>
                    <Link
                        target="_blank"
                        rel="noreferrer"
                        className={'link'}
                        href={UrlHelper.getUrlPath(config.sampleDataLinks["1"], window.configUrl)}
                    >
                        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                            <g clipPath="url(#clip0_11813_132811)">
                                <path opacity="0.87" d="M17 7H13V9H17C18.65 9 20 10.35 20 12C20 13.65 18.65 15 17 15H13V17H17C19.76 17 22 14.76 22 12C22 9.24 19.76 7 17 7ZM11 15H7C5.35 15 4 13.65 4 12C4 10.35 5.35 9 7 9H11V7H7C4.24 7 2 9.24 2 12C2 14.76 4.24 17 7 17H11V15ZM8 11H16V13H8V11Z" fill="#0288D1"/>
                            </g>
                            <defs>
                                <clipPath id="clip0_11813_132811">
                                    <rect width="24" height="24" fill="white"/>
                                </clipPath>
                            </defs>
                        </svg>
                        {config.labelSampleData}
                    </Link>
                </Grid>
                {fileValidationError ? (
                    <Grid item xs={12} sx={{ padding: '16px', textAlign: 'center' }}>
                        <Typography  className={'text'} sx={{  color: 'red' }}>{fileValidationError}</Typography>
                    </Grid>
                ) : null}
                <Grid item xs={12} alignItems={'center'} sx={{ display: 'flex' }}>
                    <Button
                        className={'submit-button'}
                        component="label"
                        role={undefined}
                        variant="contained"
                        tabIndex={-1}
                        fullWidth
                        data-testid={`button-changefile`}
                    >
                        {config.labelUpload}
                        <UploadInput
                            type="file"
                            accept='.scv, .zip'
                            onClick={(event) => ((event.target as HTMLInputElement).value = '')}
                            onChange={(event) => handleFileChange(event)}
                        />
                    </Button>
                </Grid>
                {renderFileCard(uploadData.files)}
                {errorMessage ? (
                <Grid container item xs={12} style={{ padding: '8px'}}>
                    <Grid item xs={12} style={{ padding: '8px'}}>
                        <Typography className={'text-highlight red'}>{config.errorFileValidation}</Typography>
                    </Grid>  
                    <Grid item xs={12} style={{ padding: '8px'}}>
                        <CopyTextField value={errorMessage} label="Error Message" />
                    </Grid> 
                </Grid> 
                ) : null}
                 {!hasRole('EIT_Admin') && config.signRequirementLabel?
                    <Grid item xs={12} spacing={1} display={'flex'} justifyContent={'center'} alignItems={'center'}>
                        <Typography className={"text"}>
                            {config.signRequirementLabel}
                        </Typography>
                    </Grid> : null }
                <Grid item xs={12} alignItems={'center'} sx={{ display: 'flex' }}>
                    <Button
                        className={'submit-button'}
                        variant="contained"
                        onClick={() => handleSubmit(uploadData, importData)}
                        fullWidth
                        data-testid={`button-submit`}
                        sx={{ minWidth: '150px', flex: 1 }}
                        disabled={isValidSubmitData ? false : true}
                    >
                        {hasRole('EIT_Admin') ? config.labelSubmit : config.buttonLabelSignature}
                    </Button>
                      {!hasRole('EIT_Admin')?
                        <CustomTooltip title={config.signInfoButton.label}>
                            <IconButton
                                data-testid={`iconButton-signInfo`}
                                className={'navigation-button'}
                                onClick={handleClickSignInfo}
                                style={{ height: '36px', width: '36px', boxShadow: "0px 3px 1px -2px rgba(0, 0, 0, 0.2), 0px 2px 2px 0px rgba(0, 0, 0, 0.14), 0px 1px 5px 0px rgba(0, 0, 0, 0.12)" }}
                                sx={{ ml: 1 }} edge="end">
                                <InfoIcon style={{color: 'white'}}/>
                            </IconButton>
                        </CustomTooltip>: null }
        
                </Grid>
                <Dialog
                    className={'systemInfoDialog'}
                    open={openDialog}
                    onClose={handleCloseDialog}
                    style={{ overflowY: 'hidden' }}>
                    <AppBar sx={{ position: 'relative' }}>
                        <Toolbar className={'system-info-header'}>
                            <Typography>{config.signInfoTitle}</Typography>
                            <IconButton  data-testid={`iconButton-close-dialog`}edge="start" color="inherit" onClick={handleCloseDialog} aria-label="close">
                                <CloseIcon />
                            </IconButton>
                        </Toolbar>
                    </AppBar>
                    {parse(signInfoText)}
                </Dialog>
            </Grid>
        </Grid>
    );
};

export default ImportCSV;
