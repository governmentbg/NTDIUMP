import React from 'react';
import Graphic from '@arcgis/core/Graphic';
import { Grid, OutlinedInput, TextField, Card, Select, Typography, ListItemText, InputLabel, FormControl, MenuItem, Checkbox, FormControlLabel } from '@mui/material';
import bgLocale from 'date-fns/locale/bg';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import HtmlView from '../News/HtmlView';
import SearchField from '../CreatePanels/SearchField';
import AttachmentsField from '../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/Base/components/DetailsPanel/AttachmentField';
import AttachmentDownloadButton from '../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/Base/components/DetailsPanel/AttachmentDownloadButton';
import { actionsWrapperSx } from './style';

export type FieldType = 'text' | 'multiselect' | 'dropdown' | 'date' | 'autocomplete' | 'yesNoCheckbox' | 'hyperlinkPreview' | 'html';

export interface FieldConfig {
    label: string;
    type: FieldType;
    multiline?: number;
    options?: Record<string, string>;
    required?: boolean;
    textOptions: true;
    url?: string;
    keyFieldName: string;
    valueFieldName: string;
    keyValueName: string;
};

export interface AttachmentConfig {
    label: string;
    downloadUrl: string;
};

interface FormFieldProps {
    field: FieldConfig;
    fieldKey: string;
    value: any;
    handleChange: Function;
    disabled?: boolean;
}

interface FormLinkProps {
    field: FieldConfig;
    value: any;
}

interface FormHtmlProps extends FormLinkProps { }

interface FormAutocompleteProps {
    field: FieldConfig;
    fieldKey: string;
    handleChange: Function;
}

interface FormAttachmentProps {
    formValues: Record<string, any>;
    attachmentConfig: AttachmentConfig;
}

interface ErrorProps {
    error: string;
}

export const FormTextField: React.FC<FormFieldProps> = ({ field, fieldKey, value, handleChange, disabled = false }) => {
    return (
        <TextField
           className={ field.multiline?"textFieldMultilineCreatePanel":"textFieldCreatePanel" }
            label={field.label}
            disabled={disabled}
            fullWidth
            value={value || ""}
            inputProps={{'data-testid':`textInput-${fieldKey}` }}
            InputLabelProps={{ className: "labelCreatePanel" }}
            multiline={field.multiline ? true : false}
            rows={field.multiline || 1}
            onChange={(e) => handleChange(fieldKey, e.target.value)}
        />
    );
};

export const FormDateField: React.FC<FormFieldProps> = ({ field, fieldKey, value, handleChange, disabled = false }) => {
    return (
        <LocalizationProvider
            dateAdapter={AdapterDateFns}
            adapterLocale={bgLocale} >
            <DatePicker
                className={"datePickerCreatePanel"}
                disabled={disabled}
                label={field.label}
                slotProps={{ textField: { 
                    inputProps:{'data-testid':`textInput-${fieldKey}` }, 
                    style: { width: '100%' }, 
                    className: 'textFieldCreatePanel', 
                    InputLabelProps: { className: 'labelCreatePanel' } } }}
                value={value || null}
                onChange={(newValue) => handleChange(fieldKey, newValue)}
            />
        </LocalizationProvider>
    )
};

export const FormYesNoField: React.FC<FormFieldProps> = ({ field, fieldKey, value, handleChange, disabled = false }) => {
    return (
        <FormControlLabel
            control={
                <Checkbox
                    disabled={disabled}
                    data-testid={`checkbox-${fieldKey}`}
                    checked={value === 'Yes'}
                    onChange={(event) => handleChange(event, fieldKey)}
                />
            }
            label={field.label}
        />
    )
};

export const FormLinkField: React.FC<FormLinkProps> = ({ field, value }) => {
    return (
        <TextField
            className={"textFieldCreatePanel"}
            label={field.label}
            disabled
            fullWidth
            inputProps={{'data-testid':`textInput-FormLinkField` }}
            value={formatUrl(value)}
            InputLabelProps={{ className: "labelCreatePanel" }}
        />
    )
};

export const FormHtmlField: React.FC<FormHtmlProps> = ({ field, value }) => {
    return (
        <Card>
            <Typography sx={{ pl: "18px", pt: "5px", opacity: 0.5 }}>
                {field.label}
            </Typography>
            <HtmlView html={value} styleProps={{ maxHeight: "400px" }} />
        </Card>
    )
};

export const FormDropdownField: React.FC<FormFieldProps> = ({ field, fieldKey, value, handleChange, disabled = false }) => {
    return (
        <FormControl fullWidth required={field?.required}>
            <InputLabel className={'labelCreatePanel'}>{field.label}</InputLabel>
            <Select
                disabled={disabled}
                value={value || ''}
                style={{ height: '40px' }}
                onChange={(e) => handleChange(fieldKey, e.target.value)}
                input={<OutlinedInput data-testid={`selectInput-${fieldKey}`} label={field.label} className={'textFieldCreatePanel'} />}
            >
                {Object.entries(field?.options || {}).map(([val, label]) => (
                    <MenuItem key={val} data-testid={`menuItem-${val}`} value={val}>
                        {label}
                    </MenuItem>
                ))}
            </Select>
        </FormControl>
    )
};

export const FormMultiSelectField: React.FC<FormFieldProps> = ({ field, fieldKey, value, handleChange, disabled = false }) => {
    return (
        <FormControl fullWidth required={field.required}>
            <InputLabel className={'labelCreatePanel'}>{field.label}</InputLabel>
            <Select
                disabled={disabled}
                multiple
                multiline={field.multiline ? true : false}
                rows={field.multiline || 1}
                value={value || []}
                style={{ height: '40px' }}
                onChange={(e) => handleChange(fieldKey, e.target.value)}
                input={<OutlinedInput 
                        data-testid={`selectInput-${fieldKey}`} label={field.label} className={'textFieldCreatePanel'} />}
                renderValue={(selected: any) =>
                    (selected as string[]).map((val) => field.options?.[val]).join(', ')
                }
            >
                {Object.entries(field?.options || {}).map(([val, label]) => (
                    <MenuItem key={val} data-testid={`menuItem-${val}`} value={val}>
                        <Checkbox checked={value?.includes(val) || false} />
                        <ListItemText primary={label} />
                    </MenuItem>
                ))}
            </Select>
        </FormControl>
    )
};

export const FormAutocompleteField: React.FC<FormAutocompleteProps> = ({ field, fieldKey, handleChange }) => {
    return (
        <SearchField
            url={field.url as string}
            label={field.label}
            keyField={field.keyFieldName}
            valueField={field.valueFieldName}
            onChange={(value) => {
                handleChange(value?.identificationCode, value?.title, field, fieldKey);
            }}
        />
    )
};

export const FormErrorField: React.FC<ErrorProps> = ({ error }) => {
    return (
        <Grid item xs={12} style={{ padding: '16px', textAlign: 'center' }}>
            <Typography style={{ fontSize: '15px', color: '#aa0000' }}>{error}</Typography>
        </Grid>
    )
};

export const FormAttachmentDownload: React.FC<FormAttachmentProps> = ({ formValues, attachmentConfig }) => {
    return (
        <Grid container item>
            <AttachmentDownloadButton feature={new Graphic({ attributes: formValues })} label={attachmentConfig.label}
                downloadUrl={attachmentConfig.downloadUrl} attachments={formValues["attachments"]} />
        </Grid>
    )
};

export const FormAttachmentField: React.FC<FormAttachmentProps> = ({ formValues, attachmentConfig }) => {
    return (
        <Grid container item >
            <AttachmentsField feature={new Graphic({ attributes: formValues })} label={attachmentConfig.label}
                downloadUrl={attachmentConfig.downloadUrl} attachments={formValues["attachments"]} />
        </Grid>
    )
};

export const formatUrl = (value: string) => {
    if (!value || !value.trim()) {
        return "";
    }
    const url = value.trim();
    if (/^https?:\/\//i.test(url)) {
        return url;
    }
    if (url.startsWith("//")) {
        return url;
    }
    return `https://${url}`;
};


