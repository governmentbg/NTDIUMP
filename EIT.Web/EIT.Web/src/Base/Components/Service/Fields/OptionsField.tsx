import { MenuItem, TextField } from '@mui/material';
import axios from 'axios';
import React from 'react';
import { useEffect, useState } from 'react';

interface SelfProps {
    fieldInfo: {
        label: string;
        type: string;
        domainUrl?: string;
        defaultLabel?: string;
    };
    onChange: (value: number) => void;
    style?: React.CSSProperties;
}

interface Option {
    id: number;
    name: string;
    description: string;
}

type Props = SelfProps;

const optionsField = (props: Props) => {
    const [options, setOptions] = useState([] as Option[]);

    useEffect(() => {
        if (props.fieldInfo.domainUrl) {
            axios
                .get(props.fieldInfo.domainUrl)
                .then((response) => {
                    const options = [
                        { id: -1, name: props.fieldInfo.defaultLabel || props.fieldInfo.label, description: props.fieldInfo.defaultLabel || props.fieldInfo.label },
                        ...response.data,
                    ];
                    setOptions(options);
                })
                .catch((error) => {
                    console.error('Error fetching options:', error);
                });
        } else {
            console.error('Domain URL is not provided in fieldInfo');
        }
    }, []);

    return (
        <TextField
            id="standard-select-organization"
            select
            style={props.style}
            className={'textFieldCreatePanel'}
            InputLabelProps={{className:'labelCreatePanel'}}
            variant={'outlined'}
            defaultValue={-1}
            label={props.fieldInfo.label}
            
            onChange={(event) => {
                const selectedOption = options.find(option => option.id === event.target.value);
                props.onChange(selectedOption.id);
            }}
        >
            {options.map((option) => (
                <MenuItem key={option.id} value={option.id}>
                    {option.description}
                </MenuItem>
            ))}
        </TextField>
    );
};

export default optionsField;
