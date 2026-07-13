import { Autocomplete, TextField, CircularProgress } from '@mui/material';
import { appConfig } from '../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/Base/configs/appConfig';
import { QueryManager } from '../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/Base/QueryManager';
import * as query from "@arcgis/core/rest/query.js";
import React, { useEffect, useState } from 'react';
import axios from 'axios';
import Query from '@arcgis/core/rest/support/Query';
import * as Locator from "@arcgis/core/rest/locator.js";
import { SpatialReference } from '@arcgis/core/geometry';

interface SelfProps {
    url: string;
    onChange: (value: any) => void;
    style?: React.CSSProperties;
    keyField: string;
    outFields: Array<string>;
    label: string;
    maxResultRecordCount: number;
    value: any;
}

type Props = SelfProps;

interface IGeoOptions {
    id: string;
    value: string;
    geometry: any;
}

const SearchFieldGeolocator = (props: Props) => {
    const [open, setOpen] = useState(false);
    const [options, setOptions] = useState(new Array<IGeoOptions>());
    const [loading, setLoading] = useState(false);
    const [timer, setTimer] = useState<NodeJS.Timeout | null>(null);
    const [value, setValue] = useState<any>(null);

    useEffect(() => {
        setValue(props.value);
    }, [props.value]);

    const handleOpen = () => {
        setOpen(true);
    };

    const handleClose = () => {
        setOpen(false);
    };

    const handleInputChange = (event: React.ChangeEvent<HTMLTextAreaElement | HTMLInputElement>)=> {
      //  if (timer) {
    //       clearTimeout(timer); // Clear the previous timer
    //    }

        if (event.target.value.length >= 3) {
            setOpen(true);
            setLoading(true);
          //  const newTimer = setTimeout(() => {
                Locator.addressToLocations(props.url, {
                    address: { singleLine: event.target.value },
                    maxLocations: props.maxResultRecordCount,
                    outFields: [...props.outFields, "MatchID"],
                    countryCode: 'BGR',
                    outSpatialReference: SpatialReference.WebMercator
                }).then(response => {
                    if (response && response.length > 0) {
                        const formattedOptions = response.map(addressCandidate =>  ({
                            id: addressCandidate.attributes["MatchID"],
                            value: addressCandidate.attributes[props.keyField],
                            geometry: addressCandidate.location,  }));
                        setOptions(formattedOptions);
                    } else {
                        setOptions([]);
                    }
                    setLoading(false);
                }).catch((error) => {
                    setLoading(false);
                });
          //  }, 300);

            //setTimer(newTimer);
        }
    }

    return (
        <Autocomplete
            id="searching-field"
            sx={{ width: '100% '}}
            style={props.style}
            open={open}
            onClose={handleClose}
            isOptionEqualToValue={(option, value) => value && option.id === value.id}
            getOptionLabel={(option) => option.value || ''}
            value={value}
            options={options}
            loading={loading || options.length === 0}
            loadingText={(appConfig.data as any)["labelsData"]?.searchingLabel || ""}
            noOptionsText={(appConfig.data as any)["labelsData"]?.noDataLabel || ""}
            onChange={(event, value) => {
                props.onChange(value ? value : null); 
            }}
            renderOption={(props, option) => (
                <li {...props} data-testid={`autocomplete-option-${option.id}`} key={option.id}>{option.value}</li>
            )}
            renderInput={(params) => (
                <TextField
                    {...params}
                    className={ "textFieldCreatePanel" }
                    fullWidth
                    inputProps={{...params.inputProps, 'data-testid':`autocomplete-textInput` }}
                    InputLabelProps={{ className: "labelCreatePanel" }}
                    label={props.label || "Геолокатор"}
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

export default SearchFieldGeolocator
