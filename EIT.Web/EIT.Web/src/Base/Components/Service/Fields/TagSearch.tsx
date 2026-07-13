import { Autocomplete, TextField, Chip, Box, styled } from '@mui/material';
import axios from 'axios';
import React, { useEffect, useState } from 'react';
import { IApplicationInfoField } from '../IServicesConfig';
import { useDebounce } from './RenderFields';
import { set } from 'date-fns';

const CustomChp = styled(Chip)(() => ({
    // maxWidth: 120,
    '& .MuiChip-label': {
        overflow: 'hidden',
        textOverflow: 'ellipsis',
        whiteSpace: 'nowrap',
    }
}));

const CustomBox = styled(Box)(() => ({
    mt: 1,
    display: 'flex',
    flexWrap: 'wrap',
    gap: 1,
}));

const emptyGeometry = {
    spatialreference: null,
    rings: null,
    x: null,
    y: null,
    xmin: null,
    ymin: null,
    xmax: null,
    ymax: null,
}

interface OwnProps {
    tagKey: string;
    fieldConfig: IApplicationInfoField;
    tags: IOption[];
    onChange: (value: IOption[]) => void;
}

export interface IOption {
    label: string;
    id: string;
    idCode: string;
    address: string;
}

type Props = OwnProps;

const SearchTextWithTags = (props: Props) => {
    const [tags, setTags] = useState<IOption[]>([]);
    const [options, setOptions] = useState<IOption[]>([]);
    const [searchValue, setSearchValue] = useState<string>('');
    const [loading, setLoading] = useState(false);
    const [open, setOpen] = useState(false);
    const debouncedInput = useDebounce(searchValue, 500);
    
    const handleOpen = () => {
        setOpen(true);
    };

    const handleClose = () => {
        setOpen(false);
    };
    useEffect(() => {
        if(props.tags) {
            setTags(props.tags);
        }
    }, [])

    useEffect(() => {
        if(props.tags) {
            setTags(props.tags);
        }
    }, [props.tags])

    useEffect(() => {
        if (debouncedInput.length >= 3) {
            setLoading(true);
            setOpen(true);
            const query = {
                geometry: emptyGeometry,
                page: 1,
                pageSize: 10,
                name: debouncedInput,
                typeids: [4],
            };
            axios
                .post(`${props.fieldConfig.searchUrl}`, query, {
                    headers: { 'Access-Control-Allow-Origin': '*', accept: 'text/plain' },
                })
                .then((response) => {
                    setLoading(false);
                    if (response.data && response.data.result.length > 0) {
                        const formattedOptions = response.data.result.map((item: any) => {
                            return {
                                label: item.name,
                                id: item.id,
                                idCode: item.identificationcode,
                                address: item.address,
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
        }
    }, [debouncedInput])
    
    const handleOnChange = (value: IOption[]) => {
       // const muncipalitieIds = value.map(v => v.id);
        props.onChange(value);
    }

    return (
        <Autocomplete
            multiple
            loading={loading}
            style={{ width: '100%' }}
            id={`autoComplete-tags-${props.tagKey}`}
            options={options}
            disableClearable
            loadingText={ props.fieldConfig?.loadingText || "Търсене..."}
            noOptionsText={props.fieldConfig?.noOptionsText || "Няма данни"}
            value={tags}
            open={open}
            onClose={handleClose}
            onChange={(event, newValue) => {
                handleOnChange(newValue);
                setTags(newValue)
                setOptions([]);
                setSearchValue('');
            }}
            getOptionLabel={(option) => [option.label, option.idCode, option.address].filter(Boolean).join(", ")}
            renderTags={() => null}
            renderInput={(params) => (
                <Box>
                    <TextField
                        {...params}
                        className={ "textFieldCreatePanel" }
                        fullWidth
                        inputProps={{...params.inputProps, 'data-testid':`autocomplete-textInput` }}
                        InputLabelProps={{ className: "labelCreatePanel" }}
                        value={searchValue || ''}
                        onChange={(event) => setSearchValue(event.target.value)}
                        label={props.fieldConfig.label}
                    />
                    <CustomBox>
                        {tags.map((option, index) => {
                            if (option) {
                                return (
                                    <CustomChp
                                        key={`tag-${index + option.label}`}
                                        label={[option.label, option.idCode, option.address].filter(Boolean).join(", ")}
                                        onDelete={() => {
                                            const newTags = tags.filter((_, i) => i !== index);
                                            setTags(newTags);
                                            handleOnChange(newTags);
                                        }}
                                    />
                                );
                            }
                        })}
                    </CustomBox>
                </Box>
            )}
        />
    );
};

export default SearchTextWithTags;
