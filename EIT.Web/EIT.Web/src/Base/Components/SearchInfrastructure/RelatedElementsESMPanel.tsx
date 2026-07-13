import React, { useEffect, useState } from 'react';
import { TextField, MenuItem, Select, InputLabel, FormControl, OutlinedInput, Button, Typography, Grid, IconButton, Box } from '@mui/material';
import ActionsController from '../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/ActionsController/ActionsController';
import { IButtonInfo, IUrlInfo } from '../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/Base/interfaces/reducers/IAppConfig';
import Geometry from '@arcgis/core/geometry/Geometry';
import UrlHelper from '../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/Base/helpers/UrlHelper';
import { hideTab, filterData, openPanel } from '../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/ActionsController/Actions';
import EventsManager from '../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/ActionsController/EventsManager';
import { IOperationalLayer } from '../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/Base/components/MapContainer';
import Sublayer from '@arcgis/core/layers/support/Sublayer';
import { appConfig } from '../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/Base/configs/appConfig';
import Loader from '../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/Base/components/Loading/Loader';

type FieldType = 'text' | 'multiselect' | 'dropdown' | 'date' | 'autocomplete' | 'yesNoCheckbox' | 'hyperlinkPreview';

interface FieldConfig {
    label: string;
    type: FieldType;
    multiline?: number;
    options?: Record<string, string>;
}

interface IInfrastructureSelectObject {
    label: string;
    mapGroupId: string;
    operationalLayerId: string;
    layerIds: {
        [key: string]: {
            geometryType: string;
            payloadTable: string;
            registrationStatuses: Array<number>;
        };
    }
}

interface Config {
    title: string;
    tableNamePrefix: string;
    whereClauses: {
        [key: string]: string
    };
    infrastructureSelect: {
        label: string;
        options: Array<IInfrastructureSelectObject>;
    };
    fields: Record<string, FieldConfig>;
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

const RelatedElementsESMPanel: React.FC<Props> = ({ config, panelKey }) => {
    const [formValues, setFormValues] = useState<Record<string, any>>({});
    const [loading, setLoading] = useState<boolean>(false);
    const [error, setError] = useState<string>('');
    const [filterValues, setFilterValues] = useState<IFiltersValues>({});
    const [geometry, setGeometry] = useState(undefined as undefined | Geometry);
    const [selectedInfrastructure, setSelectedInfrastructure] = useState<string>("0");

    useEffect(() => {
        EventsManager.on('setRelatedElementsESMEnd', (payload) => {
            if (payload && payload[0] && payload[0][0] && payload[0][0].features && payload[0][0].features[0]) {
                setFormValues(payload[0][0].features[0].attributes);
            }
        });
    }, []);

    const handleCloseButton = () => {
        hideAllTabs();
        handleLayers('1=1');
        ActionsController.trigger({
            activity: 'buttonClicked',
            buttonPath: `panels/${panelKey}/closeButton`,
        });
    };

    const findSelectedLayers = () => {
        const mapView = ActionsController.appMap.mapView;
        const targetOperationalLayerId = config.infrastructureSelect.options[Number(selectedInfrastructure)].operationalLayerId;
        const targetLayerIds = config.infrastructureSelect.options[Number(selectedInfrastructure)].layerIds;
        const mapLayer = mapView.map.layers.find((l: IOperationalLayer) => l.id === targetOperationalLayerId) as IOperationalLayer;
        return { targetOperationalLayerId, targetLayerIds, mapLayer };
    };

    const handleLayers = (where: string, openTable?: boolean) => {
        const { targetLayerIds, mapLayer } = findSelectedLayers();
        Object.keys(targetLayerIds).forEach((layerId: string) => {
            let composedWhere = `${where}`;
            if (openTable) {
                composedWhere = `${composedWhere} AND (${config.whereClauses[layerId]})`;
            };
            // const openTableId = `${config.tableNamePrefix}${layerId}`;
            // const attributeTable = appConfig.views.panels.attributeTablePanel.tables[openTableId];
            // const mapGroup = appConfig.data.mapGroups[attributeTable.mapGroupId];
            // const operationalLayer = mapGroup.operationalLayers && mapGroup.operationalLayers[attributeTable.operationalLayerId];
            // const layer = operationalLayer?.layers && operationalLayer.layers[attributeTable.layerId];
            // if (layer) {
            //     layer.whereClause = composedWhere;
            // };
            // if (attributeTable) {
            //     attributeTable.whereClause = composedWhere;
            // };
            mapLayer.allSublayers?.forEach((item: Sublayer) => {
                if (`${item.id}` === layerId) {
                    item.definitionExpression = composedWhere;
                    // if (openTable) {
                    //     openPanel("mapPanel", openTableId);
                    // }
                }
            });
        });
    };

    const handleSubmit = () => {
        // openPanel("mapPanel", "tables");
        handleOpenTables();
        const where = constructWhereClause();
        handleLayers(where, true);
    };
    const handleOpenTables = () => {
        hideAllTabs();
        var infrastructureObject = config.infrastructureSelect.options[selectedInfrastructure as any] as IInfrastructureSelectObject;
        Object.keys(infrastructureObject.layerIds).reverse().map(layerId=>{
            const selectedLayer = infrastructureObject.layerIds[layerId]
            const linkId = selectedLayer.payloadTable;
            const activityId = selectedLayer.payloadTable + layerId;
            const pageUrl = (appConfig as any).data.apiTableLinks[linkId].pageUrl;
            const countUrl = (appConfig as any).data.apiTableLinks[linkId].countUrl;
            const exportExcelUrl = (appConfig as any).data.apiTableLinks[linkId].exportExcelUrl;
            const exportCSVUrl = (appConfig as any).data.apiTableLinks[linkId].exportCSVUrl;
            var query = {
                outGeometryType: selectedLayer.geometryType,
                registrationStatuses: selectedLayer.registrationStatuses
            }
            if (formValues["id"]) {
               query['adminServiceId'] = formValues["id"];
            }
            // Object.keys(filterValues).map(x=>{
            //     if(filterValues[x])
            //         query[x] = filterValues[x];
            // })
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
    }
    const constructWhereClause = (): string => {
        const whereClauses: string[] = [];
        if (formValues["id"] !== undefined && formValues["id"] !== null && formValues["id"] !== '') {
            whereClauses.push(`adminservice_id='${formValues["id"]}'`)
        }
        const whereFilter = whereClauses.length > 0 ? `(${whereClauses[0]})` : '(1=1)';
        return whereFilter;
    };

    const hideAllTabs = () => {
        config.infrastructureSelect.options.forEach((option) => {
            Object.keys(option.layerIds).forEach((layerId) => {
                hideTab(`${config.tableNamePrefix}${layerId}`);
            });
        });
    };

    return (
        <Box className={'content-panel'}>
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
                <Grid item xs={12} style={{ padding: "10px" }}>
                    <FormControl fullWidth>
                        <InputLabel className={"labelCreatePanel"}>{config.infrastructureSelect.label}</InputLabel>
                        <Select
                            value={selectedInfrastructure}
                            disabled={true}
                            style={{ padding: '0px 5px' }}
                            onChange={() => { }}
                            input={<OutlinedInput data-testid={`selectInput-infrastructure`} label={config.infrastructureSelect.label} className={'textFieldCreatePanel'} />} >
                            {Object.entries(config.infrastructureSelect.options).map(([val, label]) => (
                                <MenuItem key={val} data-testid={`menuItem-${val}`} value={val}>
                                    {label.label}
                                </MenuItem>
                            ))}
                        </Select>
                    </FormControl>
                </Grid>
                {Object.entries(config.fields).map(([key, field]) => {
                    var formValuesKey = key
                    if(formValuesKey == "incomingnumber" && !formValues[key]){
                        formValuesKey = "incomingNumber"
                    }
                    return <Grid item xs={12} key={key} style={{ padding: "10px" }}>
                        {field.type === 'text' && (
                            <TextField
                                className={ field.multiline?"textFieldMultilineCreatePanel":"textFieldCreatePanel" }
                                label={field.label}
                                disabled
                                fullWidth
                                value={formValues[formValuesKey] || ""}
                                inputProps={{ 'data-testid': `textField-${key}`}}
                                InputLabelProps={{ className: "labelCreatePanel" }}
                                multiline={field.multiline ? true : false}
                                rows={field.multiline || 1}
                                onChange={() => { }}
                            />
                        )}
                    </Grid>
                })}
                <Grid item xs={12} alignItems={'center'} justifyContent={"center"} style={{ display: 'flex' }}>
                    <Button variant="contained" data-testid={'button-submit'} onClick={handleSubmit} style={{ minWidth: '150px' }}>
                        {config.searchButton.label}
                    </Button>
                    {/* <Button variant="contained" onClick={handleSearchMap} style={{ minWidth: '150px', marginLeft: '5px', flex: 1 }}>
                        {config.searchMapButton.label}
                    </Button> */}
                </Grid>
            </Grid>
        </Box>
    );
};

export default RelatedElementsESMPanel;