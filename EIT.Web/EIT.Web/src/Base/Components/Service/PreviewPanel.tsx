import * as React from 'react';
import Box from '@mui/material/Box';
import { Grid, TextField, Typography, Checkbox, Button, IconButton, Link, Dialog, AppBar, Toolbar } from '@mui/material';
import { IAuthenticationStep, IPreviewStep, IResultStep } from './IServicesConfig';
import {
    IServicesParamsInterface,
    signXML,
    toBase64,
    b64toBlob,
    generateXml,
} from './ServicesHelper';
import DownloadIcon from '@mui/icons-material/Download';
import { IServiceResult } from './ServicePanel';
import ActionsControllerEIT from '../../../ActionsControllerEIT';
import { useAuth } from '../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/Context/AuthContext';
import axios from 'axios';
import { IButtonInfo, IUrlInfo } from '../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/Base/interfaces/reducers/IAppConfig';
import UrlHelper from '../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/Base/helpers/UrlHelper';
import parse from 'html-react-parser';
import CloseIcon from '@mui/icons-material/Close';
import { CustomTooltip } from '../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/Base/components/Widgets/CustomMaterialTooltip';
import InfoIcon from '@mui/icons-material/Info';

export interface InfoProps {
    config: IPreviewStep;
    configAuth: IAuthenticationStep;
    requestSend: Function;
    downloadDocument: (serviceId: string, documentId: string, documentName: string) => void;
    value: string;
    serviceObject: IServicesParamsInterface;
    eAuthCheckStatusUrl?: string;
    loading: boolean;
    onClickEAuth: Function;
    eAuthComplete?: boolean;
    eAuthSuccess?: boolean;
    eAuthUser?: string;
    setEAuthDefault?: Function;
    result: {
        incomingNumber: string;
        documents: Array<IServiceResult>;
        timedOut?: boolean;
    };
    resultConfig: IResultStep;
    setService: Function;
    serviceKey: string;
}


type Props = InfoProps;
export const PreviewPanel: React.FunctionComponent<InfoProps> = (props: Props) => {
    React.useEffect(() => {}, []);
    const { isAuthenticated, hasRole} = useAuth();
    const [checkSuccessful, setCheckSuccessful] = React.useState<boolean>(true);
    const [signInfoText, setSignInfoText] = React.useState<string>('');
    const [openDialog, setOpenDialog] = React.useState<boolean>(false);
    const generateXMLAndSign = (params: IServicesParamsInterface) => {
        var xml = generateXml(params, 2);
        if (isAuthenticated && hasRole('EIT_Admin')) {
            var blob = b64toBlob(toBase64(xml), 'text/xml', 512);
            props.requestSend(params, blob);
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
                    props.requestSend(params, blob);
                })
                .catch((error: any) => {
                    console.error('Error signing XML:', error);
                });
        }).catch((error) => {
            console.error('E-Auth status check failed:', error);
        });
    };
    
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
                        resolve(response.data?.isSuccess);
                }).catch((error) => {
                    resolve(false);
                });
            } else {
                resolve(true);
            }
        });
    }

    const getSqureKilometers = (squareMeters: number): number => {
        return squareMeters / 1000000;
    };

    const formatDouble = (value: number, fractionDigits: number): string => {
        return value
            .toLocaleString('en', {
                useGrouping: true,
                minimumFractionDigits: fractionDigits,
                maximumFractionDigits: fractionDigits,
            })
            .replace(/,/g, ' ')
            .replace('.', ',');
    };
    const getAreaLabel = (area: number): string => {
        return props.config.additionalInfoFormatString.replace('{value}', formatDouble(getSqureKilometers(area), 2));
    };

    return isAuthenticated && props.serviceObject ? (
        <Box style={{ paddingTop: '20px' }}>
            <Grid container xs={12} spacing={1} justifyContent={'center'} alignItems={'center'}>
                <Grid item xs={3}>
                    <TextField
                        disabled
                        className={'textFieldCreatePanel'}
                        variant={'outlined'}
                        InputLabelProps={{ className: "labelCreatePanel" }}
                        id="filled-disabled"
                        label={props.configAuth.dateLabel || 'Дата'}
                        fullWidth
                        value={(props.serviceObject as any).applicationDate || 'Няма данни'}
                    />
                </Grid>
                <Grid item xs={3}>
                    <TextField
                        disabled
                        className={'textFieldCreatePanel'}
                        variant={'outlined'}
                        InputLabelProps={{ className: "labelCreatePanel" }}
                        id="filled-disabled"
                        label={props.configAuth.nameLabel || 'Име'}
                        fullWidth
                        value={(props.serviceObject as any).authorizedpersonname || 'Няма данни'}
                    />
                </Grid>
                <Grid item xs={3}>
                    <TextField
                        disabled
                        className={'textFieldCreatePanel'}
                        variant={'outlined'}
                        InputLabelProps={{ className: "labelCreatePanel" }}
                        id="filled-disabled"
                        label={props.configAuth.eikLabel || 'ЕИК'}
                        fullWidth
                        value={(props.serviceObject as any).identificationcode || 'Няма данни'}
                    />
                </Grid>
                <Grid item xs={9}>
                    <TextField
                        disabled
                        className={'textFieldCreatePanel'}
                        variant={'outlined'}
                        InputLabelProps={{ className: "labelCreatePanel" }}
                        id="filled-disabled"
                        label={props.configAuth.organizationLabel || 'Организация'}
                        fullWidth
                        value={(props.serviceObject as any).organizationname || 'Няма данни'}
                    />
                </Grid>
            </Grid>
            <Grid container xs={12} spacing={2} style={{paddingTop: '32px' }}>
                <Grid item xs={12} spacing={1} textAlign={'center'}>
                    <Typography className={'text'}>{props.config.additionalInfoLabel}</Typography>
                </Grid>
                <Grid item xs={12} spacing={1} textAlign={'center'} >
                    <Typography className={'text-highlight'} style={{ fontWeight: 'bold'}}>
                        {getAreaLabel((props.serviceObject as any).spatialRangeArea)}
                    </Typography>
                </Grid>
                <Grid
                    item
                    xs={12}
                    spacing={1}
                    style={{ display: 'flex', flexDirection: 'row', alignItems: 'center' }}
                >
                    <Checkbox
                        disabled={true}
                        checked={props.serviceObject.vectorDataSelected}
                        defaultChecked={false}
                        size="small"
                    />
                    <Typography className={'text'}>{props.config.checkboxLabel}</Typography>
                </Grid>
                <Grid item xs={12} spacing={1} display={'flex'} justifyContent={'center'} alignItems={'center'}>
                   {/* TODO: MESSAGE HERE - LOGGED IN AS USERNAME or ERROR*/}
                </Grid>   
                 {!checkSuccessful?!hasRole("EIT_Admin") && props.config.authLabel && props.config.authInfoLabel && props.config.authButtonLabel? 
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
                {!hasRole('EIT_Admin') && props.config.signRequirementLabel?
                    <Grid item xs={12} spacing={1} display={'flex'} justifyContent={'center'} alignItems={'center'}>
                        <Typography className={"text"}>
                            {props.config.signRequirementLabel}
                        </Typography>
                    </Grid> : null }
                <Grid item xs={12} spacing={1} display={'flex'} justifyContent={'center'} alignItems={'center'}>
                    <Button className={'submit-button'} variant="contained" onClick={() => generateXMLAndSign(props.serviceObject)}>
                        {hasRole('EIT_Admin')? props.config.buttonLabel : props.config.buttonLabelSignature}
                    </Button>
                    {!hasRole('EIT_Admin')?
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
            </Grid>
             {props.result ? props.result.timedOut ?   
             <Grid item xs={12} spacing={1} style={{display: 'flex', flexDirection: 'column', justifyContent: 'flex-start', gap: '8px', paddingTop: '32px'}}>
                    <Typography className={'text'} style={{ paddingTop: '20px', fontWeight: 'bold' }}>
                        {props.resultConfig.timeoutMessage.replace('{value}', props.result.incomingNumber)}
                    </Typography>
                     {props.config.resetButtonLabel?
                        <Button onClick={()=>
                        {
                            if(props.setService && props.serviceKey) {
                                ActionsControllerEIT.instance?.resetService(props.serviceKey)
                                props.setService(props.serviceKey)
                            }
                        }
                        }>{props.config.resetButtonLabel}</Button>:null}
                </Grid>:
                <Grid item xs={12} spacing={1} style={{display: 'flex', flexDirection: 'column', justifyContent: 'flex-start', gap: '8px', paddingTop: '32px'}}>
                    <Typography className={'text'} style={{ paddingTop: '20px', fontWeight: 'bold' }}>
                        {props.resultConfig.stepLabel}
                    </Typography>
                    <Typography style={{ paddingTop: '8px' }} className={'text'}>
                        {props.resultConfig.resultIdLabel}
                        {` ${props.result.incomingNumber}`}
                    </Typography>
                    <Typography style={{ paddingTop: '8px' }} className={'text'}>{props.resultConfig.resultLabel}</Typography>
                    {props.result.documents.map((result, index) => {
                        return (
                            <Grid
                                style={{
                                    display: 'flex',
                                    alignItems: 'flex-start',
                                    flexDirection: 'row',
                                    paddingLeft: '15px',
                                }}
                            >
                                <Typography key={index} style={{ paddingTop: '8px', paddingRight: '5px' }} className={'text-highlight'}>
                                    {result.name}
                                </Typography>
                                <Typography style={{ paddingTop: '8px' }} className={'text-highlight'}>({result.formattedSize})</Typography>
                                <IconButton
                                    onClick={() => props.downloadDocument(result.serviceId, result.id.toString(), result.name)}
                                    style={{ paddingLeft: '5px', color: '#015B94' }}
                                >
                                    <DownloadIcon />
                                </IconButton>
                            </Grid>
                        );
                        // return  <a href={result.downloadUrl} style={{ display:"block"}} target="_blank">{result.name} - {result.formattedSize}</a>
                    })}
                    {props.config.resetButtonLabel?
                        <Button onClick={()=>
                        {
                            if(props.setService && props.serviceKey) {
                                ActionsControllerEIT.instance?.resetService(props.serviceKey)
                                props.setService(props.serviceKey)
                            }
                        }
                        }>{props.config.resetButtonLabel}</Button>:null}
                </Grid>
             : null}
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
        </Box>
    ) : (
        <div></div>
    );
};

export default PreviewPanel;
