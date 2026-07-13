import { MenuItem, TextField } from '@mui/material';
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
        defaultLabel?: string;

    };
    disabled: boolean;
    fieldError: IFieldError;
    fieldKey: string;
    value: string;
    onChange: (value: string) => void;
    style?: React.CSSProperties;
}

interface Option {
    id: string;
    label: string;
}

type Props = SelfProps;

const optionsField = (props: Props) => {
    const [options, setOptions] = useState([] as Option[]);
    const [value, setValue]= useState("-1")
    useEffect(() => {
        if (props.fieldInfo.domainUrl) {
            axios
                .get(props.fieldInfo.domainUrl)
                .then((response) => {
                    const options = [
                        { id: "-1", label: props.fieldInfo.defaultLabel || 'Select an option' },
                    ];
                    response.data.forEach((item: any) => {
                        options.push({
                            id: item.id,
                            label: item.description,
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
        setValue(props.value || "-1")
    }, []);
   useEffect(() => {
        setValue(props.value || "-1")
    }, [props.value]);
    return (
        <TextField
            id={`standard-select-organization-${props.fieldKey}`}
            data-testid={`createOrganization-${props.fieldKey}`}
            select
            style={props.style}
            defaultValue={"-1"}
            value={value}
            className={"textFieldCreatePanel" }
            fullWidth
            inputProps={{'data-testid':`createOrganization-textInput-${props.fieldKey}` }}
            InputLabelProps={{ className: 'labelCreatePanel' }}
            disabled={props.disabled}
            label={props.fieldInfo.label}
            error={props.fieldError ? props.fieldError.error : false}
            helperText={props.fieldError ? props.fieldError.message : ''}
            onChange={(event) => {
                const selectedOption = options.find(option => option.id === event.target.value);
                // setValue(selectedOption?.id)
                props.onChange(selectedOption?.id.toString() as string); // Ensure the value is a string
            }}
        >
            {options.map((option, index) => (
                <MenuItem id={`standard-select-organization-option-${props.fieldKey}-${option.id}`} data-testid={`menu-item-${props.fieldKey}-${index}`}key={option.id} value={option.id}>
                    {option.label}
                </MenuItem>
            ))}
        </TextField>
    );
};

export default optionsField;
