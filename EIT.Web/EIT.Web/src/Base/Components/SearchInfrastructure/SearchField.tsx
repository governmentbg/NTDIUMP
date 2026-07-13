import { Autocomplete, TextField, CircularProgress } from "@mui/material";
import { appConfig } from "../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/Base/configs/appConfig";
import { QueryManager } from "../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/Base/QueryManager";
import React, { useState, useMemo, useEffect } from "react";
import debounce  from "lodash.debounce";
import { IOption } from "../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/Base/interfaces/reducers/IAppConfig";
import { IAutocompleteFilterGroup } from "../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/Base/interfaces/reducers/IAppConfig";
import Geometry from "@arcgis/core/geometry/Geometry";
import geometry from "@arcgis/core/geometry";
import Query from "@arcgis/core/rest/support/Query.js";
import * as query from "@arcgis/core/rest/query.js";
interface SelfProps {
    style?: React.CSSProperties;
    autocompleteoptions: Array<IAutocompleteFilterGroup>;
    fieldName: string;
    label?: string;
    onChangeValue: Function;
    geometry:Geometry | undefined;
    value: string | undefined;
    staticQueryParam?: string;
}

interface IGroupedOptions {
    groupLabel: string;
    geometry: any;
    key:string,
    value:string
}

type Props = SelfProps

const SearchField = (props: Props) => {
    const [value, setValue] = useState('')
    const [options, setOptions] = useState([] as Array<IGroupedOptions>);
    const [loading, setLoading] = useState(false);
    const [selectedOption, setSelectedOption] = useState( null as IGroupedOptions | null)
    const [open, setOpen] = useState(false);
    
    const handleOpen = () => {
        setOpen(true);
    };

    const handleClose = () => {
        setOpen(false);
    };
    const fetchSuggestions = useMemo(()=> 
        debounce(async (inputValue)=>{
            if(!inputValue ) return;
            if(inputValue.length < 3 ) return;
            setLoading(true)
            setOpen(true)
            try{
                Promise.all(props.autocompleteoptions.map((x:any)=>{ return getFeatures(x.mapGroupId, x.operationalLayerId, x.layerId, x.keyFieldName, x.valueFieldName, inputValue, x.groupName, x.returnGeometry)})).then(result=>{
                    var finalResult = new Array<IGroupedOptions>; 
                    result.map(x=>{
                        finalResult = [...finalResult, ...x]
                    })
                    setOptions(finalResult);
                })
                
            } catch (error) {
                console.error(error)
                setOptions([])
            } finally {
                setLoading(false)
            }
    }, 500),[]);

    useEffect(()=>{
        fetchSuggestions(value)
        return ()=> fetchSuggestions.cancel();
    }, [value, fetchSuggestions])

    useEffect(()=>{
        if(!props.geometry) {
            setSelectedOption(null)
            setValue('')
        }
    }, [props.geometry])
    
    useEffect(()=>{
        if(!props.value) {
            setSelectedOption(null)
            setValue('')
        }
    }, [props.value])
    
    const getFeatures = (mapGroupId: string, operationalLayerId: string, layerId: string, keyFieldName:string,  valueFieldName:string, inputValue:string, groupName:string, returnGeometry: boolean): Promise<Array<IGroupedOptions>> => {
        return new Promise((resolve, reject) => {
            const url = appConfig.data.mapGroups?.[mapGroupId].operationalLayers?.[operationalLayerId].layers?.[layerId].url
            if (url) {
                let whereClause = `UPPER(${valueFieldName}) like '%${inputValue.toUpperCase()}%'`;
                if(props.staticQueryParam){
                    whereClause = `${whereClause}${props.staticQueryParam}`
                }
                const queryParams = new Query({
                    where: whereClause,
                    maxRecordCountFactor: 10,
                    outFields: [keyFieldName, valueFieldName],
                    orderByFields: [`${valueFieldName} ASC`],
                    returnGeometry: returnGeometry || false,
                });
                QueryManager.fetch(`${url}`, queryParams, query.executeQueryJSON) .then((response: any) => {
                    if (response) {
                        const features =  response.features || []
                        const optionsNew = features.map((feature:any)=>{ return { value: feature.attributes[valueFieldName] as string, key: feature.attributes[keyFieldName] as string, groupLabel: groupName, geometry: feature.geometry} as IGroupedOptions})
                        resolve(optionsNew);
                    } else {
                        reject('No data found');
                    }
                })
                .catch((error: any) => {
                    console.error('Error fetching features count:', error);
                    reject(error);
                });
            }
        });
    };

    const onChangeSelected = (selectedOption: IGroupedOptions) =>{
        setSelectedOption(selectedOption)
        if(selectedOption) {
            props.onChangeValue((selectedOption as IGroupedOptions).geometry || (selectedOption as IGroupedOptions).key, props.fieldName)
        } else {
            props.onChangeValue(null, props.fieldName)
        }
    }

    return (
        <Autocomplete
            loading={loading}
            options={options}
            noOptionsText={(appConfig.data as any)["labelsData"]?.noDataLabel || ""}
            loadingText={(appConfig.data as any)["labelsData"]?.searchingLabel || ""}
            clearOnEscape
            value={selectedOption}
            open={open}
            onClose={handleClose}
            style={props.style}
            groupBy={(option) => option.groupLabel}
            title={props.label || ''}
            getOptionLabel={(option) => (option as IGroupedOptions)?.value as string || ''}
            onInputChange={(event, newValue, reason)=>{
                if (reason === "input") {
                    setValue(newValue)
                }
            }}
            onChange={(event, selectedOption)=>{
                onChangeSelected(selectedOption as IGroupedOptions)
            }}
            renderInput={(params) => (
                <TextField
                    {...params}
                    style={{width: '100%'}}
                    className={ "textFieldCreatePanel" }
                    fullWidth
                    InputLabelProps={{ className: "labelCreatePanel" }}
                    label={props.label || ''}
                    
                    inputProps={{...params.inputProps, 'data-testid':`autocomplete-textInput` }}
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
