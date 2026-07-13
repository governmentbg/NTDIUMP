import { MenuItem, TextField } from '@mui/material';
import { IconButton, InputAdornment } from '@mui/material';
import ClearIcon from '@mui/icons-material/Clear';
import axios from 'axios';
import React from 'react';
import { useEffect, useState } from 'react';
import { IFieldError } from './IOrganizationEditor';

interface SelfProps {
    fieldInfo: {
        label: string;
        type: string;
        options?: Option[];
        domainUrl?: string;

    };
    disabled: boolean;
    fieldError: IFieldError;
    fieldKey: string;
    value: string;
    onChange: (value: string | null) => void;
    style?: React.CSSProperties;
}

interface Option {
    id: string | null;
    label: string;
}

type Props = SelfProps;

const CountryOptions = (props: Props) => {
    const [options, setOptions] = useState([] as Option[]);
    const [value, setValue]= useState("")
    useEffect(() => {
        if (props.fieldInfo.domainUrl) {
            axios
                .get(props.fieldInfo.domainUrl)
                .then((response) => {
                    const options = new Array();
                    response.data.forEach((item: any) => {
                        if(item.nameen!= "BGR")
                            options.push({
                                id: item.code.toString(),
                                label: item.name,
                            });
                    });
                    setOptions(options);
                })
                .catch((error) => {
                    console.error('Error fetching options:', error);
                });
        } else {
           setOptions(props.fieldInfo.options || []);
        }
        setValue(props.value || "")
    }, []);
   useEffect(() => {
        setValue(props.value || "")
    }, [props.value]);
    const handleClear =() => {
        setValue("")
        props.onChange(null);
    }
    return (
        <TextField
            id={`standard-select-organization-${props.fieldKey}`}
            data-testid={`createOrganization-${props.fieldKey}`}
            select
            style={props.style}
            value={value}
            className={"textFieldCreatePanel" }
            fullWidth
            InputLabelProps={{ className: 'labelCreatePanel' }}
            disabled={props.disabled}
            label={props.fieldInfo.label}
            error={props.fieldError ? props.fieldError.error : false}
            helperText={props.fieldError ? props.fieldError.message : ''}
            onChange={(event) => {
                const selectedOption = options.find(option => option.id === event.target.value);
                props.onChange(selectedOption?.id as string);
            }}
            inputProps={{ 'data-testid': `createOrganization-textInput-${props.fieldKey}` }}
            InputProps={{

                endAdornment: value && (
                <InputAdornment position="end" style={{marginRight: '24px'}}>
                    <IconButton
                    onClick={handleClear}
                    size="small"
                    edge="end"
                    aria-label="clear selection"
                    >
                    <ClearIcon className={'primary'} fontSize="small" />
                    </IconButton>
                </InputAdornment>
        ),
      }}
        >
            {options.map((option) => (
                <MenuItem id={`standard-select-organization-option-${props.fieldKey}-${option.id}`} key={option.id} value={option.id}>
                    {option.label}
                </MenuItem>
            ))}
        </TextField>
    );
};

export default CountryOptions;
