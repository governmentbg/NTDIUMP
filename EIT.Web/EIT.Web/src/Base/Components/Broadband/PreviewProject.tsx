import React, { useState, useRef, useEffect } from 'react';
import {
    Box,
    Button,
    Typography,
    Grid,
    Container,
    IconButton,  Card
} from '@mui/material';
import ActionsController from '../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/ActionsController/ActionsController';
import UrlHelper from '../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/Base/helpers/UrlHelper';
import {
    IButtonInfo,
    IUrlInfo,
} from '../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/Base/interfaces/reducers/IAppConfig';
import EventsManager from '../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/ActionsController/EventsManager';
import ChildComponentPreview from './ChildComponentPreview';
import FieldHelper from '../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/Base/helpers/FieldsHelper';
import AttachmentsField from '../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/Base/components/DetailsPanel/AttachmentField';
import Graphic from '@arcgis/core/Graphic';

export interface IConfig {
    url: string;
    title: string;
    sketchId: string;
    hasGeometry: boolean;
    geometryType: string;
    symbolId: string;
    numberOfAttachments?: number;
    attachUrl: string;
    attachLabel: string;
    closeButton: IButtonInfo;
    buttonLabelSelect: string;
    buttonLabelChange: string;
    attachments: {
        downloadUrl: string;
        label: string;
    };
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
            };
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
    externalidentifier: string;
    projectname: string;
    projectstartdate: number | null;
    projectenddate: number | null;
    designduedate: number | null;
    projectduration: string;
    remark: string;
    locationdescription: string;
    attachmentsid: string;
    attachments?: Array<{
        id: string;
        name: string;
        size: string;
    }>;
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
    externalidentifier: '',
    projectname: '',
    projectstartdate: null,
    projectenddate: null,
    designduedate: null,
    projectduration: '',
    remark: '',
    locationdescription: '',
    attachmentsid: '',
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
const PreviewProject: React.FC<Props> = ({ config, panelKey }) => {
    const [payload, setPayload] = useState<IPayload>({
        project: { ...emptyAttributes },
        mobilenetworks: [],
        fixednetworks: [],
    });

    useEffect(() => {
        EventsManager.on('setPreviewProjectCompleted', (data) => {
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
            buttonPath: `panels/${panelKey}/closeButton`,
        });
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
            if (!(key in parentObj)) {
                return null;
            } else if( key != 'geometry') {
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
                    <IconButton  data-testid={`iconButton-close`} style={{ position: 'absolute', top: '0px', right: '0px', marginTop: '-8px' }} onClick={handleCloseButton}>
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
            {payload.project && payload.project.attachments && payload.project.attachments.length > 0 ?
            <Grid item xs={12}>
                <AttachmentsField
                    feature={payload.project as any}
                    label={config.attachments.label}
                    downloadUrl={config.attachments.downloadUrl}
                    attachments={payload.project.attachments}
                />
            </Grid>: null}
        </Grid>
    </Box>
    );
};

export default PreviewProject;
