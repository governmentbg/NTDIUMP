import { Autocomplete, TextField, CircularProgress } from '@mui/material';
import { appConfig } from '../../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/Base/configs/appConfig';
import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { IOption } from './TagSearch';

interface SelfProps {
   field: {
        label: string;
        type: string;
        searchUrl: string;
        typeIds?: number[];
    };
    searchUrl?: string;
    organizationType?: number;
    onChange: (value: any) => void;
    value: IOption | null;
    adminService?: boolean;
    setSearchValue?: React.Dispatch<React.SetStateAction<IOption | null>>;
    style?: React.CSSProperties;
}

type Props = SelfProps;

const SearchField = (props: Props) => {
    const [open, setOpen] = useState(false);
    const [options, setOptions] = useState<IOption[]>([]);
    const [features, setFeatures] = useState([]);
    const [loading, setLoading] = useState(false);
    const [timer, setTimer] = useState<NodeJS.Timeout | null>(null);
    const [value, setValue] = useState(props.value || null);
    const [searchValue, setSearchValue] = useState(props.value?.label || '');

    const handleOpen = () => {
        setOpen(true);
    };

    const handleClose = () => {
        setOpen(false);
    };

    useEffect(() => {
        setValue(props.value);
        setSearchValue(props.value?[props.value.label, props.value.idCode, props.value.address].filter(Boolean).join(", ") : '');
    }, [props.value])
    
    const handleInputChange = (event: React.SyntheticEvent<Element, Event>, value: string) => {
        setSearchValue(value);
        if (timer) {
            clearTimeout(timer); 
        }

        if (value.length >= 3) {
            setOpen(true);
            setLoading(true);
             let typeIds = [0,1,2,3,4,5,6]

            if (props.field.typeIds && props.field.typeIds.length > 0) {
                typeIds = props.field.typeIds
            } else if (props.organizationType) {
                typeIds = [props.organizationType]
            }
            
            var query = {
                page: 1,
                pageSize: 10,
                name: value,
                typeIds: typeIds
            } as any
            if(props.adminService){
                query = {
                    page: 1,
                    pageSize: 10,
                    name: value
                }
                if(props.organizationType){
                    query.type = props.organizationType
                }
            }
            

            const newTimer = setTimeout(() => {
                axios
                    .post(
                        props.field.searchUrl,
                        query,
                        {
                            headers: { 'Access-Control-Allow-Origin': '*', accept: 'text/plain' },
                        },
                    )
                    .then((response) => {
                        setLoading(false);
                        if (response.data && response.data.result.length > 0) {
                            const formattedOptions = response.data.result.map((item: any, index: number) => ({
                                label: item.name,
                                id: item.id,
                                idCode: item.identificationcode,
                                address: item.address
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
            sx={{ width: '100%' }}
            style={props.style}
            open={open}
            onClose={handleClose}
            isOptionEqualToValue={(option, value) => option.label === value.label}
            getOptionLabel={(option) => [option.label, option.idCode, option.address].filter(Boolean).join(", ")}
            options={options}
            loadingText={(appConfig.data as any)["labelsData"]?.searchingLabel}
            noOptionsText={(appConfig.data as any)["labelsData"]?.noDataLabel}
            loading={loading}
            value={value}
            inputValue={searchValue}
            onInputChange={(event, value, reason) => {
                if (reason === "input") {
                    handleInputChange(event, value)
                }
            }}
            clearOnBlur={false}
            disabled={props.field.disabled || false}
            onChange={(event, value: IOption | null, reason) => {
                if (reason === 'clear') {
                    setOptions([])
                    setFeatures([])
                    props.onChange(null);
                    setSearchValue('');
                    return;
                }
                props.onChange(value);
                value? setSearchValue([value.label, value.idCode, value.address].filter(Boolean).join(", ")) : setSearchValue('');
            }}
             renderInput={(params) => (
                <TextField
                    {...params}
                    className={ "textFieldCreatePanel" }
                    fullWidth
                    InputLabelProps={{ className: "labelCreatePanel" }}
                    inputProps={{...params.inputProps, 'data-testid':`autocomplete-textInput` }}
                    label={props.field.label}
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
