import React, { useState } from 'react';
import { Geometry } from '@arcgis/core/geometry';
import MapView from '@arcgis/core/views/MapView';
import { ChildObject, IConfig } from './CreateProject';
import {
  TextField,
  MenuItem,
  Select,
  InputLabel,
  FormControl,
  Checkbox,
  ListItemText,
  OutlinedInput,
  Button,
  Typography,
  Grid,
  FormControlLabel, Card, IconButton
} from '@mui/material';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import bgLocale from 'date-fns/locale/bg';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import SearchFieldProject from './SearchFieldProject';
import UrlHelper from '../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/Base/helpers/UrlHelper';
import { IUrlInfo } from '../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/Base/interfaces/reducers/IAppConfig';
interface Props {
    config: IConfig;
    child: ChildObject;
    index: number;
    markZone?: (geometry: Geometry) => void;
    isMobile: boolean;
    errorObject: {[key: string]: boolean};
    remove: (index: number) => void;
    onChange: (index: number, updated: ChildObject) => void;
}

const ChildComponent: React.FC<Props> = ({config,isMobile,errorObject, child, index, markZone, onChange, remove }) => {

    const handleAttrChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        onChange(index, { ...child, [name]: value });
    };

    const handleAttrChangeDate = (key: string, val: Date) => {
        onChange(index, { ...child, [key]: val?val.getTime() : null });
    };

    const handleChangeAutoComplete = (value: { attributes:{[key:string]: any}, geometry: any}, field: any) => {
        var payloadValues: {[key:string]: any} = {};
        Object.keys(field.fieldMapping).map((key) => {
            const keyValue = value ? value.attributes[key] : "";
            payloadValues[field.fieldMapping[key]] = keyValue;
        });
        if(value.geometry){

            payloadValues['zoneGeometry'] = value.geometry as Geometry;
            if(markZone) {
                markZone(value.geometry as Geometry);
            }
        } else {
            payloadValues['zoneGeometry'] = null;
        }
        onChange(index, { ...child, ...payloadValues });
    };

    return (
            <Grid container item spacing={2} style={{ display: 'flow'}}>
                <IconButton  data-testid={`iconButton-close`} style={{ float: 'right', marginTop: '14px' }} onClick={() => remove(index)}>
                    <img
                        style={{ height: '25px' }}
                        src={UrlHelper.getUrlPath(config.closeButton.iconUrl as IUrlInfo, window.configUrl)}
                    />
                </IconButton>
                {Object.keys(isMobile? config.mobilenetworks.fields : config.fixednetworks.fields).map((attrName, index) => {
                    const field =  isMobile? config.mobilenetworks.fields[attrName] : config.fixednetworks.fields[attrName]
                    const errorForField = field.required && errorObject[attrName] ? true : false;
                    return <Grid item xs={12} key={attrName} >
                        {field.type === 'text' && (
                            <TextField
                                className={ field.multiline?"textFieldMultilineCreatePanel":"textFieldCreatePanel" }
                                label={field.label}
                                name={attrName}
                                fullWidth
                                inputProps={{'data-testid':`textInput-${attrName}`}}
                                value={(child as any)[attrName]}
                                error={errorForField}
                                InputLabelProps={{ className: "labelCreatePanel" }}
                                multiline={field.multiline? true: false}
                                rows={field.multiline || 1}
                                required={field.required}
                                onChange={handleAttrChange}
                            />
                        )}
                        {field.type === 'number' && (
                            <TextField
                                className={ field.multiline?"textFieldMultilineCreatePanel":"textFieldCreatePanel" }
                                label={field.label}
                                name={attrName}
                                type="number"
                                fullWidth
                                error={errorForField}
                                value={(child as any)[attrName]}
                                inputProps={{'data-testid':`textInput-${attrName}`}}
                                InputLabelProps={{ className: "labelCreatePanel" }}
                                multiline={field.multiline? true: false}
                                rows={field.multiline || 1}
                                required={field.required}
                                onChange={handleAttrChange}
                            />
                        )}
                        {field.type === 'domain' && field.options && (
                            <FormControl fullWidth required={field.required}>
                                <InputLabel className={"labelCreatePanel"}>{field.label}</InputLabel>
                                <Select
                                    value={(child as any)[attrName] || ''}
                                    style={{ padding: '0px 5px'}}
                                    name={attrName}
                                    error={errorForField}
                                    onChange={ handleAttrChange }
                                    input={<OutlinedInput label={field.label} inputProps={{'data-testid':`selectInput-${attrName}`}} className={'textFieldCreatePanel'} />}
                                    >
                                    {Object.entries(field.options).map(([val, label]) => (
                                        <MenuItem key={val} value={val} data-testid={`menuItem-${attrName}`} >
                                        {label}
                                        </MenuItem>
                                    ))}
                                </Select>
                            </FormControl>
                        )}
                        {field.type === 'date' && (
                            <LocalizationProvider 
                                dateAdapter={AdapterDateFns} 
                                adapterLocale={bgLocale} >
                                <DatePicker
                                className={"datePickerCreatePanel"}
                                error={errorForField}
                                label={field.label}
                                slotProps={{ textField: {'data-testid': `date-picker-${attrName}`, style:{width: '100%'}, className: 'textFieldCreatePanel', InputLabelProps: { className: 'labelCreatePanel' } } }}
                                value={(child as any)[attrName]? new Date((child as any)[attrName]) : null}
                                onChange={(newValue) => handleAttrChangeDate(attrName, newValue as Date)}
                                />
                            </LocalizationProvider>
                        )}
                        {field.type == 'autocomplete' && (
                            <SearchFieldProject
                                url={field.url as string}
                                label={field.label}
                                error={errorForField}
                                fields={field.fields as string[]}
                                keyField={field.keyField as string}
                                valueField={field.valueField as string}
                                whereClause={field.whereClause as string}
                                style={{ width: '100%' }}
                                formatString={field.formatString as string}
                                onChange={(value) => {
                                    handleChangeAutoComplete(value, field)
                                }}
                            />
                        )}
                    </Grid>
                })}
            </Grid>
       
    );
};

export default ChildComponent;
