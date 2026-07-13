import { Autocomplete, TextField, CircularProgress } from '@mui/material';
import { appConfig } from '../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/Base/configs/appConfig';
import { QueryManager } from '../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/Base/QueryManager';
import * as query from "@arcgis/core/rest/query.js";
import React, { useState } from 'react';
import axios from 'axios';
import Query from '@arcgis/core/rest/support/Query';

interface SelfProps {
    url: string;
    onChange: (value: any) => void;
    style?: React.CSSProperties;
    keyField: string;
    valueField: string;
    label: any;
    required?: boolean
}

type Props = SelfProps;

const SearchField = (props: Props) => {
    const [open, setOpen] = useState(false);
    const [options, setOptions] = useState([]);
    const [loading, setLoading] = useState(false);
    const [timer, setTimer] = useState<NodeJS.Timeout | null>(null);

    const handleOpen = () => {
        setOpen(true);
    };

    const handleClose = () => {
        setOpen(false);
    };

    const handleInputChange = (event: React.ChangeEvent<HTMLTextAreaElement | HTMLInputElement>) => {
        if (timer) {
            clearTimeout(timer); // Clear the previous timer
        }

        if (event.target.value.length >= 3) {
            setOpen(true);
            setLoading(true);
            const newTimer = setTimeout(() => {
                const queryObject =  {
                    outFields: [props.keyField, props.valueField],
                    returnGeometry: false,
                    where: `upper(${props.valueField}) like '%${event.target.value?.toUpperCase()}%'`,
                    orderByFields: [`${props.valueField} ASC`],
                    num: 10,
                    start : 0
                } as Query;
                
                QueryManager.fetch(props.url, queryObject, query.executeQueryJSON)
                    .then((response) => {
                        setLoading(false);
                        if (response.features && response.features.length > 0) {
                            const formattedOptions = response.features.map((item: any) => ({
                                title: item.attributes[props.valueField],
                                identificationCode: item.attributes[props.keyField],
                            }));
                            setOptions(formattedOptions);
                        } else {
                            setOptions([]);
                        }
                    })
                    .catch((error) => {
                        setLoading(false);
                    });
            }, 500);

            setTimer(newTimer);
        }
    };

    return (
        <Autocomplete
            id="searching-field"
            sx={{ width: '100% '}}
            style={props.style}
            open={open}
            onClose={handleClose}
            isOptionEqualToValue={(option, value) => option.title === value.title}
            getOptionLabel={(option) => option.title || ''}
            options={options}
            loadingText={(appConfig.data as any)["labelsData"]?.searchingLabel || ""}
            noOptionsText={(appConfig.data as any)["labelsData"]?.noDataLabel || ""}
            loading={loading}
            onChange={(event, value) => {
                props.onChange(value ? value : null); 
            }}
            renderInput={(params) => (
                <TextField
                    {...params}
                    className={ "textFieldCreatePanel" }
                    fullWidth
                    required={props.required}
                    inputProps={{...params.inputProps, 'data-testid':`autocomplete-textInput` }}
                    InputLabelProps={{ className: "labelCreatePanel" }}
                    label={props.label || "Oрганизация"}
                    onChange={(event) => handleInputChange(event)}
                    InputProps={{
                        ...params.InputProps,
                        endAdornment: (
                            <>
                                {loading ? <CircularProgress color="inherit" size={20} /> : null}
                                {params.InputProps.endAdornment}
                            </>
                        ),
                    }}
                />
            )}
        />
    );
};

export default SearchField;
