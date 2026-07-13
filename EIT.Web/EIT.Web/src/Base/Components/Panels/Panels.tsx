import * as React from 'react';
import { useState, useEffect } from 'react';
import { IAppConfig, IPanelTable, IPanelItem, IConfigMapGroups, IPanelTableDefaults } from '../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/Base/interfaces/reducers/IAppConfig';
import MapContainer from '../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/Base/components/MapContainer';
import LayerListView from '../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/Base/components/Esri/Widgets/LayerListView';
import DetailsPanel from '../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/Base/components/DetailsPanel/DetailsPanel';
import ActionsController from '../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/ActionsController/ActionsController';
import CreatePanel from '../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/Base/components/Popups/CreatePanel';
import LegendView from '../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/Base/components/Esri/Widgets/LegendView';
import EditPanel from '../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/Base/components/Popups/EditPanel';
import Print from '../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/Base/components/Esri/Widgets/Print';
import { Grid } from '@mui/material';
import PanelRowSplitter from '../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/Base/components/PanelRowSplitter';
import PanelColumnSplitter from '../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/Base/components/PanelColumnSplitter';
import TabComponent from './TabComponent';
import ArrowDropDownIcon from '@mui/icons-material/ArrowDropDown';
import ArrowDropUpIcon from '@mui/icons-material/ArrowDropUp';
import ArrowLeftIcon from '@mui/icons-material/ArrowLeft';
import ArrowRightIcon from '@mui/icons-material/ArrowRight';
import ItemWrapper from '../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/Base/components/ItemWrapper';
import TabButtons from '../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/Base/components/TabButtons';
import { ContentPanel } from '../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/Base/components/ContentPanel';
import DefaultValues from '../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/Base/DefaultValues';
import DocumentsPanel from '../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/Base/components/Popups/DocumentsPanel';
import TableContainer from '../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/Base/components/AttributeTable/TableContainer';
import ButtonsPanelContainer from '../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/Base/components/ButtonsPanelContainer';
import PayloadTableContainer from '../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/Base/components/AttributeTable/PayloadTableContainer';
import { ServicesPanel } from '../Service/ServicePanel';
import CreateOrganization from './OrganizationEditor/CreateOrganization';
import CreateDynamicPanel from '../CreatePanels/CreateDynamicPanel';
import EditActPanel from '../EditPanels/EditActPanel';
import BroadbandPanel from '../Broadband/BroadbandPanel';
import ImportPanel from '../GISModule/ImportPanel';
import SearchInfrastructurePanel from '../SearchInfrastructure/SearchInfrastructurePanel';
import ExportPanel from '../Broadband/ExportPanel';
import EditProfileESMRegApplicationPanel from '../ProfileItems/EditProfileESMRegApplicationPanel';
import EditProfileAnnouncementPanel from '../ProfileItems/EditProfileAnnouncementPanel';
import EditProfileActivityPanel from '../ProfileItems/EditProfileActivityPanel';
import EditProfileFeedbackPanel from '../ProfileItems/EditProfileFeedbackPanel';
import ImportBroadbandPanel from '../Broadband/ImportBroadbandPanel';
import EditInfrastructurePanel from '../SearchInfrastructure/EditInfrastructurePanel';
import EditProfileRepresentativePanel from '../ProfileItems/EditProfileRepresentativePanel';
import CreateRemovalInvitationPanel from '../CreatePanels/CreateRemovalInvitationPanel';
import { ContentInfoPanel } from '../ContentInfo/ContentInfoPanel';
import ExportInfrastructurePanel from '../GISModule/ExportInfrastructurePanel';
import HyperlinksPreview from './HyperlinksPreview';
import CreateProject from '../CreatePanels/CreateProject';
import CreateActPanel from '../CreatePanels/CreateActPanel';
import PreviewProject from '../Broadband/PreviewProject';
import RelatedElementsESMPanel from '../SearchInfrastructure/RelatedElementsESMPanel';
import CreateFeedbackPanel from '../CreatePanels/CreateFeedbackPanel';
import CreateNewsPanel from '../News/CreateNewsPanel';
import EditNewsStatusPanel from '../News/EditNewsStatusPanel';
import SubscriptionPanel from '../Subscription/SubscriptionPanel';
import OpenDataPanel from '../OpenData/OpenDataPanel';
import InspirePanel from '../OpenData/InspirePanel';
import OpenDataSearchPanel from '../OpenData/OpenDataSearchPanel';
import EditNewsPanel from '../News/EditNewsPanel';
import EditCommnetRemovalPanel from '../EditPanels/EditCommnetRemovalPanel';
import EditProject from '../EditPanels/EditProject';
import EditProjectStage from '../EditPanels/EditProjectStage';
import { PreviewServicePanel } from '../Service/PreviewServicePanel';

const DIRECTIONLEFT = 'left';
const DIRECTIONMIDDLE = 'middle';
const PANELSHOW = 'panel show';
const PANELHIDE = 'panel hide';
const DIRECTIONRIGHT = 'right';

export const Panel = (props: {
    panelItem: IPanelItem;
    index: string;
    configMapGroups: IConfigMapGroups;
    appConfig: IAppConfig;
    groupIndex?: string;
    isMap: (panelItem: IPanelItem) => boolean;
    togglePanel: (e: React.MouseEvent<HTMLButtonElement, MouseEvent>, index: string, groupIndex?: string) => void;
    parentHeight: number;
}) => {
    // useEffect(() => {
    //     console.log(props.appConfig.views.panels['createOrganizationTab']);
    // }, [props.appConfig.views.panels['createOrganizationTab']])
    return (
        <>
            {props.panelItem.type === 'map' ? (
                <MapContainer className={'main-pro'} />
            ) : props.panelItem.type === 'layers' ? (
                <LayerListView mapView={ActionsController.getMapView()} />
            ) : props.panelItem.type === 'popup' ? (
                <DetailsPanel detailInfo={props.appConfig.views.panels.detailsPanel} />
            ) : props.panelItem.type === 'create' ? (
                <CreatePanel
                    buttons={props.appConfig.views.panels.createPanel.buttons}
                    groups={props.appConfig.views.panels.createPanel.groups}
                    messages={props.appConfig.views.panels.createPanel.messages}
                />
            ) : props.panelItem.type as string === 'services' ? (
                <ServicesPanel
                    serviceConfig={(props.appConfig.views.panels as any)['servicesTab'] as any} />
            ) : props.panelItem.type === 'organizationEditor' ? (
                <CreateOrganization organizationConfig={(props.appConfig.views.panels as any)["createOrganizationTab"]} />
            ) : props.panelItem.type as any === 'createAnnouncement' ? (
                <CreateDynamicPanel config={(props.appConfig.views.panels as any)["createAnnouncementPanel"] as any} panelKey={props.panelItem.type} />
            ) : props.panelItem.type as any === 'createActivity' ? (
                <CreateDynamicPanel config={(props.appConfig.views.panels as any)["createActivityPanel"]} panelKey={props.panelItem.type} />
            ) : props.panelItem.type as any === 'createAct' ? (
                <CreateActPanel config={(props.appConfig.views.panels as any)["createActPanel"]} panelKey={props.panelItem.type} />
            ) : props.panelItem.type as any === 'editAct' ? (
                <EditActPanel config={(props.appConfig.views.panels as any)["editActPanel"]} panelKey={props.panelItem.type} />
            ) : props.panelItem.type as any === 'editCommnetRemovalTab' ? (
                <EditCommnetRemovalPanel config={(props.appConfig.views.panels as any)["editCommnetRemovalPanel"]} panelKey={props.panelItem.type} />
            ) : props.panelItem.type as any === 'createRemovalInvitation' ? (
                <CreateRemovalInvitationPanel config={(props.appConfig.views.panels as any)["createRemovalInvitationPanel"]} panelKey={props.panelItem.type} />
            ) : props.panelItem.type as any === 'editProfileESMRegApplication' ? (
                <EditProfileESMRegApplicationPanel config={(props.appConfig.views.panels as any)["editProfileESMRegApplicationPanel"]} panelKey={props.panelItem.type} />
            ) : props.panelItem.type as any === 'editProfileAnnouncement' ? (
                <EditProfileAnnouncementPanel config={(props.appConfig.views.panels as any)["editProfileAnnouncementPanel"]} panelKey={props.panelItem.type} />
            ) : props.panelItem.type as any === 'editProfileActivity' ? (
                <EditProfileActivityPanel config={(props.appConfig.views.panels as any)["editProfileActivityPanel"]} panelKey={props.panelItem.type} />
            ) : props.panelItem.type as any === 'editProfileFeedback' ? (
                <EditProfileFeedbackPanel config={(props.appConfig.views.panels as any)["editProfileFeedbackPanel"]} panelKey={props.panelItem.type} />
            ) : props.panelItem.type as any === 'editProfileRepresentative' ? (
                <EditProfileRepresentativePanel config={(props.appConfig.views.panels as any)["editProfileRepresentativePanel"]} panelKey={props.panelItem.type} />
            ) : props.panelItem.type as any === 'broadbandTab' ? (
                <BroadbandPanel config={(props.appConfig.views.panels as any)["broadbandPanel"]} panelKey={props.panelItem.type} />
            ) : props.panelItem.type as any === 'broadbandExportTab' ? (
                <ExportPanel config={(props.appConfig.views.panels as any)["broadbandExportPanel"]} panelKey={props.panelItem.type} />
            ) : props.panelItem.type as any === 'broadbandImportTab' ? (
                <ImportBroadbandPanel config={(props.appConfig.views.panels as any)["broadbandImportPanel"]} panelKey={props.panelItem.type} />
            ) : props.panelItem.type as any === 'importTab' ? (
                <ImportPanel config={(props.appConfig.views.panels as any)["importPanel"]} panelKey={props.panelItem.type} />
            ) : props.panelItem.type as any === 'searchInfrastructureTab' ? (
                <SearchInfrastructurePanel config={(props.appConfig.views.panels as any)["searchInfrastructurePanel"]} panelKey={props.panelItem.type} />
            ): props.panelItem.type as any === 'editInfrastructureTab' ? (
                <EditInfrastructurePanel config={(props.appConfig.views.panels as any)["editInfrastructurePanel"]} panelKey={props.panelItem.type} />
             ): props.panelItem.type as any === 'exportInfrastructureTab' ? (
                <ExportInfrastructurePanel config={(props.appConfig.views.panels as any)["exportInfrastructurePanel"]} panelKey={props.panelItem.type} />
            ) : props.panelItem.type as any === 'createProjectTab' ? (
                <CreateProject config={(props.appConfig.views.panels as any)["createProjectPanel"]} panelKey={props.panelItem.type} />
            ) : props.panelItem.type as any === 'editProjectTab' ? (
                <EditProject config={(props.appConfig.views.panels as any)["editProjectPanel"]} panelKey={props.panelItem.type} />
            ) : props.panelItem.type as any === 'editProjectStageTab' ? (
                <EditProjectStage config={(props.appConfig.views.panels as any)["editProjectStagePanel"]} panelKey={props.panelItem.type} />
            ) : props.panelItem.type as any === 'previewProjectTab' ? (
                <PreviewProject config={(props.appConfig.views.panels as any)["previewProjectPanel"]} panelKey={props.panelItem.type} />
            ) : props.panelItem.type as any === 'relatedElementsESM' ? (
                <RelatedElementsESMPanel config={(props.appConfig.views.panels as any)["relatedElementsESMPanel"]} panelKey={props.panelItem.type} />
            ) : props.panelItem.type as any === 'createFeedback' ? (
                <CreateFeedbackPanel config={(props.appConfig.views.panels as any)["createFeedbackPanel"]} panelKey={props.panelItem.type} />
            ) : props.panelItem.type as any === 'createNews' ? (
                <CreateNewsPanel config={(props.appConfig.views.panels as any)["createNewsPanel"]} panelKey={props.panelItem.type} />
            )  : props.panelItem.type as any === 'editNewsTab' ? (
                <EditNewsPanel config={(props.appConfig.views.panels as any)["editNewsPanel"]} panelKey={props.panelItem.type} />
            ) : props.panelItem.type as any === 'editNewsStatus' ? (
                <EditNewsStatusPanel config={(props.appConfig.views.panels as any)["editNewsStatusPanel"]} panelKey={props.panelItem.type} />
            ) : props.panelItem.type as any === 'subscriptionTab' ? (
                <SubscriptionPanel config={(props.appConfig.views.panels as any)["subscriptionPanel"]} panelKey={props.panelItem.type} />
            ) : props.panelItem.type as any === 'openDataTab' ? (
                <OpenDataPanel config={(props.appConfig.views.panels as any)["openDataPanel"]} panelKey={props.panelItem.type} />
            ) : props.panelItem.type as any === 'openDataInspireTab' ? (
                <InspirePanel config={(props.appConfig.views.panels as any)["openDataInspirePanel"]} panelKey={props.panelItem.type} />
            ) : props.panelItem.type as any === 'openDataSearchTab' ? (
                <OpenDataSearchPanel config={(props.appConfig.views.panels as any)["openDataSearchPanel"]} panelKey={props.panelItem.type} />
            ) :props.panelItem.type as any === 'previewServiceTab' ? (
                <PreviewServicePanel config={(props.appConfig.views.panels as any)["previewServicesTab"]} panelKey={props.panelItem.type} />
            ) : props.panelItem.type === 'legend' ? (
                <LegendView mapView={ActionsController.getMapView()} />
            ) : props.panelItem.type === 'documents' ? (
                <DocumentsPanel
                    groups={props.appConfig.views.panels.documentsPanel.groups}
                    default={props.appConfig.views.panels.documentsPanel.default}
                    defaultValues={DefaultValues.config.views.panels.documentsPanel}
                />
            ) : props.panelItem.type === 'edit' ? (
                <EditPanel
                    buttons={props.appConfig.views.panels.editPanel.buttons}
                    groups={props.appConfig.views.panels.editPanel.groups}
                    messages={props.appConfig.views.panels.editPanel.messages}
                />
            ) : props.panelItem.type === 'table' ? (
                <TableContainer
                    tableInfo={props.appConfig.views.panels.attributeTablePanel.tables[props.index] as IPanelTable}
                    // payloadTableInfo={props.appConfig.views.panels.payloadTablePanel.tables[props.index]}
                    tableId={props.index}
                    tableSettings={props.appConfig.views.panels.attributeTablePanel.tableSettings}
                    defaultValues={DefaultValues.config.views.panels.attributeTablePanel as IPanelTableDefaults}
                />
            ) : props.panelItem.type === 'payloadTable' ? (
                <PayloadTableContainer
                    // tableInfo={(props.appConfig.views.panels as any).payloadTablePanel.tables[props.index]} // IPanelTable
                    tableInfo={(props.appConfig.views.panels as any).payloadTablePanel.tables[props.index] || (props.panelItem as any).payloadTableInfo}
                    tableId={props.index}
                    tableSettings={props.appConfig.views.panels.payloadTablePanel.tableSettings}
                    defaultValues={DefaultValues.config.views.panels.attributeTablePanel as IPanelTableDefaults}
                />
            ) : props.panelItem.type === 'print' ? (
                <Print
                    loadingLabel={props.appConfig.views.panels.printPanel.loadingLabel}
                    serviceUrl={props.appConfig.views.panels.printPanel.printServiceUrl.url}
                    printSettings={props.appConfig.views.panels.printPanel.printSettings}
                />
            ) : props.panelItem.type === 'group' ? (
                <Grid container alignItems={'stretch'} style={{ height: '100%', width: '100%', position: 'relative'}}>
                    {props.panelItem.children
                        ? Object.keys(props.panelItem.children).map((key: string, index: number, arr) => {
                              //(panelItem: IPanelItem, index: number, arr) => (
                              const panelItem = (props.panelItem.children as { [key: string]: IPanelItem })[key];
                              return (
                                  <React.Fragment key={`panelItem-${key}-${index}`}>
                                      <PanelItem
                                          key={`panelNestedItemGroup_${panelItem.type}`}
                                          panelItem={panelItem}
                                          index={key}
                                          marginLeft={panelItem.columnSplitter ? '-4px' : undefined}
                                          configMapGroups={props.configMapGroups}
                                          groupIndex={props.index}
                                          // setSelectedTab={props.setSelectedTab}
                                          // selectedTab={props.selectedTab}
                                          isMap={props.isMap}
                                          togglePanel={props.togglePanel}
                                          appConfig={props.appConfig}
                                      />
                                      {panelItem.rowSplitter &&
                                      !panelItem.hidden &&
                                      props.panelItem.children &&
                                      props.panelItem.children[arr[index + 1]] &&
                                      !props.panelItem.children[arr[index + 1]].hidden ? (
                                          <PanelRowSplitter
                                              key={`horizontal-splitter-${index}`}
                                              upperPanelItemId={key}
                                              lowerPanelItemId={arr[index + 1]}
                                              index={key}
                                              parentHeight={props.parentHeight}
                                              parentPanleId={props.index}
                                          />
                                      ) : null}
                                      {panelItem.columnSplitter &&
                                      !panelItem.hidden &&
                                      props.panelItem.children &&
                                      props.panelItem.children[arr[index + 1]] &&
                                      !props.panelItem.children[arr[index + 1]].hidden ? (
                                          <PanelColumnSplitter
                                              key={`vertical-divider-${index}`}
                                              leftPanelItemId={key}
                                              rightPanelItemId={arr[index + 1]}
                                              index={index}
                                          />
                                      ) : null}
                                  </React.Fragment>
                              );
                          })
                        : ''}
                </Grid>
            ) : props.panelItem.type === 'tabs' ? (
                props.panelItem.items && Object.keys(props.panelItem.items).length > 0 ? (
                    <TabComponent
                        panelItem={{ ...props.panelItem }}
                        //items={...props.panelItem.items}
                        index={props.index}
                        groupIndex={props.groupIndex}
                        togglePanel={props.togglePanel}
                        isMap={props.isMap}
                        appConfig={props.appConfig}
                        configMapGroups={props.configMapGroups}
                        // selectedTab={props.selectedTab}
                        parentHeight={props.parentHeight}
                        // setSelectedTab={props.setSelectedTab ? props.setSelectedTab : props.setSelectedTab}
                    />
                ) : (
                    <div>TODO</div>
                )
            ) : props.panelItem.type === 'content' ? (
                <ContentPanel resourceUrl={props.appConfig.views.panels.contentPanel[props.index].resourceUrl} />
            ) :  props.panelItem.type === 'contentInfo' as any ? (
                <ContentInfoPanel panelKey={props.panelItem.type} />
            ) :  props.panelItem.type === 'hyperlinkPreview' as any ? (
                <HyperlinksPreview hyperlinkPreviewConfig={props.appConfig.views.panels.hyperlinkPreview}/>
            ) : props.panelItem.type === 'buttonsPanel' ? (
                <ButtonsPanelContainer items={props.appConfig.views.panels.buttonsPanel.items} settings={{}} />
            )  : (
                <div></div>
            )}
        </>
    );
};

export const PanelItem = (props: {
    panelItem: IPanelItem;
    index: string;
    configMapGroups: IConfigMapGroups;
    groupIndex?: string;
    marginLeft?: string;
    marginRight?: string;
    // setSelectedTab: (id: string) => void,
    // selectedTab: string,
    isMap: (panelItem: IPanelItem) => boolean;
    togglePanel: (e: React.MouseEvent<HTMLButtonElement, MouseEvent>, index: string, groupIndex?: string) => void;
    appConfig: any;
}) => {
    const [icon, setIcon] = useState<JSX.Element | null>(null);
    const [itemHeight, setItemHeight] = useState(0);
    const itemRef = React.useRef<HTMLDivElement | null>(null);

    useEffect(() => {
        if (!itemRef.current) return;
        const observer = new ResizeObserver(([entry]) => {
        setItemHeight(entry.contentRect.height);
        });
        observer.observe(itemRef.current);
        return () => observer.disconnect();
    }, []);

    // useEffect(() => {
    //     if (itemRef && itemRef.current) {
    //         const height = itemRef.current.clientHeight;
    //         setItemHeight(height);
    //     }
    // }, []);
  
    useEffect(() => {
        let _icon = null;
        switch (props.panelItem.hideDirection) {
            case DIRECTIONRIGHT:
                _icon = props.panelItem.hidden ? (
                    <ArrowLeftIcon fontSize={'small'} style={{ height: '16px', width: '16px' }} />
                ) : (
                    <ArrowRightIcon fontSize={'small'} style={{ height: '16px', width: '16px' }} />
                );
                break;
            case DIRECTIONLEFT:
                _icon = props.panelItem.hidden ? (
                    <ArrowRightIcon fontSize={'small'} style={{ height: '16px', width: '16px' }} />
                ) : (
                    <ArrowLeftIcon fontSize={'small'} style={{ height: '16px', width: '16px' }} />
                );
                break;
            case DIRECTIONMIDDLE:
                _icon = props.panelItem.hidden ? (
                    <ArrowDropUpIcon
                        fontSize={'small'}
                        style={{ height: '16px', width: '16px', marginBottom: '7px' }}
                    />
                ) : (
                    <ArrowDropDownIcon
                        fontSize={'small'}
                        style={{ height: '16px', width: '16px', marginBottom: '7px' }}
                    />
                );
                break;
        }
        setIcon(_icon);
    }, [props.panelItem.hidden]);

    return (
        <Grid
            ref={props.panelItem.type === 'group' ? itemRef : null}
            className={props.panelItem.hidden ? PANELHIDE : PANELSHOW}
            style={
                props.isMap(props.panelItem)
                    ? props.panelItem.hidden
                        ? {
                              minHeight: props.panelItem.height,
                              flexGrow: 1,
                              paddingRight: '0px',
                              marginLeft: props.marginLeft ? props.marginLeft : '0',
                              marginRight: props.marginRight ? props.marginRight : '0',
                          }
                        : {
                              minHeight: props.panelItem.height,
                              flexGrow: 1,
                              paddingRight: '0px',
                              position: 'relative',
                              marginLeft: props.marginLeft ? props.marginLeft : '0',
                              marginRight: props.marginRight ? props.marginRight : '0',
                          }
                    : props.panelItem.hidden
                    ? {
                          minHeight: props.panelItem.height,
                          paddingRight: '0px',
                          marginLeft: props.marginLeft ? props.marginLeft : '0',
                          marginRight: props.marginRight ? props.marginRight : '0',
                      }
                    : (props.panelItem as any)['grow']
                    ? {
                          flexGrow: 1,
                          minHeight: props.panelItem.height,
                          paddingRight: '0px',
                          position: 'relative',
                          marginLeft: props.marginLeft ? props.marginLeft : '0',
                          marginRight: props.marginRight ? props.marginRight : '0',
                      }
                    : {
                          minHeight: props.panelItem.height,
                          paddingRight: '0px',
                          position: 'relative',
                          marginLeft: props.marginLeft ? props.marginLeft : '0',
                          marginRight: props.marginRight ? props.marginRight : '0',
                      }
            }
            key={props.panelItem.type}
            item
            container
            xs={props.panelItem.grid.xs}
            sm={props.panelItem.grid.sm}
            md={props.panelItem.grid.md}
            lg={props.panelItem.grid.lg}
            xl={props.panelItem.grid.xl}
        >
            <ItemWrapper
                index={props.index}
                groupIndex={props.groupIndex}
                panelItem={props.panelItem}
                togglePanel={
                    !props.isMap(props.panelItem) && props.panelItem.hideDirection ? props.togglePanel : undefined
                }
                title={props.panelItem.title}
                component={
                    <Panel
                        panelItem={props.panelItem}
                        index={props.index}
                        configMapGroups={props.configMapGroups}
                        appConfig={props.appConfig}
                        groupIndex={props.groupIndex}
                        // setSelectedTab={props.setSelectedTab}
                        // selectedTab={props.selectedTab}
                        isMap={props.isMap}
                        togglePanel={props.togglePanel}
                        parentHeight={itemHeight}
                    />
                }
            />
            {icon ? (
                <TabButtons
                    click={props.togglePanel}
                    icon={icon}
                    index={props.index}
                    item={props.panelItem}
                    groupIndex={props.groupIndex}
                />
            ) : null}
        </Grid>
    );
};
