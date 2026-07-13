import React, { useState, useRef, useEffect } from 'react';
import {
    Box,
    Button,
    Typography,
    Grid,
    Container,
    IconButton,  Card,
    MenuItem,
  Select,
  InputLabel,
  FormControl,
  FormControlLabel,
  OutlinedInput,
} from '@mui/material';

import ActionsController from '../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/ActionsController/ActionsController';
import UrlHelper from '../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/Base/helpers/UrlHelper';
import {
    IButtonInfo,
    IUrlInfo,
} from '../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/Base/interfaces/reducers/IAppConfig';
import EventsManager from '../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/ActionsController/EventsManager';
import ChildComponentPreview from '../Broadband/ChildComponentPreview';
import FieldHelper from '../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/Base/helpers/FieldsHelper';
import { CustomTooltip } from '../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/Base/components/Widgets/CustomMaterialTooltip';
import axios from 'axios';
import AttachmentsField from '../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/Base/components/DetailsPanel/AttachmentField';

export interface IConfig {
    url: string;
    title: string;
    closeButton: IButtonInfo;
     buttons: {
        approve: { label: string; iconUrl: IUrlInfo };
        reject: { label: string; iconUrl: IUrlInfo };
    };
    buttonLabelSelect: string;
    buttonLabelChange: string;
    errorMessage: string;
    
    zoomButton: {
        label: string;
    },
    markButton: {
        label: string;
    },
    project: {
        label: string;
        fields: {
            [key: string]: {
                label: string;
                type: string;
                multiline?: number;
                required?: boolean;
                options?: Record<string, string>;
            };
        };
        attachments: {
            downloadUrl: string;
            label: string;
        };
    };
    fixednetworks: {
        url: string;
        label: string;
        buttonlabel: string;
        fields: {
            [key: string]: {
                label: string;
                type: string;
                keyField: string;
                valueField: string;
                whereClause?: string;
                multiline?: number;
                required?: boolean;
                url?: string;
                formatString?: string;
                fields?: Array<string>;
                fieldMapping?: { [key: string]: string };
                options?: Record<string, string>;
            };
        };
    };
    mobilenetworks: {
        url: string;
        label: string;
        buttonlabel: string;
        fields: {
            [key: string]: {
                label: string;
                type: string;
                keyField: string;
                valueField: string;
                multiline?: number;
                required?: boolean;
                url?: string;
                formatString?: string;
                fields?: Array<string>;
                fieldMapping?: { [key: string]: string };
                options?: Record<string, string>;
            };
        };
    };
}

interface Props {
    config: IConfig;
    panelKey: string;
}

export interface ParentObject {
    objectid: number;
    externalidentifier: string;
    projectname: string;
    projectstartdate: number | null;
    projectenddate: number | null;
    designduedate: number | null;
    projectduration: string;
    projectstage: string;
    remark: string;
    locationdescription: string;
    deletionflag: number;
    attachmentsid: string;
}
export interface ChildObject {
    designatedareaid: string;
    designatedareacode: string;
    technologycode: string;
    vhcnclass: number | null;
    projectedcoveredcellscount: number | null;
    projectedaddressescount: number | null;
    locationdescription: string;
    geometry: any;
}
const emptyAttributes: ParentObject = {
    objectid: 0,
    externalidentifier: '',
    projectname: '',
    projectstartdate: null,
    projectenddate: null,
    designduedate: null,
    projectduration: '',
    projectstage: '',
    remark: '',
    locationdescription: '',
    attachmentsid: '',
    deletionflag: 0,
};

const emptyAttributesChild = {
    designatedareaid: '',
    designatedareacode: '',
    technologycode: '',
    vhcnclass: null,
    projectedcoveredcellscount: 0,
    projectedaddressescount: 0,
    locationdescription: '',
    geometry: null,
};

const createEmptyChild = (): ChildObject => ({
    ...(emptyAttributesChild as any),
});

interface IPayload {
    project: ParentObject;
    mobilenetworks: ChildObject[];
    fixednetworks: ChildObject[];
}
interface IResponseData {
    issuccessful: boolean;
    message: string;
}
const EditProjectStage: React.FC<Props> = ({ config, panelKey }) => {
    const [payload, setPayload] = useState<IPayload>({
        project: { ...emptyAttributes },
        mobilenetworks: [],
        fixednetworks: [],
    });
    
    const [loading, setLoading] = useState<any>(null);
    const [error, setError] = useState<string>('');
    const [stageValue, setStageValue] = useState<string>('');
    useEffect(() => {
        EventsManager.on('setEditProjectStageCompleted', (data) => {
            if (data && data[0] && data[0][0] && data[0][0].features && data[0][0].features[0]) {
                var newPayload = {
                    project: { ...emptyAttributes },
                    mobilenetworks: [],
                    fixednetworks: [],
                };
                 Object.keys(data[0][0].features[0].attributes).map((key) => {
                    if(key != 'geometry' && key!= 'fixednetworks' && key!= 'mobilenetworks'){
                        newPayload.project[key] = data[0][0].features[0].attributes[key];
                    }
                    if(key == 'fixednetworks' && data[0][0].features[0].attributes["fixednetworks"]) {
                        newPayload.fixednetworks = data[0][0].features[0].attributes["fixednetworks"]
                    }
                    if(key == 'mobilenetworks' && data[0][0].features[0].attributes[key]) {
                        newPayload.mobilenetworks = data[0][0].features[0].attributes[key]
                    }
                 })
                 if(newPayload && newPayload.project && newPayload.project.projectstage && config.project.fields['projectstage'] && config.project.fields['projectstage'].type == 'domain' && config.project.fields['projectstage'].options){
                     var keyByValue = Object.keys(config.project.fields['projectstage'].options).find(key => config.project.fields['projectstage'].options[key] == newPayload.project['projectstage']);
                     if(keyByValue){
                         setStageValue(keyByValue);
                     }
                 }
               
                setPayload(newPayload);
            }
        });
    }, []);
   
    const zoomToGeometry = (geometry: any) => {
        if (geometry) {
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
                    activity: 'buttonClicked',
                    buttonPath: `panels/${panelKey}/zoom`,
                },
                data,
            );
        }
    };
    const markGeometry = (geometry: any) => {
        if (geometry) {
            geometry.type='polygon'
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
                    activity: 'buttonClicked',
                    buttonPath: `panels/${panelKey}/mark`,
                },
                data,
            );
        }
    };


    const handleCloseButton = () => {
        ActionsController.trigger({
            activity: 'buttonClicked',
            buttonPath: `panels/${panelKey}/close`,
        });
    };
    const handleSubmit = (status: string) => {
        if (payload.project && payload.project.objectid as any) {
            const requestData = {
                objectid: payload.project.objectid as any,
                stage: status,
            };
            setLoading(true);
            axios
                .post(config.url, requestData)
                .then((response) => {
                    var result = response.data as IResponseData;
                    if (result && result.issuccessful) {
                        setLoading(false);
                        ActionsController.trigger({
                            buttonPath: 'panels/profileTab/investment_projects_profile',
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
    const handleAttrChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setStageValue(value);
    };
    const renderFields = () => {  
        var parentObj = {...payload.project};
        var fields = config.project.fields 
        Object.keys(fields).map(key=> {
            if(fields[key].type == 'date' && parentObj[key]) {
                parentObj[key] = FieldHelper.formatValueByType(parentObj[key], 'date');
            }
            if(fields[key].type == 'domain' && parentObj[key]) {
                parentObj[key] = fields[key].options ? fields[key].options[parentObj[key]] : parentObj[key];
            }
        })
        return <Card style={{ width: '100%',}}>
            <Grid container> {Object.entries(fields).map(([key, field]) => {
            if( key != 'geometry') {
            if(key == 'projectstage' && field.type === 'domain' && field.options){
               return null;
            } else 
                return (
                    <Grid
                        container
                        item
                        className={'item-row'}
                        style={{ padding: '8px'}}>
                        <Grid
                            item
                            className={'item-row-title'}
                            xs={4}
                        >
                            <Typography
                                variant="overline"
                            >{`${field.label}:`}</Typography>
                        </Grid>
                        <Grid 
                            item
                            className={'item-row-value'}
                            xs={8}> 
                                <Typography
                                    variant="overline"
                                    maxHeight="inherit"
                                >{parentObj[key]}</Typography>
                        </Grid>
                    </Grid>
                );
            }
        })}</Grid></Card>
    };
    return (
        <Box className={'content-panel'}>
            <Grid container style={{ gap: '8px' }}>
                <Grid item xs={12} style={{ textAlign: 'center', position: 'relative', paddingBottom: '15px' }}>
                    <Typography
                        className={'panel-title'}
                    >
                        {config.title}
                    </Typography>
                    <IconButton  data-testid={`iconButton-close`}  style={{ position: 'absolute', top: '0px', right: '0px', marginTop: '-8px' }} onClick={handleCloseButton}>
                        <img
                            style={{ height: '25px' }}
                            src={UrlHelper.getUrlPath(config.closeButton.iconUrl as IUrlInfo, window.configUrl)}
                        />
                    </IconButton>
                </Grid>
            {renderFields()}
            {payload.fixednetworks.length > 0?
            <Typography className={'text-highlight'}>
                {config.fixednetworks.label}
            </Typography>: null}
            {payload.fixednetworks.map((child, index) => (
                <Card style={{ width: '100%' }}>
                    <ChildComponentPreview
                        key={`A-${index}`}
                        config={config}
                        index={index}
                        child={child}
                        isMobile={false} />
                    {!child.geometry ? null: (
                        <Grid
                            item
                            xs={12}
                            style={{
                                display: 'flex',
                                justifyContent: 'center',
                                marginTop: '10px',
                                marginBottom: '10px',
                                gap: '16px'
                            }} >
                            <Button variant="outlined" className={'text-highlight'} onClick={() => zoomToGeometry(child.geometry)}>
                                {config.zoomButton.label}
                            </Button>
                            <Button variant="outlined" className={'text-highlight'} onClick={() => markGeometry(child.geometry)}>
                                {config.markButton.label}
                            </Button>
                        </Grid>
                    )}
                </Card>
            ))}
            {payload.mobilenetworks.length > 0 ?
            <Typography className={'text-highlight'}>
                {config.mobilenetworks.label}
            </Typography>: null}
            {payload.mobilenetworks.map((child, index) => (
                <Card
                 style={{
                        width: '100%'
                    }}
                >
                   
                    <ChildComponentPreview
                        key={`A-${index}`}
                        config={config}
                        index={index}
                        child={child}
                        isMobile={true}
                    />
                    {!child.geometry ? null: (
                        <Grid
                            item
                            xs={12}
                            style={{
                                display: 'flex',
                                justifyContent: 'center',
                                marginTop: '10px',
                                marginBottom: '10px',
                                gap: '16px'
                            }}
                        >
                            <Button variant="outlined" className={'text-highlight'} onClick={() => zoomToGeometry(child.geometry)}>
                                {config.zoomButton.label}
                            </Button>
                            <Button variant="outlined" className={'text-highlight'} onClick={() => markGeometry(child.geometry)}>
                                {config.markButton.label}
                            </Button>
                        </Grid>
                    )}
                </Card>
            ))}
            {payload.project && payload.project['attachments'] && payload.project['attachments'].length > 0 ?
            <Grid item xs={12}>
                <AttachmentsField
                    feature={payload.project as any}
                    label={config.project.attachments.label}
                    downloadUrl={config.project.attachments.downloadUrl}
                    attachments={payload.project['attachments']}
                />
            </Grid>: null}
            {config.project && config.project.fields['projectstage'] && config.project.fields['projectstage'].type === 'domain' && config.project.fields['projectstage'].options?
            <Grid item xs={12} style={{ paddingTop: '16px', textAlign: 'start' }}>
                <FormControl fullWidth required={config.project.fields['projectstage'].required}>
                    <InputLabel className={"labelCreatePanel"}>{config.project.fields['projectstage'].label}</InputLabel>
                    <Select
                        value={stageValue}
                        style={{ padding: '0px 5px'}}
                        name={'projectstage'}
                        onChange={ handleAttrChange }
                        input={<OutlinedInput label={config.project.fields['projectstage'].label} inputProps={{'data-testid':`selectInput-${'projectstage'}`}} className={'textFieldCreatePanel'} />}
                        >
                        {Object.entries(config.project.fields['projectstage'].options).map(([val, label]) => (
                            <MenuItem key={val} value={val} data-testid={`menuItem-${'projectstage'}`} >
                            {label}
                            </MenuItem>
                        ))}
                    </Select>
                </FormControl>
            </Grid>: null}
             {error ? (
                    <Grid item xs={12} style={{ padding: '16px', textAlign: 'center' }}>
                        <Typography style={{ fontSize: '15px', color: '#aa0000' }}>{error}</Typography>
                    </Grid>
                ) : null}
            <Grid
                item
                xs={12}
                alignItems={'center'}
                justifyContent={'center'}
                gap={'16px'}
                style={{ display: 'flex' }}
            >
                <Button fullWidth variant="contained" data-testid={`button-submot`} sx={{ mt: 4, mb: 4 }} className={'submit-button'} onClick={() => handleSubmit(stageValue)}>
                    {config.buttons.approve.label}
                </Button>
            </Grid>
        </Grid>
    </Box>
    );
};

export default EditProjectStage;
