import * as React from 'react';
import Box from '@mui/material/Box';
import { Grid, TextField, Typography, Checkbox, IconButton, Link } from '@mui/material';
import {
    IServicesParamsInterface,
} from './ServicesHelper';
import DownloadIcon from '@mui/icons-material/Download';
import { IServiceResult } from './ServicePanel';
import { useAuth } from '../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/Context/AuthContext';
import EventsManager from '../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/ActionsController/EventsManager';
import UrlHelper from '../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/Base/helpers/UrlHelper';
import { IButtonInfo, IUrlInfo, SourceActivityEnumNEW } from '../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/Base/interfaces/reducers/IAppConfig';
import ActionsController from '../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/ActionsController/ActionsController';
import axios from 'axios';
import fileDownload from 'js-file-download';
import { Geometry } from '@arcgis/core/geometry';


export interface InfoProps {
    config: {
        previewStep: IPreviewStep;
        resultStep: IResultStep;
        buttons: {[key:string]: IButtonInfo}
        attachments: {
            label: string;
            downloadUrl: string;
        },
        labels: {
            [key: string]: {
                numberLabel: string;
                documentsLabel: string;
            }
        };

    };
    panelKey?: string;
}

 interface IPreviewStep {
    stepLabel: string;
    additionalInfoLabel: string;
    additionalInfoFormatString: string;
    buttonLabelSignature: string;
    checkboxLabel: string;
    buttonLabel: string;
    resetButtonLabel: string;
    authLabel: string;
    authInfoLabel: string;
    authButtonLabel: string;
    successAuthLabel: string;
    successUserLabel:  string;
    authError: string;
    
    dateLabel: string;
    nameLabel: string;
    eikLabel: string;
    organizationLabel: string;
    recipientLabel: string;
    munLabel: string;
    fromDate: string;
    toDate: string;
    requestLabel: string;
    elementsLabel: string;
					
    toLabel: string;
    locationLabel: string;
    typeESMLabel: string;
    settlementsLabel: string;
}

 interface IResultStep {
    stepLabel: string;
    resultIdLabel: string;
    downloadLabel: string;
    resultLabel: string;
}
type Props = InfoProps;
export const PreviewServicePanel: React.FunctionComponent<InfoProps> = (props: Props) => {
    const [serviceObject, setServiceObject] = React.useState<IServicesParamsInterface|null>(null);
    const [feature, setFeature] = React.useState<any>(null);
    const [attachments, setAttachments] = React.useState<Array<any>>([]);
    const [serviceName, setServiceName] = React.useState<string>('');
    const [serviceId, setServiceId] = React.useState<string>('');
    const [incomingId, setIncomingId] = React.useState<string>('');
    const [recipient, setRecipient] = React.useState<string>('');
    React.useEffect(() => {
        EventsManager.on('previewServiceEnd', previewServiceHandler);
        return () => {
            EventsManager.un('previewServiceEnd', previewServiceHandler);
        }

    }, []);

    const previewServiceHandler = (payload: any) => {
        const data = payload[0];
        const feature = data[0].features[0];
        const serviceParams = feature.attributes['serviceParameters'];
        const attach = feature.attributes['attachments'];
        setAttachments(attach);
        setFeature(feature);
        setServiceName(feature.attributes['serviceName']);
        setServiceId(`${feature.attributes['serviceId']}`);
        setRecipient(`${feature.attributes['recipientName']}`);
        setIncomingId(`${feature.attributes['incomingNumber']}`);
        setServiceObject(JSON.parse(serviceParams));
    };

    const { isAuthenticated, hasRole} = useAuth();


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
        return props.config.previewStep.additionalInfoFormatString.replace('{value}', formatDouble(getSqureKilometers(area), 2));
    };
    const handleCloseButton = () => {
        ActionsController.trigger({
            activity: 'buttonClicked',
            buttonPath: `panels/${props.panelKey}/cancel`,
        });
    };

     const handleClick = (e: React.MouseEvent, attachment: any, url: string) => {
        e.preventDefault();
        var query = { id: `${attachment.id}`, objectid: `${attachment.objectId}` }
        if (attachment.serviceId) {
            Object.assign(query, { serviceid: `${attachment.serviceId}` });
        }
        axios.post(url, query, {
                headers: { 'Access-Control-Allow-Origin': '*' },
                responseType: 'blob',
            })
            .then((data) => {
                fileDownload(data.data, attachment.name);
            }).catch((err) => {
                console.log(err)
            })
    };

    const triggerZoomToGeometry = (geometry: Geometry) => {
        const data = new Array();
        data.push({
            features: [
                {
                    geometry: geometry,
                    attributes: {},
                },
            ],
        });
        ActionsController.trigger(
            {
                activity: SourceActivityEnumNEW.BUTTON_CLICK,
                buttonPath: `panels/${props.panelKey}/buttons/zoomToGeometry`,
            },
            data,
        );
    };
    const getMunicipalitiesLabel = (serviceObject: any): string => {
       
        if((serviceObject as any).municipalitiesDesc) {
            return (serviceObject as any).municipalitiesDesc;
        } else if((serviceObject as any).municipalities && (serviceObject as any).municipalities.length) {
            return ((serviceObject as any).municipalities as Array<string>).join(', ');
        }
        return ''
    }
    return isAuthenticated && serviceObject ? (
        <Box className={'content-panel'}>
            <Grid item xs={12} style={{ textAlign: 'center', position: 'relative', paddingBottom: '16px' }}>
                <Typography
                    className={'panel-title'}
                >
                    {props.config.previewStep.stepLabel}
                </Typography>
                    <IconButton style={{ position: 'absolute', top: '0px', right: '0px', marginTop: '-8px' }} onClick={handleCloseButton}>
                    <img
                        style={{ height: '25px' }}
                        src={UrlHelper.getUrlPath(props.config.buttons.cancel.iconUrl as IUrlInfo, window.configUrl)}
                    />
                </IconButton>
            </Grid>
            <Box style={{ paddingTop: '20px' }}>
                <Typography className={'text'} >
                    {serviceName}
                </Typography> <Typography className={'text'} >
                    {props.config.labels[serviceId].numberLabel}: {incomingId}
                </Typography>
            </Box>
            <Box style={{ paddingTop: '20px' }}>
                <Grid container xs={12} spacing={1} justifyContent={'center'} alignItems={'center'}>
                    <Grid item xs={4}>
                        <TextField
                            disabled
                            className={'textFieldCreatePanel'}
                            variant={'outlined'}
                            InputLabelProps={{ className: "labelCreatePanel" }}
                            id="filled-disabled"
                            label={props.config.previewStep.dateLabel || 'Дата'}
                            fullWidth
                            value={(serviceObject as any).applicationDate || 'Няма данни'}
                        />
                    </Grid>
                    <Grid item xs={4}>
                        <TextField
                            disabled
                            className={'textFieldCreatePanel'}
                            variant={'outlined'}
                            InputLabelProps={{ className: "labelCreatePanel" }}
                            id="filled-disabled"
                            label={props.config.previewStep.nameLabel || 'Име'}
                            fullWidth
                            value={(serviceObject as any).authorizedpersonname || 'Няма данни'}
                        />
                    </Grid>
                    <Grid item xs={4}>
                        <TextField
                            disabled
                            className={'textFieldCreatePanel'}
                            variant={'outlined'}
                            InputLabelProps={{ className: "labelCreatePanel" }}
                            id="filled-disabled"
                            label={props.config.previewStep.eikLabel || 'ЕИК'}
                            fullWidth
                            value={(serviceObject as any).identificationcode || 'Няма данни'}
                        />
                    </Grid>
                    <Grid item xs={12}>
                        <TextField
                            disabled
                            className={'textFieldCreatePanel'}
                            variant={'outlined'}
                            InputLabelProps={{ className: "labelCreatePanel" }}
                            id="filled-disabled"
                            label={props.config.previewStep.organizationLabel || 'Организация'}
                            fullWidth
                            value={(serviceObject as any).organizationname || 'Няма данни'}
                        />
                    </Grid>
                </Grid>
                { serviceId == "52"?
                    <Grid style={{ paddingTop: '20px' }} container xs={12} spacing={1} justifyContent={'center'} alignItems={'center'}>
                        <Grid item xs={12}>
                            <TextField
                                disabled
                                className={'textFieldCreatePanel'}
                                variant={'outlined'}
                                InputLabelProps={{ className: "labelCreatePanel" }}
                                id="filled-disabled"
                                label={props.config.previewStep.recipientLabel}
                                fullWidth
                                value={recipient || 'Няма данни'}
                            />
                        </Grid>
                        <Grid item xs={12}>
                            <TextField
                                disabled
                                className={'textFieldMultilineCreatePanel'}
                                variant={'outlined'}
                                InputLabelProps={{ className: "labelCreatePanel" }}
                                id="filled-disabled"
                                label={props.config.previewStep.requestLabel}
                                fullWidth
                                multiline={true}
                                rows={3}
                                value={(serviceObject as any).subject || 'Няма данни'}
                            />
                        </Grid>
                        <Grid item xs={12}>
                            <TextField
                                disabled
                                className={'textFieldCreatePanel'}
                                variant={'outlined'}
                                InputLabelProps={{ className: "labelCreatePanel" }}
                                id="filled-disabled"
                                label={props.config.previewStep.munLabel }
                                fullWidth
                                value={(serviceObject as any).settlement || 'Няма данни'}
                            />
                        </Grid>
                        <Grid item xs={6}>
                            <TextField
                                disabled
                                className={'textFieldCreatePanel'}
                                variant={'outlined'}
                                InputLabelProps={{ className: "labelCreatePanel" }}
                                id="filled-disabled"
                                label={props.config.previewStep.fromDate}
                                fullWidth
                                value={(serviceObject as any).usagetermfrom || 'Няма данни'}
                            />
                        </Grid> 
                        <Grid item xs={6}>
                            <TextField
                                disabled
                                className={'textFieldCreatePanel'}
                                variant={'outlined'}
                                InputLabelProps={{ className: "labelCreatePanel" }}
                                id="filled-disabled"
                                label={props.config.previewStep.toDate}
                                fullWidth
                                value={(serviceObject as any).usagetermto || 'Няма данни'}
                            />
                        </Grid> 
                        <Grid item xs={12}>
                            <TextField
                                disabled
                                className={'textFieldMultilineCreatePanel'}
                                variant={'outlined'}
                                InputLabelProps={{ className: "labelCreatePanel" }}
                                id="filled-disabled"
                                label={props.config.previewStep.elementsLabel}
                                multiline={true}
                                rows={3}
                                fullWidth
                                value={(serviceObject as any).message || 'Няма данни'}
                            />
                        </Grid>
                    </Grid> : null} 
                { serviceId == "53"?
                    <Grid style={{ paddingTop: '20px' }} container xs={12} spacing={1} justifyContent={'center'} alignItems={'center'}>
                        <Grid item xs={12}>
                            <TextField
                                disabled
                                className={'textFieldCreatePanel'}
                                variant={'outlined'}
                                InputLabelProps={{ className: "labelCreatePanel" }}
                                id="filled-disabled"
                                label={props.config.previewStep.toLabel}
                                fullWidth
                                value={recipient || 'Няма данни'}
                            />
                        </Grid>
                        <Grid item xs={12}>
                            <TextField
                                disabled
                                className={'textFieldMultilineCreatePanel'}
                                variant={'outlined'}
                                InputLabelProps={{ className: "labelCreatePanel" }}
                                id="filled-disabled"
                                label={props.config.previewStep.locationLabel}
                                fullWidth
                                multiline={true}
                                rows={3}
                                value={(serviceObject as any).subject || 'Няма данни'}
                            />
                        </Grid>
                        <Grid item xs={12}>
                            <TextField
                                disabled
                                className={'textFieldCreatePanel'}
                                variant={'outlined'}
                                InputLabelProps={{ className: "labelCreatePanel" }}
                                id="filled-disabled"
                                label={props.config.previewStep.typeESMLabel }
                                fullWidth
                                value={(serviceObject as any).message || 'Няма данни'}
                            />
                        </Grid>
                        <Grid item xs={12}>
                            <TextField
                                disabled
                                className={'textFieldCreatePanel'}
                                variant={'outlined'}
                                InputLabelProps={{ className: "labelCreatePanel" }}
                                id="filled-disabled"
                                label={props.config.previewStep.settlementsLabel}
                                fullWidth
                                value={getMunicipalitiesLabel(serviceObject) || 'Няма данни'}
                            />
                        </Grid> 
                     
                    </Grid> : null}
                 {(serviceObject as any).spatialRangeArea?
                <Grid container xs={12} spacing={2} style={{paddingTop: '32px' }}>
                    <Grid item xs={12} spacing={1} textAlign={'center'}>
                        <Typography className={'text'}>{props.config.previewStep.additionalInfoLabel}</Typography>
                    </Grid>
                    <Grid item xs={12} spacing={1} textAlign={'center'} >
                        <Typography className={'text-highlight'} style={{ fontWeight: 'bold'}}>
                            {getAreaLabel((serviceObject as any).spatialRangeArea)}
                        </Typography>
                            {props.config.buttons.zoomToGeometry? (
                            <IconButton
                                className={'regular-btn'}
                                onClick={() => {
                                    triggerZoomToGeometry(serviceObject.spatialRange as Geometry);
                                }}
                            >
                                <img
                                    src={UrlHelper.getUrlPath(
                                        props.config.buttons.zoomToGeometry.iconUrl as IUrlInfo,
                                        window.configUrl,
                                    )}
                                />
                            </IconButton>
                        ) : null}
                    </Grid>
                    <Grid
                        item
                        xs={12}
                        spacing={1}
                        style={{ display: 'flex', flexDirection: 'row', alignItems: 'center' }}
                    >
                        <Checkbox
                            disabled={true}
                            checked={serviceObject.vectorDataSelected}
                            defaultChecked={false}
                            size="small"
                        />
                        <Typography className={'text'}>{props.config.previewStep.checkboxLabel}</Typography>
                    </Grid>
                </Grid> : null}
            {attachments && attachments.length? 
            <Grid container item xs={12} className={'eit-details-item-row'}>
                <Typography className={'eit-details-item-row-title text-highlight'}>
                    {props.config.labels[serviceId].documentsLabel}:
                </Typography>
                {attachments.map((att: any, attIndex: number)=>{
                    return <Grid item xs={12} style={{paddingLeft: '16px'}}>
                         <Link className={'link'} onClick={(e) => handleClick(e, att, props.config.attachments.downloadUrl)}>
                            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                                <g clip-path="url(#clip0_11813_132811)">
                                    <path opacity="0.87" d="M17 7H13V9H17C18.65 9 20 10.35 20 12C20 13.65 18.65 15 17 15H13V17H17C19.76 17 22 14.76 22 12C22 9.24 19.76 7 17 7ZM11 15H7C5.35 15 4 13.65 4 12C4 10.35 5.35 9 7 9H11V7H7C4.24 7 2 9.24 2 12C2 14.76 4.24 17 7 17H11V15ZM8 11H16V13H8V11Z" fill="#0288D1"/>
                                </g>
                                <defs>
                                    <clipPath id="clip0_11813_132811">
                                        <rect width="24" height="24" fill="white"/>
                                    </clipPath>
                                </defs>
                            </svg>
                            {att.name}
                        </Link>
                    </Grid>
                })}
            </Grid>: null}
            </Box>
        </Box>
    ) : (
        <div></div>
    );
};

export default PreviewServicePanel;
