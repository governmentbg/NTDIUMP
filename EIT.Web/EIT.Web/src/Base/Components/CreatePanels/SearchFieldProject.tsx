import { Autocomplete, TextField, CircularProgress } from '@mui/material';
import { appConfig } from '../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/Base/configs/appConfig';
import { QueryManager } from '../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/Base/QueryManager';
import * as query from "@arcgis/core/rest/query.js";
import React, { useState } from 'react';
import axios from 'axios';
import Query from '@arcgis/core/rest/support/Query';
import UrlHelper from '../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/Base/helpers/UrlHelper';

interface SelfProps {
    url: string;
    onChange: (value: any) => void;
    style?: React.CSSProperties;
    keyField: string;
    valueField: string;
    label: string;
    whereClause?: string;
    fields: Array<string>;
    formatString: string;
    error?: boolean;
}

type Props = SelfProps;

const SearchFieldProject = (props: Props) => {
    const [options, setOptions] = useState([]);
    const [loading, setLoading] = useState(false);
    const [timer, setTimer] = useState<NodeJS.Timeout | null>(null);
    const [open, setOpen] = useState(false);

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
                    outFields: props.fields,
                    returnGeometry: true,
                    where: `${props.whereClause? props.whereClause : '1=1'} and UPPER(${props.valueField}) like '%${event.target.value?.toUpperCase()}%'`,
                    orderByFields: [`${props.valueField} ASC`],
                    num: 10,
                    start : 0
                } as Query;
                
                QueryManager.fetch(props.url, queryObject, query.executeQueryJSON)
                    .then((response) => {
                        setLoading(false);
                        if (response.features && response.features.length > 0) {
                            const formattedOptions = response.features.map((item: any) => ({
                                title:  UrlHelper.graphicFormatToString(props.formatString, item),
                                id: item.attributes[props.keyField],
                                attributes: item.attributes,
                                geometry: item.geometry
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
            isOptionEqualToValue={(option, value) => option.id === value.id}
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
                    error={props.error}
                    inputProps={{...params.inputProps, 'data-testid':`autocomplete-textInput` }}
                    InputLabelProps={{ className: "labelCreatePanel" }}
                    label={props.label || "Зони"}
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

export default SearchFieldProject;
