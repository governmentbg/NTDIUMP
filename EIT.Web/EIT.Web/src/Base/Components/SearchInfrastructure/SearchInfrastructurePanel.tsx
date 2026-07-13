import React, { useState } from 'react';
import {
  TextField,
  MenuItem,
  Select,
  InputLabel,
  FormControl,
  OutlinedInput,
  Box,
  Typography,
  Grid,
  IconButton
} from '@mui/material';
import ActionsController from '../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/ActionsController/ActionsController';
import { appConfig } from '../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/Base/configs/appConfig';

import { IAutocompleteFilterGroup, IButtonInfo, IUrlInfo } from '../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/Base/interfaces/reducers/IAppConfig';
import Geometry from '@arcgis/core/geometry/Geometry';
import UrlHelper from '../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/Base/helpers/UrlHelper';
import SearchField from './SearchField';
import { hideTab, filterData, openPanel } from '../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/ActionsController/Actions';
import Loader from '../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/Base/components/Loading/Loader';
import { CustomTooltip } from '../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/Base/components/Widgets/CustomMaterialTooltip';
interface IInfrastructureSelectObject {
    label: string;
    tableNamePrefix: string;
    mapGroupId: string;
    operationalLayerId: string;
    payloadTable: string;
    layerIds: {[key:string]: string};
    infrastructureType: string;
}

interface Config {
    title: string;
    infrastructureSelect: {
        label: string;
        options: Array<IInfrastructureSelectObject>;
    }
    operatorAutocomplete: {
        label: string;
        fieldName: string;
        autocompleteGroups: Array<IAutocompleteFilterGroup>;
    },
    placesAutocomplete: {
        label: string;
        fieldName: string;
        autocompleteGroups: Array<IAutocompleteFilterGroup>;
    },
    keywordsField: {
        label: string;
        fieldName: string;
        fieldNames: Array<string>;
    },
    searchButton: IButtonInfo
    searchMapButton: IButtonInfo;
    closeButton: IButtonInfo
                    
}

interface Props {
    config: Config;
    panelKey: string;
}

interface IFiltersValues {
    [key: string]: string | number | null | undefined;
}

const SearchInfrastructurePanel: React.FC<Props> = ({ config, panelKey }) => {
    const [loading, setLoading] = useState<boolean>(false);
    const [error, setError] = useState<string>('');
    const [filterValues, setFilterValues] = useState<IFiltersValues>({});
    const [geometry, setGeometry] = useState(undefined as undefined | Geometry);
    const [selectedInfrastructure, setSelectedInfrastructure] = useState<string>("0");

    const handleCloseButton = () => {
        hideAllTabs();
        ActionsController.trigger({
        activity: 'buttonClicked',
        buttonPath: `panels/${panelKey}/closeButton`,
        });
    };

    const onFilterChangedAutocomplete = (value: any, filterKey: string, currentConf: any) => {
        if(filterKey == 'geometry') {
            setGeometry(value)
        } else {
            const filtersChange = { ...filterValues };
            if(value) {
                filtersChange[filterKey] = value
            } else {
                delete filtersChange[filterKey];
            }
            setFilterValues(filtersChange);
        }   
    };

    const onFilterChangedMultiple = ( fieldNames: Array<string>, value: string) => {
        const filtersChange = { ...filterValues };
        fieldNames.forEach((filterKey) => {
            if(!value){
                delete filtersChange[filterKey];
            } else {
                filtersChange[filterKey] = value;
            }
        });
        setFilterValues(filtersChange);
    };

    const handleChangeSelect = ( value: any) => {
        setSelectedInfrastructure(value);
    };

    const handleSubmit = () => {
        hideAllTabs();
        openPanel("mapPanel", "tables");
        var infrastructureObject = config.infrastructureSelect.options[selectedInfrastructure as any] as IInfrastructureSelectObject;
        Object.keys(infrastructureObject.layerIds).reverse().map(layerId=>{
            const linkId = infrastructureObject.payloadTable;
            const activityId = infrastructureObject.payloadTable + layerId;
            const pageUrl = (appConfig as any).data.apiTableLinks[linkId].pageUrl;
            const countUrl = (appConfig as any).data.apiTableLinks[linkId].countUrl;
            const exportExcelUrl = (appConfig as any).data.apiTableLinks[linkId].exportExcelUrl;
            const exportCSVUrl = (appConfig as any).data.apiTableLinks[linkId].exportCSVUrl;
            var query = {
                outGeometryType: infrastructureObject.layerIds[layerId],
            }
            if(infrastructureObject.infrastructureType){
                query['infrastructureType'] = infrastructureObject.infrastructureType
            }
            if(geometry){
                query['geometry'] = geometry;
            }
            Object.keys(filterValues).map(x=>{
                if(filterValues[x])
                    query[x] = filterValues[x];
            })
            if (pageUrl && countUrl) {
                ActionsController.trigger({
                    activity: "buttonClicked",
                    buttonPath: `panels/payloadTablePanel/${activityId}`
                }, [{
                    pageUrl: pageUrl,
                    countUrl: countUrl,
                    query: { query: query, paging: {} },
                    activityId: activityId,
                    exportExcelUrl: exportExcelUrl,
                    exportCSVUrl: exportCSVUrl
                }]);
            }
        }) 
    };
    
    const handleSearchMap = () => {
        hideAllTabs();
        openPanel("mapPanel", "tables");
        var infrastructureObject = config.infrastructureSelect.options[selectedInfrastructure as any] as IInfrastructureSelectObject;
         Object.keys(infrastructureObject.layerIds).map(layerId=>{
            const linkId = infrastructureObject.payloadTable;
            const activityId = infrastructureObject.payloadTable + layerId;
            const pageUrl = (appConfig as any).data.apiTableLinks[linkId].pageUrl;
            const countUrl = (appConfig as any).data.apiTableLinks[linkId].countUrl;
            const exportExcelUrl = (appConfig as any).data.apiTableLinks[linkId].exportExcelUrl;
            const exportCSVUrl = (appConfig as any).data.apiTableLinks[linkId].exportCSVUrl;
            var query = {
                outGeometryType: infrastructureObject.layerIds[layerId],
            }
            if(infrastructureObject.infrastructureType){
                query['infrastructureType'] = infrastructureObject.infrastructureType
            }
            query['geometry'] = ActionsController.getMapView().getExtent();
            if (pageUrl && countUrl) {
                ActionsController.trigger({
                    activity: "buttonClicked",
                    buttonPath: `panels/payloadTablePanel/${activityId}`
                }, [{
                    pageUrl: pageUrl,
                    countUrl: countUrl,
                    query: { query: query, paging: {} },
                    activityId: activityId,
                    exportExcelUrl: exportExcelUrl,
                    exportCSVUrl: exportCSVUrl
                }]);
            }
        }) 
    };

    const hideAllTabs = () => {
        config.infrastructureSelect.options.forEach((option) => {
            Object.keys(option.layerIds).forEach((layerId) => {
                hideTab(`${option.tableNamePrefix}${layerId}`);
            });
        });
    }

    return (
        <Box className={'content-panel'}>
            {loading ? (
                <Loader size="60px" />
            ) : null}
            <Grid container spacing={2}>
                <Grid item xs={12} style={{ textAlign: 'center', position: 'relative', paddingBottom: '15px' }}>
                    <Typography
                        className={'panel-title'}
                    >
                        {config.title}
                    </Typography>
                    <IconButton style={{ position: 'absolute', top: '0px', right: '0px', marginTop: '8px' }} onClick={handleCloseButton}>
                        <img
                            style={{ height: '25px' }}
                            src={UrlHelper.getUrlPath(config.closeButton.iconUrl as IUrlInfo, window.configUrl)}
                        />
                    </IconButton>
                </Grid>
                <Grid item xs={12}>
                <FormControl fullWidth>
                    <InputLabel className={"labelCreatePanel"}>{config.infrastructureSelect.label}</InputLabel>
                    <Select
                        value={selectedInfrastructure}
                        style={{ height: '40px' }}
                        onChange={(e) => handleChangeSelect( e.target.value)}
                        input={<OutlinedInput data-testid={`selectInput-infrastructure`} label={config.infrastructureSelect.label} className={'textFieldCreatePanel'} />} >
                        {Object.entries(config.infrastructureSelect.options).map(([val, label]) => (
                        <MenuItem key={val} value={val}>
                            {label.label}
                        </MenuItem>
                        ))}
                    </Select>
                    </FormControl>
                </Grid>
                <Grid item xs={12}>
                    <SearchField 
                        autocompleteoptions={config.operatorAutocomplete.autocompleteGroups}
                        fieldName={config.operatorAutocomplete.fieldName}
                        onChangeValue= {onFilterChangedAutocomplete}
                        label={config.operatorAutocomplete.label}
                        value={filterValues[config.operatorAutocomplete.fieldName] as string} /> 
                </Grid>
                <Grid item xs={12}>
                    <SearchField 
                        autocompleteoptions={config.placesAutocomplete.autocompleteGroups}
                        fieldName={config.placesAutocomplete.fieldName}
                        onChangeValue= {onFilterChangedAutocomplete}
                        geometry={geometry}
                        label={config.placesAutocomplete.label}
                        value={filterValues[config.placesAutocomplete.fieldName] as string} /> 
                </Grid>
                <Grid item xs={12}>
                    <TextField
                        className={ "textFieldCreatePanel" }
                        label={config.keywordsField.label}
                        fullWidth
                        inputProps={{'data-testid':`textInput-keywords` }}
                        InputLabelProps={{ className: "labelCreatePanel" }}
                        value={filterValues[config.keywordsField.fieldName] as string}
                        onChange={(e) => onFilterChangedMultiple(config.keywordsField.fieldNames, e.target.value)}
                    />
                </Grid>
                <Grid item xs={12} alignItems={'center'} justifyContent={ "center" } style={{ display: 'flex', gap: '16px' }}>
                    <CustomTooltip title={config.searchButton.label}>
                        <IconButton className={'medium-button primary'} data-testid={`iconButton-searchButton`} onClick={handleSubmit}>
                            <img  src={UrlHelper.getUrlPath(config.searchButton.iconUrl as IUrlInfo, window.configUrl)} />
                        </IconButton>
                    </CustomTooltip>
                     <CustomTooltip title={config.searchMapButton.label}>
                        <IconButton className={'medium-button primary'} data-testid={`iconButton-searchMapButton`} onClick={handleSearchMap}>
                            <img src={UrlHelper.getUrlPath(config.searchMapButton.iconUrl as IUrlInfo, window.configUrl)} />
                        </IconButton>
                    </CustomTooltip>
                </Grid>
            </Grid>
        </Box>
    );
};

export default SearchInfrastructurePanel;