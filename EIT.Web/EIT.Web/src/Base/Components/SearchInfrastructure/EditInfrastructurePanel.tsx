import React, { useEffect, useState } from 'react';
import {
    MenuItem,
    Select,
    InputLabel,
    FormControl,
    OutlinedInput,
    Button,
    Typography,
    Grid, 
    IconButton, Box,
} from '@mui/material';
import ActionsController from '../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/ActionsController/ActionsController';
import Graphic from '@arcgis/core/Graphic';
import { appConfig } from '../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/Base/configs/appConfig';
import axios from 'axios';
import EventsManager from '../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/ActionsController/EventsManager';
import { IButtonInfo, IDetailsGroupFields, IUrlInfo } from '../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/Base/interfaces/reducers/IAppConfig';
import UrlHelper from '../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/Base/helpers/UrlHelper';
import Field from '@arcgis/core/layers/support/Field';
import FieldHelper from '../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/Base/helpers/FieldsHelper';
import Loader from '../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/Base/components/Loading/Loader';

type FieldType = 'text' | 'multiselect' | 'dropdown' | 'date' | 'autocomplete' | 'yesNoCheckbox';

interface FieldConfig {
    label: string;
    type: FieldType;
    multiline?: number;
    options?: Record<string, string>;
}

interface Config {
    title: string;
    url: string;
    editField: string;
    fields: IDetailsGroupFields;
    editFieldLabel: string;
    editvalues: {[key: string]: string},
    changeStatusButton: IButtonInfo;
    zoomButton: IButtonInfo;
    closeButton: IButtonInfo;
    errorMessage: string;
    servicesMapping?: {
        [key: string]: string;
    }
}

interface Props {
    config: Config;
    panelKey: string;
}

interface IResponseData {
    issuccessful: boolean;
    message: string;
}

const EditInfrastructurePanel: React.FC<Props> = ({ config, panelKey }) => {
    
    const [formValues, setFormValues] = useState<Record<string, any>>({});
    const [geometry, setGeometry] = useState<any>(null);
    const [loading, setLoading] = useState<any>(null);
    const [error, setError] = useState<string>('');
    const [layerId, setLayerId] = useState<string>('');
    const [fields, setFields] = useState<IDetailsGroupFields>({});

    useEffect(() => {
        EventsManager.on('setEditInfrastructureEnd', (data) => {
            if (data && data[0] && data[0][0] && data[0][0].features && data[0][0].features[0]) {
                setFormValues(data[0][0].features[0].attributes);
                setGeometry(data[0][0].features[0].geometry);
                const layerId = data[1]['layerId'];
                const fields = config?.fields;
                setLayerId(layerId || '');
                setFields(fields as IDetailsGroupFields || {});
                setError('');   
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
                oid: formValues['objectid'],
                status: formValues[config.editField],
                index: config.servicesMapping ? config.servicesMapping[layerId] : '',
            };
            setLoading(true);
            axios
                .post(config.url, payload)
                .then((response) => {
                    var result = response.data as IResponseData;
                    if (result && result.issuccessful) {
                        setLoading(false);
                        EventsManager.emit(`refreshPayloadTable-infrastructure${layerId}`);
                        ActionsController.sbMessages.showMessage('editStatusSuccess');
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

    const renderFields = () => {  
        const graphic = { attributes: {...formValues}, geometry: geometry } as Graphic;
        return <Grid style={{ paddingBottom: '20px' }}> {Object.entries(fields).map(([key, field]) => {
            if(key.toLowerCase() != config.editField.toLowerCase() && key != 'id' && graphic.attributes[key]) {
                return (
                    <Grid style={{ display: 'flex'}} key={key}>
                        <Typography className={'text-highlight'}>{`${field.label}:`}</Typography>
                        <Typography  className={'text'} style={{ paddingLeft: '10px' }}>{graphic.attributes[key]}</Typography>
                    </Grid>
                );
            }
        })}</Grid>
    }

    return (
         <Box className={'content-panel'} style={{ padding: '0px', maxWidth: '100%' }}>
            {loading ? <Loader size="60px" /> : null}
            <Grid container style={{ padding: '16px' }}>
                <Grid item xs={12} style={{ textAlign: 'center', position: 'relative', paddingBottom: '20px' }}>
                    <Typography className={'panel-title'}>{config.title}</Typography>
                    <IconButton
                        style={{ position: 'absolute', top: '0px', right: '0px', marginTop: '-8px' }}
                        onClick={handleCloseButton}
                    >
                        <img
                            style={{ height: '25px' }}
                            src={UrlHelper.getUrlPath(config.closeButton.iconUrl as IUrlInfo, window.configUrl)}
                        />
                    </IconButton>
                </Grid>
       
          
                {renderFields()}
                
                <Grid item xs={12} style={{ paddingBottom: '20px' }}>
                     <FormControl fullWidth >
                        <InputLabel className={"labelCreatePanel"}>{config.editFieldLabel}</InputLabel>
                        <Select
                            value={formValues[config.editField] || formValues[config.editField] == 0 ? formValues[config.editField].toString() : ''}
                            style={{ padding: '0px 5px'}}
                            onChange={(e) => handleChange(config.editField, e.target.value)}
                            input={<OutlinedInput data-testid={`selectInput-${config.editField}`} label={config.editFieldLabel} className={'textFieldCreatePanel'} />}
                        >
                            {Object.entries(config.editvalues).map(([val, label]) => (
                                <MenuItem key={val} data-testid={`menuItem-${val}`} value={val.toString()} title={label}>
                                    {label}
                                </MenuItem>
                            ))}
                        </Select>
                        </FormControl>
                </Grid> 
                {error ? (
                    <Grid item xs={12} style={{ padding: '16px', textAlign: 'center' }}>
                        <Typography style={{ fontSize: '15px', color: '#aa0000' }}>{error}</Typography>
                    </Grid>
                ) : null}
                <Grid item xs={12} alignItems={'center'} justifyContent={'end'} style={{ display: 'flex', paddingBottom: '20px' }}>
                    <Button
                        variant="contained"
                        data-testid={`button-change-status`}
                        onClick={() => handleSubmit()}
                        fullWidth
                        style={{ minWidth: '100px', flex: 1 }} >
                        {config.changeStatusButton.label}
                    </Button>
                  
                </Grid>
            </Grid>
        </Box>
    );
};

export default EditInfrastructurePanel;
