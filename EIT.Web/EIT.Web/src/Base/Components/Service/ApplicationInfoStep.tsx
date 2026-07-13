import {
    Accordion,
    AccordionDetails,
    Button,
    Grid,
    Stack,
    Typography,
    Link,
    Dialog,
    AppBar,
    Toolbar,
    IconButton,
} from '@mui/material';
import React, { useEffect, useState } from 'react';
import { IApplicationInfoField, IApplicationInfoStep } from './IServicesConfig';
import parse from 'html-react-parser';
import UrlHelper from '../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/Base/helpers/UrlHelper';
import axios from 'axios';
import { renderField } from './Fields/RenderFields';
import { format } from 'date-fns';
import {
    IService51Params,
    IService52Params,
    b64toBlob,
    generateXml,
    signXML,
    toBase64,
} from './ServicesHelper';
import ActionsControllerEIT from '../../../ActionsControllerEIT';
import { IOption } from './Fields/TagSearch';
import { useAuth } from '../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/Context/AuthContext';
import CloseIcon from '@mui/icons-material/Close';
import { CustomTooltip } from '../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/Base/components/Widgets/CustomMaterialTooltip';
import InfoIcon from '@mui/icons-material/Info';

interface OwnProps {
    config: IApplicationInfoStep;
    preview?: boolean;
    serviceKey: string;
    eAuthCheckStatusUrl?: string;
    onClickEAuth?: Function;
    eAuthComplete?: boolean;
    eAuthSuccess?: boolean;
    eAuthUser?: string;
    setEAuthDefault?: Function;
    result?: {
        eDeliveryNumber: string;
        executionStatus: string;
        incomingNumber: string;
    };
    requestSend?: (params: IService51Params | IService52Params, file: File, files?: File[]) => void;
    disableNextButton?: (disable: boolean) => void;
}

interface IServiceParameters {
    [key: string]: string | File | string[] | File[];
}

type Props = OwnProps;
const ApplicationInfoStep = (props: Props) => {
    const [serviceParameters, setServiceParameters] = useState({} as IServiceParameters);
    const [htmlContent, setHtmlContent] = useState('');
    const [result, setResult] = useState<IServiceParameters | null>(null);
    const [files, setFiles] = useState<File[]>([]);
    const { user, isAuthenticated, hasRole } = useAuth();
    const [checkSuccessful, setCheckSuccessful] = useState(false);
    const [signInfoText, setSignInfoText] = React.useState<string>('');
    const [openDialog, setOpenDialog] = React.useState<boolean>(false);

    useEffect(() => {
        const initialParameters: IServiceParameters = {};
        if (props.serviceKey && ActionsControllerEIT.selectedService[props.serviceKey].serviceObject) {
             Object.keys(props.config.fields).forEach((key) => {
                initialParameters[key] = (ActionsControllerEIT.selectedService as any)[props.serviceKey].serviceObject[key] || '';
            });
        } else {
            Object.keys(props.config.fields).forEach((key) => {
                initialParameters[key] = props.config.fields[key].defaultValue || '';
            });
        }
       
        if (props.config.descriptionHtml) {
            let htmlPath = UrlHelper.getUrlPath(props.config.descriptionHtml, window.configUrl);
            getHtmlContent(htmlPath);
        }
        setServiceParameters({...initialParameters});
    }, []);

    useEffect(() => {
        setResult(props.result as any);
        if(props.preview && !props.result) {
            if (props?.disableNextButton) {
                props.disableNextButton(true);
            }
        }
    }, [props.result, props.preview]);

    useEffect(() => {
        if (Object.keys(serviceParameters).length > 0) {
            (ActionsControllerEIT.selectedService as any)[props.serviceKey].serviceObject = serviceParameters;
            validateParameters(serviceParameters, props.config.fields, props.preview);
        }
    }, [serviceParameters, files]);

    useEffect(() => {
        if (user && isAuthenticated) {
            const userParameters = { 
                ...serviceParameters,
                organizationname: user.organization.name || '',
                identificationcode: user.organization.idCode || '',
                contactdata: user.contactData || '',
                authorizedpersonname: user.fullName || '',
                email: user.email || '',
                applicationDate: format(new Date(), 'dd.MM.yyyy HH:mm'),
            };
            Object.keys(props.config.fields).forEach((key) => {
                (userParameters as any)[key] =  (userParameters as any)[key] || (ActionsControllerEIT.selectedService as any)[props.serviceKey].serviceObject[key] || props.config.fields[key].defaultValue || '';
            });
            setServiceParameters(userParameters);
        }
    }, [user]);
     
    const handleClickSignInfo = () => {
        if (!signInfoText)
            axios
                .get(UrlHelper.getUrlPath(props.config.signInfoContent, window.configUrl))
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
    const canSign = () => {
        return new Promise((resolve, reject) => {
            if (props.eAuthCheckStatusUrl) {
                axios.get(props.eAuthCheckStatusUrl).then((response) => {
                    if(response.data?.issuccessful) {
                        resolve(response.data);
                    } else {
                        reject('E-Auth status check failed');
                    }
                }).catch((error) => {
                    reject(error);
                });
            } else {
                resolve(true);
            }
        });
    }

    const validateParameters = (serviceParameters: any, fields: { [key: string]: IApplicationInfoField }, preview: boolean) => {
        let valid = true;
        Object.keys(fields).forEach((key) => {
            const field = fields[key];
            if (field.required && (serviceParameters[key] === undefined || serviceParameters[key] === '' ) && key !== 'attachedFiles') {
                valid = false;
            }
            if(field.required && field.type == 'multipleAttachments') {
                if (files.length < 1) {
                    valid = false;
                }
            }
        });
         if(preview && !props.result) {
                valid = false;
        }
        if (props?.disableNextButton) {
            props.disableNextButton(!valid);
        }
        return valid;
    };

    const getHtmlContent = (htmlPath: string) => {
        axios.get(htmlPath).then((result) => {
            setHtmlContent(result.data);
        });
    };

    const handleOnChange = (value: string | string[] | File[] | File | IOption | IOption[], key: string) => {
        if (typeof value != 'string') {
            // if (value.length > 3) {
            //     return;
            // }
            if (Array.isArray(value) && value[0] instanceof File) {
                if (value.length > 3) {
                    return;
                }
                setFiles(value as File[]);
                setServiceParameters({...serviceParameters, [key]: (value as File[]).map(file => file.name)});
                return;
            }
            if (Array.isArray(value) && !value[0]) {
                setFiles(value as File[]);
                setServiceParameters({...serviceParameters, [key]: (value as File[]).map(file => file.name)});
                return;
            }
            setServiceParameters({...serviceParameters, [key as any]: value});
        } else {
            setServiceParameters({...serviceParameters,
                [key]: value as string | File,
            });
        }
    };

    const handleSendApplication = () => {
        if (!validateParameters(serviceParameters, props.config.fields)) {
            return;
        }
        switch (props.serviceKey) {
            case 'service52':
                var xml = generateXml(serviceParameters as any, props.serviceKey)
                if (isAuthenticated && hasRole('EIT_Admin')) {
                    var blob = b64toBlob(toBase64(xml), 'text/xml', 512);
                     if(props.requestSend)
                            props.requestSend(serviceParameters as any, blob, files);
                    return;
                }
                canSign().then((issSuccess:boolean) => {
                    if(!issSuccess) {
                        setCheckSuccessful(false);
                        if(props.setEAuthDefault) {
                            props.setEAuthDefault();
                        }
                        return;
                    }
                    signXML(xml)
                    .then((signedXml) => {
                        var blob = b64toBlob(signedXml, 'text/xml', 512);
                        if(props.requestSend)
                            props.requestSend(serviceParameters as any, blob, files);
                    })
                    .catch((error) => {
                        console.error('Error signing XML:', error);
                    });
                    
                   
                }).catch((error) => {
                    console.error('E-Auth status check failed:', error);
                });
               
                break;
            // case 'service51':
            //     generateService51XML(serviceParameters as any)
            //         .then((xml) => {
            //             var blob = b64toBlob(toBase64(xml), 'text/xml', 512);
            //             if(props.requestSend)
            //                 props.requestSend(serviceParameters as any, blob);
            //         })
            //         .catch((error) => {
            //             console.error('Error generating XML:', error);
            //         });
            //     break;
        }
    };

    return (
        <Grid style={{ width: '100%' }}>
            {props.config.descriptionHtml && !props.preview ? (
                <Grid style={{ marginBottom: '15px' }}>
                    <Accordion defaultExpanded={true}>
                        <AccordionDetails>{parse(htmlContent)}</AccordionDetails>
                    </Accordion>
                </Grid>
            ) : null}
            <Stack
                direction="row"
                sx={{ flexWrap: 'wrap', gap: '16px', paddingTop: '32px' }}
            >
                {Object.keys(props.config.fields).map((field) => {
                    let value = serviceParameters[field] || props.config.fields[field].defaultValue || '';
                    let fieldConfig = { ...props.config.fields[field] };
                    if (!value) {
                        fieldConfig.disabled = false;
                    }
                    if (props.preview) {
                        fieldConfig.disabled = true;
                    }
                    return renderField(fieldConfig, field, value, handleOnChange, files);
                })}
                 {!checkSuccessful?props.preview && !hasRole("EIT_Admin") && props.config.authLabel && props.config.authInfoLabel && props.config.authButtonLabel? 
                props.eAuthComplete?  
                props.eAuthSuccess?
                   <Grid item xs={12} spacing={1} style={{ marginTop: '20px' }}>
                          <Typography className={"text"}>
                            {props.config.successAuthLabel} 
                        </Typography>
                        <Typography className={"text"}>
                            {props.config.successUserLabel}: {props.eAuthUser}
                        </Typography>
                    </Grid>: 
                    <Grid item xs={12} spacing={1} style={{ marginTop: '20px' }}>
                          <Typography className={"text"}>
                            {props.config.authError} 
                        </Typography>
                    </Grid> :
                    <Grid item xs={12} spacing={1} style={{ marginTop: '20px' }}>
                        <Typography className={"text"}>
                            {props.config.authLabel}
                        </Typography>
                         <Typography className={"text"}>
                            {props.config.authInfoLabel} <Link href="#" onClick={props.onClickEAuth}> {props.config.authButtonLabel}</Link>
                        </Typography>
                    </Grid> 
                : null:null}
                {props.preview && props.serviceKey== 'service52' && !hasRole('EIT_Admin') && props.config.signRequirementLabel?
                    <Grid item xs={12} spacing={1} display={'flex'} justifyContent={'center'} alignItems={'center'}>
                        <Typography className={"text"}>
                            {props.config.signRequirementLabel}
                        </Typography>
                    </Grid> : null }
                {props.preview ? (
                    <Grid
                        style={{
                            width: '100%',
                            display: 'flex',
                            justifyContent: 'center',
                            alignItems: 'center',
                            alignContent: 'center',
                            marginTop: '20px',
                        }}
                    >
                        
                        <Button onClick={handleSendApplication}>{ props.serviceKey == 'service52' && !hasRole('EIT_Admin')?props.config.buttonLabelSignature : props.config.sendApplicationButton.label}</Button>
                        { props.serviceKey == 'service52' && !hasRole('EIT_Admin')?
                            <CustomTooltip title={props.config.signInfoButton.label}>
                                <IconButton
                                    className={'navigation-button'}
                                    onClick={handleClickSignInfo}
                                    style={{ height: '36px', width: '36px', boxShadow: "0px 3px 1px -2px rgba(0, 0, 0, 0.2), 0px 2px 2px 0px rgba(0, 0, 0, 0.14), 0px 1px 5px 0px rgba(0, 0, 0, 0.12)" }}
                                    sx={{ ml: 1 }} edge="end">
                                    <InfoIcon style={{color: 'white'}}/>
                                </IconButton>
                            </CustomTooltip>: null }
                    </Grid>
                ) : null}
                <Dialog
                    className={'systemInfoDialog'}
                    open={openDialog}
                    onClose={handleCloseDialog}
                    style={{ overflowY: 'hidden' }}>
                    <AppBar sx={{ position: 'relative' }}>
                        <Toolbar className={'system-info-header'}>
                            <Typography>{props.config.signInfoTitle}</Typography>
                            <IconButton edge="start" color="inherit" onClick={handleCloseDialog} aria-label="close">
                                <CloseIcon />
                            </IconButton>
                        </Toolbar>
                    </AppBar>
                    {parse(signInfoText)}
                </Dialog>
            </Stack>
        </Grid>
    );
};

export default ApplicationInfoStep;
