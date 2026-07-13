import { Autocomplete, TextField, CircularProgress, Box, Chip } from "@mui/material";
import { QueryManager } from "../../../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/Base/QueryManager"
import React, { useState, useMemo, useEffect } from "react";
import Query from "@arcgis/core/rest/support/Query.js";
import * as query from "@arcgis/core/rest/query.js";
import { appConfig } from '../../../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/Base/configs/appConfig';

interface SelfProps {
    field: IFieldProps;
    selectedTabs: Array<IGroupedOptions>;
    setSelectedTabs: Function;
}
interface IFieldProps {
    title: string;
    munUrl: string;
    munGroupTitle: string;
    regionUrl: string;
    regionGroupTitle: string;
    allRegionsTitle: string;
    allRegionsGroupTitle: string;
}
export interface IGroupedOptions {
    groupLabel: string;
    geometry: any;
    key: string,
    value: string,
    regionId?: string
}

type Props = SelfProps

const SearchField = (props: Props) => {
    const [value, setValue] = useState('')
    const [options, setOptions] = useState([] as Array<IGroupedOptions>);
    const [loading, setLoading] = useState(false);
    const [open, setOpen] = useState(false);
    const [selectedOption, setSelectedOption] = useState( null as IGroupedOptions | null)
    const [allOptions, setAllOptions] = useState( null as IGroupedOptions | null)
    const [selectedTabs, setSelectedTabs] = useState([] as Array<IGroupedOptions>)
    useEffect(()=>{
        Promise.all([getFeatures(props.field.regionUrl, "regionid", "name", "1=1", props.field.regionGroupTitle, true), getFeatures(props.field.munUrl, "munid", "name", "1=1", props.field.munGroupTitle, true, "regionid")]).then(result=>{
            var finalResult = new Array<IGroupedOptions>; 
            finalResult.push({groupLabel: props.field.allRegionsGroupTitle, geometry: null, key: "ALL", value: "Всички общини"})
            result.map(x=>{
                finalResult = [...finalResult, ...x]
            })
            setOptions(finalResult);
        })
    }, [])
    useEffect(()=>{
        setSelectedTabs(props.selectedTabs)
    }, [props.selectedTabs])
    // useEffect(()=>{
    //     if(!props.geometry) {
    //         setSelectedOption(null)
    //         setValue('')
    //     }
    // }, [props.geometry])
    
    // useEffect(()=>{
    //     if(!props.value) {
    //         setSelectedOption(null)
    //         setValue('')
    //     }
    // }, [props.value])
    
    // const getFeatures = (url: string, keyFieldName:string,  valueFieldName:string, inputValue:string, groupName:string, returnGeometry: boolean): Promise<Array<IGroupedOptions>> => {
    //     return new Promise((resolve, reject) => {
    //         if (url) {
    //             const queryParams = new Query({
    //                 where: `UPPER(${valueFieldName}) like '%${inputValue.toUpperCase()}%'`,
    //                 maxRecordCountFactor: 10,
    //                 outFields: [keyFieldName, valueFieldName],
    //                 returnGeometry: returnGeometry || false,
    //             });
                
    //             QueryManager.fetch(`${url}`, queryParams, query.executeQueryJSON) .then((response: any) => {
    //                 if (response) {
    //                     const features =  response.features || []
    //                     const optionsNew = features.map((feature:any)=>{ return { value: feature.attributes[valueFieldName] as string, key: feature.attributes[keyFieldName] as string, groupLabel: groupName, geometry: feature.geometry} as IGroupedOptions})
    //                     resolve(optionsNew);
    //                 } else {
    //                     reject('No data found');
    //                 }
    //             })
    //             .catch((error: any) => {
    //                 console.error('Error fetching features count:', error);
    //                 reject(error);
    //             });
    //         }
    //     });
    // };
    const getFeatures = (url: string, keyFieldName:string,  valueFieldName:string, whereClause:string, groupName:string, returnGeometry: boolean, regionIdField?: string): Promise<Array<IGroupedOptions>> => {
        return new Promise((resolve, reject) => {
            if (url) {
                const queryParams = new Query({
                    where: whereClause,
                    outFields: [keyFieldName, valueFieldName],
                    orderByFields: [`${valueFieldName} ASC`],
                    returnGeometry: returnGeometry || false,
                });
                if(regionIdField)
                    queryParams.outFields.push(regionIdField)
                QueryManager.fetch(`${url}`, queryParams, query.executeQueryJSON).then((response: any) => {
                    if (response) {
                        const features =  response.features || []
                        const optionsNew = features.map((feature:any)=>{ 
                            return { 
                                value: feature.attributes[valueFieldName] as string, 
                                key: feature.attributes[keyFieldName] as string,
                                regionId:  regionIdField?feature.attributes[regionIdField]: null,
                                groupLabel: groupName, 
                                geometry: feature.geometry } as IGroupedOptions})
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
        // setSelectedOption(selectedOption)
        // if(selectedOption) {
        //     props.onChangeValue((selectedOption as IGroupedOptions).geometry || (selectedOption as IGroupedOptions).key, props.fieldName)
        // } else {
        //     props.onChangeValue(null, props.fieldName)
        // }
        if(!selectedOption.regionId) {
            if(selectedOption.key == "ALL") {
                const tabsList = [...selectedTabs, ...options.filter(x=> x.regionId && selectedOption.key != " ALL")];
                const tabsListUnique = tabsList.filter((item, index) => tabsList.indexOf(item) === index);
                props.setSelectedTabs(tabsListUnique);
            } else {
                const tabsList = [...selectedTabs, ...options.filter(x=> x.regionId && x.regionId == selectedOption.key)];
                const tabsListUnique = tabsList.filter((item, index) => tabsList.indexOf(item) === index);
                props.setSelectedTabs(tabsListUnique);
            }
        } else {
            const tabsList = [...selectedTabs, selectedOption];
            const tabsListUnique = tabsList.filter((item, index) => tabsList.indexOf(item) === index);
            props.setSelectedTabs(tabsListUnique);
        }
    }

    const handleOpen = () => {
        setOpen(true);
    };

    const handleClose = () => {
        setOpen(false);
    };

    return (
        <Box>
            <Autocomplete
                loading={loading}
                options={options}
                // clearOnEscape
                // onClose={handleClose}
                groupBy={(option) => option.groupLabel}
                getOptionLabel={(option) => (option as IGroupedOptions)?.value as string || ''}
                // open={open}
                value={selectedOption}
                loadingText={(appConfig.data as any)["labelsData"]?.searchingLabel || ""}
                noOptionsText={(appConfig.data as any)["labelsData"]?.noDataLabel || ""}
                // onInputChange={(event, newValue)=>{
                //     setValue(newValue)
                // }}
                onChange={(event, selectedOption)=>{
                    onChangeSelected(selectedOption as IGroupedOptions)
                }}
                // onFocus={(event)=> {

                // }}
                // onBlur={()=> {
                //     if(selectedOption === null) {
                //         setOptions([])
                //     }
                // }}
                renderInput={(params) => (
                    <TextField
                        {...params}
                        className={ "textFieldCreatePanel" }
                        fullWidth
                        inputProps={{...params.inputProps, 'data-testid':`autocomplete-textInput` }}
                        InputLabelProps={{ className: "labelCreatePanel" }}
                        label={props.field.title }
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
            {selectedTabs && selectedTabs.length ?<Box style={{ paddingBottom: "16px" }}>
                {selectedTabs.map((x, index)=>{
                    return <Chip key={x.key} label={x.value} className={'chip'} onDelete={() => {
                        const newTags = selectedTabs.filter((val, i) => i !== index);
                        props.setSelectedTabs(newTags);
                    }}></Chip>
                })}
            </Box> : null }
        </Box>
    );
};

export default SearchField;
