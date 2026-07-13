import { Autocomplete, TextField, CircularProgress } from '@mui/material';
import { appConfig } from '../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/Base/configs/appConfig';
import { QueryManager } from '../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/Base/QueryManager';
import * as query from "@arcgis/core/rest/query.js";
import React, { useEffect, useState } from 'react';
import axios from 'axios';
import Query from '@arcgis/core/rest/support/Query';
import Field from '@arcgis/core/layers/support/Field';
import UrlHelper from '../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/Base/helpers/UrlHelper';

interface SelfProps {
    config: {
        mapGroupId: string;
        operationalLayerId : string;
        layerId: string;
        label: string;
        valueFieldName:  string;
        valueFieldPrefix: string;
        valueFieldMun: string;
        valueFieldReg: string;
        valueFieldEkatte: string;
        fields: Array<string>;
        formatStringPrefix:  string;
        formatStringName: string;
        formatStringMun: string;
        formatStringReg: string;
    }
    onChange: (value: any) => void;
    style?: React.CSSProperties;
    label: string;
    returnGeometry: boolean;
    value: any;
}

type Props = SelfProps;

const SearchFieldMapServer = (props: Props) => {
    const [open, setOpen] = useState(false);
    const [options, setOptions] = useState([]);
    const [loading, setLoading] = useState(false);
    const [timer, setTimer] = useState<NodeJS.Timeout | null>(null);
    const [fields, setFields] = useState<Array<Field>>([]);
    const [url, setUrl] = useState<string>('');
    const [value, setValue] = useState<any>(null);

    useEffect(() => {
        if(appConfig.data.mapGroups?.[props.config.mapGroupId].operationalLayers?.[props.config.operationalLayerId].layers?.[props.config.layerId].esrifields){
           setFields(appConfig.data.mapGroups?.[props.config.mapGroupId].operationalLayers?.[props.config.operationalLayerId].layers?.[props.config.layerId].esrifields as Array<Field>);
           setUrl(appConfig.data.mapGroups?.[props.config.mapGroupId].operationalLayers?.[props.config.operationalLayerId].layers?.[props.config.layerId].url as string);
        }
    }, []);
     useEffect(() => {
        setValue(props.value);
    }, [props.value]);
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
                    outFields: props.config.fields,
                    returnGeometry: props.returnGeometry,
                    where: `upper(${props.config.valueFieldName}) like '%${event.target.value?.toUpperCase()}%'`,
                    orderByFields: [`${ props.config.valueFieldName} ASC`],
                    num: 10,
                    start : 0
                } as Query;
                
                QueryManager.fetch(url, queryObject, query.executeQueryJSON)
                    .then((response) => {
                        setLoading(false);
                        if (response.features && response.features.length > 0) {
                            const formattedOptions = response.features.map((item: any) => {
                                let resultLabelName  = UrlHelper.graphicFormatToString(props.config.formatStringName, item, fields);
                                if(item.attributes[props.config.valueFieldPrefix]) {
                                    resultLabelName =UrlHelper.graphicFormatToStringWithSubtypes(props.config.formatStringPrefix, item, fields) + ' ' + resultLabelName;
                                }   
                                if(item.attributes[props.config.valueFieldMun]) {
                                    resultLabelName = resultLabelName + ', ' + UrlHelper.graphicFormatToString(props.config.formatStringMun, item, fields);
                                }   
                                if(item.attributes[props.config.valueFieldReg]) {
                                    resultLabelName = resultLabelName + ', ' + UrlHelper.graphicFormatToString(props.config.formatStringReg, item, fields);
                                }
                                return {
                                    value: resultLabelName,
                                    ekatte: item.attributes[props.config.valueFieldEkatte],
                                    geometry: item.geometry
                                }
                            });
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
            value={value}
            isOptionEqualToValue={(option, value) => value && option.value === value.value}
            getOptionLabel={(option) => option.value || ''}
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
                    inputProps={{...params.inputProps, 'data-testid':`autocomplete-textInput` }}
                    InputLabelProps={{ className: "labelCreatePanel" }}
                    label={props.label || "Търсене"}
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

export default SearchFieldMapServer;
