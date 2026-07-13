import { Autocomplete, CircularProgress, Grid, TextField } from '@mui/material';
import * as query from '@arcgis/core/rest/query.js';
import Query from '@arcgis/core/rest/support/Query';
import React, { useState } from 'react';
import { QueryManager } from '../../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/Base/QueryManager';
import { appConfig } from '../../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/Base/configs/appConfig';
interface OwnProps {
    field: {
        label: string;
        type: string;
        keyField: string;
        valueField: Array<string>;
        searchUrl: string;
        munLabel:  string;
        regionLabel: string;
    };
    style?: React.CSSProperties;
    onChange: (value: any) => void;
}

type Props = OwnProps;
const QuerySearch = (props: Props) => {
    const [open, setOpen] = useState(false);
    const [options, setOptions] = useState([]);
    const [features, setFeatures] = useState([]);
    const [loading, setLoading] = useState(false);
    const [timer, setTimer] = useState<NodeJS.Timeout | null>(null);
    const [searchValue, setSearchValue] = useState('');

    const handleOpen = () => {
        setOpen(true);
    };

    const handleClose = () => {
        setOpen(false);
    };

    const handleInputChange = (event: React.SyntheticEvent<Element, Event>, value: string) => {
        setSearchValue(value);
        if (timer) {
            clearTimeout(timer);
        }

        if (value.length >= 3) {
            setOpen(true);
            setLoading(true);


            const queryObject = {
                outFields: [props.field.keyField, props.field.valueField],
                where: `UPPER(${props.field.keyField}) LIKE '%${value.toUpperCase()}%'`,
                orderByFields: [`${props.field.keyField} ASC`],
                returnGeometry: false,
                num: 100,
            } as Query;

            const newTimer = setTimeout(() => {
                QueryManager.fetch(props.field.searchUrl, queryObject, query.executeQueryJSON)
                    .then((response) => {
                        setLoading(false);
                        if (response && response.features.length > 0) {
                            const formattedOptions = response.features.map((item: any, index: number) => ({
                                title: `${item.attributes[props.field.valueField[0]]}, ${props.field.munLabel} ${item.attributes[props.field.valueField[1]]}, ${props.field.regionLabel} ${item.attributes[props.field.valueField[2]]}`,
                                id: index,
                            }));
                            setFeatures(response.features);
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
            sx={{ width: '100% ' }}
            style={props.style}
            open={open}
            onClose={handleClose}
            isOptionEqualToValue={(option, value) => option.title === value.title}
            getOptionLabel={(option) => option.title || ''}
            options={options}
            noOptionsText={(appConfig.data as any)["labelsData"]?.noDataLabel || ""}
            loadingText={(appConfig.data as any)["labelsData"]?.searchingLabel || ""}
            loading={loading}
            inputValue={searchValue}
            onInputChange={(event, value, reason) => {
                // if (reason === "input") {
                //     handleInputChange(event, value)
                // }
                handleInputChange(event, value)
            }}
            clearOnBlur={false}
            disabled={props.field.disabled || false}
            onChange={(event, value, reason) => {
                if (reason === 'clear') {
                    setOptions([]);
                    setFeatures([]);
                    props.onChange('');
                    return;
                }
                props.onChange(value.title); // Call the onChange prop with the selected value
            }}

            renderInput={(params) => (
                <TextField
                    {...params}
                     className={'textFieldCreatePanel'}
                    InputLabelProps={{className:'labelCreatePanel'}}
                    variant={'outlined'}
                    label={props.field.label}
                    inputProps={{
                           ...params.inputProps, 'data-testid': `textInput-searching-field`,
                        }}
                    InputProps={{
                        ...params.InputProps,
                        
                        endAdornment: (
                            <React.Fragment>
                                {loading ? <CircularProgress color="inherit" size={20} /> : null}
                                {params.InputProps.endAdornment}
                            </React.Fragment>
                        ),
                    }}
                />
            )}
        />
    );
};

export default QuerySearch;
