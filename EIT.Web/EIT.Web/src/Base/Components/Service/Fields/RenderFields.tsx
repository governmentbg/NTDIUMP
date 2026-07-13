import { Grid, Typography, TextField, IconButton, InputAdornment } from '@mui/material';
import { IField } from '../../Panels/OrganizationEditor/IOrganizationEditor';
import React, { useEffect, useState } from 'react';
import { IApplicationInfoField } from '../IServicesConfig';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import dayjs, { Dayjs } from 'dayjs';
import UploadFileIcon from '@mui/icons-material/UploadFile';
import AttachmentButton from '../Buttons/AttachmentButton';
import ClearIcon from '@mui/icons-material/Clear';
import SearchTextWithTags, { IOption } from './TagSearch';
import QuerySearch from './QuerySearch';
import SearchField from './SearchField';

export const renderField = (
    field: IApplicationInfoField,
    key: string,
    value: string | File | string[] | File[] | IOption[],
    handleOnChange: (value: string | File | string[] | IOption | IOption[], key: string) => void,
    files?: File[],
) => {
    switch (field.type) {
        case 'date':
            return (
                <Grid
                    item
                    key={`dateField-${key}`}
                    style={{maxWidth: field.width, flex: 1, minWidth: `calc(${field.width} - 16px)`, margin: '0px'}}
                >
                    <LocalizationProvider dateAdapter={AdapterDayjs}>
                        <DatePicker
                            data-testid={`createOrganization-${key}`}
                            disabled={field.disabled}
                            label={field.label}
                            value={value ? dayjs(value, 'DD.MM.YYYY') : ''}
                            // defaultValue={dayjs(format(new Date(value), 'DD-MM-YYYY'))}
                            onChange={(newValue) => handleOnChange(newValue?.format('DD.MM.YYYY'), key)}
                            format="DD.MM.YYYY"
                            slotProps={{ textField: {
                                inputProps: {'data-testid':`datePicker-${key}`},
                                variant: 'outlined', fullWidth: true, style:{width: '100%'}, className: 'textFieldCreatePanel', InputLabelProps: { className: 'labelCreatePanel' } } }}
                        />
                    </LocalizationProvider>
                </Grid>
            );
        case 'textInput':
            return (
                <Grid
                    item
                    key={key}
                    style={{maxWidth: field.width, flex: 1, minWidth: `calc(${field.width} - 16px)`, margin: '0px'}}
                >
                    <TextField
                        label={field.label}
                        autoComplete="registration-name"
                        data-testid={`createOrganization-${key}`}
                        id="registration-name"
                        disabled={field.disabled}
                        className={'textFieldCreatePanel'}
                        inputProps={{
                            'data-testid': `createOrganization-textInput-${key}`,
                        }}
                        InputLabelProps={{className:'labelCreatePanel'}}
                        variant={'outlined'}
                        fullWidth
                        value={value? value : ''}
                        onChange={(event) => handleOnChange(event.target.value, key)}
                    />
                </Grid>
            );
        case 'querySearch':
            return (
                <Grid
                    item
                    key={`querySearch-${key}`}
                    style={{maxWidth: field.width, flex: 1, minWidth: `calc(${field.width} - 16px)`, margin: '0px'}}
                >
                    <QuerySearch field={field} onChange={(value) => handleOnChange(value, key)}/>
                </Grid>
            );
        case 'searchText':
            return (
                <Grid
                    item
                    key={`searchText-${key}`}
                    style={{maxWidth: field.width, flex: 1, minWidth: `calc(${field.width} - 16px)`, margin: '0px'}}
                >
                    <SearchField
                        field={field}
                        value={value as any}
                        onChange={(value: IOption) => {
                            handleOnChange(value, key);
                        }}
                        style={{ width: '100%' }}
                    />
                </Grid>
            );
        case 'searchMultiText':
            return (
                <Grid
                    key={`searchText-${key}`}
                   style={{maxWidth: field.width, flex: 1, minWidth: `calc(${field.width} - 16px)`, margin: '0px'}}
                >
                    <SearchTextWithTags
                        fieldConfig={field}
                        tags={value as any}
                        key={key}
                        tagKey={key}
                        onChange={(tags) => handleOnChange(tags, key)}
                    />
                </Grid>
            );
        case 'multilineText':
            return (
                <Grid 
                    key={`multilineText-container-${key}`} 
                    style={{maxWidth: field.width, flex: 1, minWidth: `calc(${field.width} - 16px)`, margin: '0px'}}
                >
                    <TextField
                        className={'multiFieldCreatePanel'}
                        InputLabelProps={{className:'labelCreatePanel'}}
                        variant={'outlined'}
                        label={field.label}
                        data-testid={`multilineText-textInput-testid-${key}`}
                        key={`multilineText-textInput-${key}`}
                        disabled={field.disabled}
                        fullWidth
                        multiline
                        rows={3}
                        value={value || field.defaultValue}
                        onChange={(event) => handleOnChange(event.target.value, key)}
                        // error={fieldError ? fieldError.error : false}
                        // helperText={fieldError ? fieldError.message : ''}
                        // onBlur={(event) => handleCheckField(event, 'name')}
                    />
                </Grid>
            );
        case 'multipleAttachments':
            return (
                <Grid
                    data-testid={`multipleAttachments-${key}`}
                    key={`multipleAttachments-${key}`}
                    style={{maxWidth: field.width, flex: 1, minWidth: `calc(${field.width} - 16px)`, margin: '0px',display: 'flex', flexDirection: 'column'}}
                >
                    <Grid style={{ display: 'flex', alignItems: 'center', marginBottom: '5px' }}>
                        <Typography className={'text'}>{field.label}</Typography>
                        <AttachmentButton
                            tooltip={field.tooltip}
                            multiple={true}
                            disabled={field.disabled}
                            onSelect={(selectedFiles) => {
                                const updatedFiles = [...(files as File[]), selectedFiles[0]];
                                handleOnChange(updatedFiles, key);
                            }}
                            id={`attachment-button-${key}`}
                        />
                    </Grid>
                    <Grid>
                        {files
                            ? files.map((file, index) => (
                                  <Grid style={{ display: 'flex', flexDirection: 'row', alignItems: 'center' }}>
                                      <Typography className={'text-highlight'} key={file.name} style={{ fontSize: '12px' }}>
                                          {file.name} - {file.size} KB
                                      </Typography>
                                      <IconButton
                                          disabled={field.disabled}
                                          onClick={() => {
                                              let updatedFiles = [...(files as File[])];
                                              updatedFiles.splice(index, 1);
                                              handleOnChange(updatedFiles, key);
                                          }}
                                          style={{ color: field.disabled ? '#bdbdbd' : '#015b94' }}
                                      >
                                          <ClearIcon />
                                      </IconButton>
                                  </Grid>
                              ))
                            : null}
                    </Grid>
                </Grid>
            );
        case 'documentAttachment':
            return (
                <Grid
                    data-testid={`documentAttachment-${key}`}
                    key={`documentAttachment-${key}`}
                    style={{maxWidth: field.width, flex: 1, minWidth: `calc(${field.width} - 16px)`, margin: '0px',display: 'flex', flexDirection: 'column'}}
                >
                    <Typography className={'text'}>{field.label}</Typography>
                    <TextField
                        className={'textFieldCreatePanel'}
                        InputLabelProps={{className:'labelCreatePanel'}}
                        variant={'outlined'}
                        value={value ? `${(value as File).name} - ${(value as File).size} KB` : ''}
                        disabled={true}
                        fullWidth
                        InputProps={{
                            endAdornment: (
                                <InputAdornment position="end">
                                    <AttachmentButton
                                        tooltip={field.tooltip}
                                        onSelect={(file) => {
                                            handleOnChange(file[0], key);
                                        }}
                                        id={`attachment-button-${key}`}
                                    />
                                </InputAdornment>
                            ),
                        }}
                    />
                </Grid>
            );
        default:
            return null;
    }
};

export function useDebounce<T>(value: T, delay: number): T {
    const [debounced, setDebounced] = useState(value);

    useEffect(() => {
        const handler = setTimeout(() => setDebounced(value), delay);
        return () => clearTimeout(handler);
    }, [value, delay]);

    return debounced;
}
