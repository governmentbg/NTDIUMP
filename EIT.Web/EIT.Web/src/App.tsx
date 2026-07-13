import * as React from 'react';
import { createRef } from 'react';
import { connect } from 'react-redux';
import Map from '@arcgis/core/Map';
import {
    IMapDispatcher,
    IUrlParametersDispatcher,
} from '../../../../Lib/JavaScript/ReactLib/V0.8/src/Base/interfaces/dispatchers';
import {
    mapDispatcher,
    urlParametersDispatcher,
} from '../../../../Lib/JavaScript/ReactLib/V0.8/src/Base/actions/dispatchers';
import { OnClickAction } from '../../../../Lib/JavaScript/ReactLib/V0.8/src/Base/enums/MapEvents';
import { IUrlInfo, IAppConfig, IPanelItem, IConfigMapGroups, ITabsItem } from '../../../../Lib/JavaScript/ReactLib/V0.8/src/Base/interfaces/reducers/IAppConfig';
import { IAppStore } from '../../../../Lib/JavaScript/ReactLib/V0.8/src/Base/interfaces/reducers/IAppStore';
import ActionsController from '../../../../Lib/JavaScript/ReactLib/V0.8/src/ActionsController/ActionsController';
import PanelColumnSplitter from '../../../../Lib/JavaScript/ReactLib/V0.8/src/Base/components/PanelColumnSplitter';
import { PanelItem } from './Base/Components/Panels/Panels';
import IUrlParameters from '../../../../Lib/JavaScript/ReactLib/V0.8/src/Base/interfaces/reducers/IUrlParameters';
import { Grid, Card } from '@mui/material';
import HomePanel from './Base/Components/HomePanel/HomePanelBlue';
import { isMobile } from 'react-device-detect';
import { appConfig } from '../../../../Lib/JavaScript/ReactLib/V0.8/src/Base/configs/appConfig';
import BlueHeader from './Base/Components/Header/BlueHeader';
import BlueHeaderMobile from './Base/Components/Header/BlueHeaderMobile';
import { useAuth } from '../../../../Lib/JavaScript/ReactLib/V0.8/src/Context/AuthContext';
import SnackbarContainer from '../../../../Lib/JavaScript/ReactLib/V0.8/src/Base/components/Messages/SnackbarContainer';

interface DispatchProps
    extends IMapDispatcher,
        IUrlParametersDispatcher  {}
interface IPanelItems {
    [key: string]: IPanelItem;
}

interface ParentProps {
    uis?: Array<string>;
    appConfig: IAppConfig;
}

interface OwnProps {
    height: number;
    configObjectMapGroups: IConfigMapGroups;
    panelItems: IPanelItems;
    urlParameters: IUrlParameters;
}

type Props = ParentProps & DispatchProps & OwnProps;

interface State {
    credentialsRestoreAttempted: boolean;
    urlPrefix: string;
    containerRef: React.RefObject<HTMLDivElement>;
    panelItems: IPanelItems;
    panelClass: string;
    selectedTab: string;
    configObjectMapGroups: IConfigMapGroups | null;
    isLoading: boolean;
}

const PANELSHOW = 'panel show';
declare global {
    interface Window {
        setCookie: (name: string, value: string, days?: number) => void;
        getCookie: (name: string) => string;
        eraseCookie: (name: string, paths: Array<string>) => void;
    }
}
class App extends React.PureComponent<Props, State> {
    map: Map;

    constructor(props: Props) {
        super(props);
        this.props.setMapOnClick(OnClickAction.IdentifyToTables);
        this.state = {
            credentialsRestoreAttempted: false,
            urlPrefix: '',
            containerRef: createRef<HTMLDivElement>(),
            panelItems: isMobile? (appConfig.views as any)['panelLayoutMobile'] : appConfig.views.panelLayout,
            panelClass: PANELSHOW,
            selectedTab: '1',
            configObjectMapGroups: {} as IConfigMapGroups,
            isLoading: true
        };
    }

    async componentDidMount() {
        this.setState({ urlPrefix: this.getUrlPrefix() });
        this.props.addUrlParams(ActionsController.getAllUrlParameters());
        if (this.props.configObjectMapGroups) {
            this.setState({
                configObjectMapGroups: this.props.configObjectMapGroups,
                isLoading: false,
                panelItems: isMobile? (appConfig.views as any)['panelLayoutMobile'] : appConfig.views.panelLayout,
            });
        }
    }

    componentDidUpdate(prevProps: Readonly<Props>, prevState: Readonly<State>, snapshot?: any): void {
        if (this.props.configObjectMapGroups !== prevProps.configObjectMapGroups && this.props.configObjectMapGroups) {
            this.setState({
                configObjectMapGroups: this.props.configObjectMapGroups,
                isLoading: false
            });
        } 

        if (this.props.configObjectMapGroups !== prevProps.configObjectMapGroups && !this.props.configObjectMapGroups) {
            this.setState({
                configObjectMapGroups: null,
                isLoading: false
            })
        }
    }

    findPanel(panelIdToRemove: string): IPanelItem | undefined {
        const detailData = this.state.panelItems;
        const panelToRemoveKey = Object.keys(detailData).find((key) => {
            const item = detailData[key];
            let result = false;
            if (key == panelIdToRemove) {
                result = true;
            } else if (item.type === 'tabs') {
                const resKey = Object.keys(item.items).find((itemKey) => item.items[itemKey].title === panelIdToRemove);
                if (resKey) result = true;
            }
            return result;
        });
        let panelToRemove = undefined;
        if (panelToRemoveKey) panelToRemove = detailData[panelToRemoveKey];
        return panelToRemove;
    }

    getUrlPrefix(): string {
        let result = '';
        if (this.state.urlPrefix) {
            result = this.state.urlPrefix;
        } else {
            if (this.isValidUrl(window.configUrl)) {
                const configPrefix = window.configUrl.substring(0, window.configUrl.lastIndexOf('/'));
                if (configPrefix) {
                    result = configPrefix;
                }
            } else {
                result =
                    location.protocol +
                    '//' +
                    location.host +
                    location.pathname +
                    window.configUrl.substring(0, window.configUrl.lastIndexOf('/'));
            }
        }
        return result;
    }

    isValidUrl(input: string) {
        try {
            new URL(input);
            return true;
        } catch (_) {
            return false;
        }
    }

    getUrlPath(urlInfo: IUrlInfo): string {
        let result = '';
        switch (urlInfo.urlType) {
            case 'absolute':
                result = urlInfo.url;
                break;
            case 'configRelative':
                result = this.getUrlPrefix() + '/' + urlInfo.url;
                break;
            case 'siteRelative':
                result = location.protocol + '//' + location.host + location.pathname + urlInfo.url;
                break;
            default: {
                if (this.isValidUrl(urlInfo.url)) {
                    result = urlInfo.url;
                } else {
                    result = this.state.urlPrefix + '/' + urlInfo.url;
                }
            }
        }
        return result;
    }
    getMap = () => {
        return ActionsController.getMapView();
    };

    togglePanel = (e: React.MouseEvent<HTMLButtonElement, MouseEvent>, index: string, groupIndex?: string) => {
        const result = { ...this.props.panelItems };
        if (groupIndex !== undefined) {
            const group = this.findItem(groupIndex, result) as any;
            if (group && group.children) {
                const item = this.findItem(index, group.children) as any;
                if (item) {
                    if (item.hidden) {
                        item.hidden = false;
                    } else {
                        item.top = '15px'; 
                        item.hidden = true;
                    }
                }
            }
        } else {
            const item = this.findItem(index, result) as any;
            if (item) {
                if (item.hidden) {
                    item.hidden = false;
                } else {
                    item.top = e.currentTarget.getBoundingClientRect().top;
                    item.hidden = true;
                }
            }
        }
        this.setState({ panelItems: result });
    };

    findItem = (id: string, panels?: { [key: string]: IPanelItem | ITabsItem }) => {
        let panel = undefined as IPanelItem | ITabsItem | undefined;
        if (panels) {
            Object.keys(panels).forEach((x) => {
                if (x == id) {
                    panel = panels[x] ;
                } else {
                    if ((panels[x] as any).children) {
                        const possibleResult = this.findItem(id, (panels[x] as any).children);
                        if (possibleResult) {
                            panel = possibleResult;
                        }
                    } else if ((panels[x] as any).items) {
                        const possibleResult = this.findItem(id, (panels[x] as any).items);
                        if (possibleResult) {
                            panel = possibleResult;
                        }
                    }
                }
            });
        }
        return panel;
    };

    isMap(panelItem: IPanelItem) {
        let result = false;
        if (panelItem.type == 'map') {
            result = true;
        }
        if (panelItem.type == 'group') {
            if (
                panelItem.children &&
                panelItem.children &&
                Object.keys(panelItem.children).find((x) => panelItem.children && panelItem.children[x].type == 'map')
            ) {
                result = true;
            }
        }
        return result;
    }

    handleChange = (event: React.SyntheticEvent, newValue: string) => {
        this.setState({ selectedTab: newValue });
    }

    getDisplay = (tabNumber: string, componentName: string) =>{
        let result = false;
        switch (componentName) {
            case 'home':
                if(tabNumber == '1') {
                    result = true;
                } 
                break;
            case 'map':
                if(tabNumber != '1') {
                    result = true;
                } 
                break;
        
        }
        return result;
    }


    render() {
        return (
            <div style={{ width: '100%', height: '100%', backgroundColor: '#ecececbd',overflowX: 'hidden', overflowY: 'auto', display: 'flex', flexDirection: 'column'}} >
                {isMobile?<BlueHeaderMobile 
                        users={(this.props.appConfig.views.panels as any)['usersTab']} 
                        setSelectedPanel={this.handleChange} 
                        registers={(this.props.appConfig.views.panels as any)['registersTab']} 
                        home={(this.props.appConfig.views.panels as any)['homeTab']} 
                        services={(this.props.appConfig.views.panels as any)['servicesTab']} 
                        systemInfoTab={(this.props.appConfig.views.panels as any)['systemInfoTab']} 
                        newsTab={(this.props.appConfig.views.panels as any)['newsTab']} 
                        profile={(this.props.appConfig.views.panels as any)['profileTab']}
                        broadbandPanel={(this.props.appConfig.views.panels as any)['broadbandPanel']}
                        userProfile={(this.props.appConfig.views.panels as any)['userProfile']}
                        gisConfig={(this.props.appConfig.views.panels as any)['GISTab']} 
                        openData={(this.props.appConfig.views.panels as any)['openDataTab']} 
                    />:
                    <BlueHeader
                        users={(this.props.appConfig.views.panels as any)['usersTab']} 
                        setSelectedPanel={this.handleChange} 
                        registers={(this.props.appConfig.views.panels as any)['registersTab']} 
                        home={(this.props.appConfig.views.panels as any)['homeTab']} 
                        services={(this.props.appConfig.views.panels as any)['servicesTab']} 
                        systemInfoTab={(this.props.appConfig.views.panels as any)['systemInfoTab']} 
                        newsTab={(this.props.appConfig.views.panels as any)['newsTab']} 
                        profile={(this.props.appConfig.views.panels as any)['profileTab']}
                        broadbandPanel={(this.props.appConfig.views.panels as any)['broadbandPanel']}
                        userProfile={(this.props.appConfig.views.panels as any)['userProfile']}
                        gisConfig={(this.props.appConfig.views.panels as any)['GISTab']} 
                        openData={(this.props.appConfig.views.panels as any)['openDataTab']} 
                    />}
                 <div style={{ overflow: 'hidden', display: 'flex', flexDirection: 'column', flex: this.getDisplay(this.state.selectedTab, "map") || isMobile ? '0 0 auto' : 'auto 1', width: '100%' }}>
                 
                    <HomePanel 
                        display={this.getDisplay(this.state.selectedTab, "home")} 
                        setSelectedPanel={this.handleChange} 
                        home={(this.props.appConfig.views.panels as any)['homeTab']}
                        newsTab={(this.props.appConfig.views.panels as any)['newsTab']}
                        resolvedDisputesTab={(this.props.appConfig.views.panels as any)['resolvedDisputesTab']}
                        />
               </div> 
                <Card  style={this.getDisplay(this.state.selectedTab, "map") || isMobile ? { width: '100%', flex: 1, borderRadius: 0  } : { display: 'none' }}>
                   
                    {
                        this.state.isLoading ?
                        (
                            <div className='loader-horizontal'></div>
                        ) :  
                        this.state.configObjectMapGroups && Object.keys(this.state.configObjectMapGroups).length > 0 ?
                        (
                            <Grid ref={this.state.containerRef} container style={{ height: '100%', width: '100%', position: 'relative' }}>
                              
                                {Object.keys(this.props.panelItems).map((key: string, index: number, arr) => {
                                    const panelItem = this.props.panelItems[key];
                                    return (
                                        <React.Fragment key={`panel-fragment-${key}-${index}`}>
                                            <>
                                                <PanelItem
                                                    key={`panelItem_${this.props.panelItems[key].type}_${index}`}
                                                    panelItem={panelItem}
                                                    marginLeft={panelItem.columnSplitter ? '-4px' : undefined}
                                                    index={key}
                                                    configMapGroups={this.props.configObjectMapGroups}
                                                    appConfig={this.props.appConfig}
                                                    isMap={this.isMap}
                                                    togglePanel={this.togglePanel}
                                                />
                                                {panelItem.columnSplitter &&
                                                !panelItem.hidden &&
                                                this.props.panelItems[arr[index + 1]] &&
                                                !this.props.panelItems[arr[index + 1]].hidden ? (
                                                    <PanelColumnSplitter
                                                        key={`vertical-divider-${index}`}
                                                        leftPanelItemId={key}
                                                        rightPanelItemId={arr[index + 1]}
                                                        index={index}
                                                    />
                                                ) : null}
                                            </>
                                        </React.Fragment>
                                    );
                                })}
                                {appConfig.views.panels.messagesPanel && isMobile ? <SnackbarContainer /> : null}
                            </Grid>
                        ) : (
                            <>
                                <div>Unable to load configured object Map Groups</div>
                            </>
                        )
                    }

                </Card>
            </div>
        );
    }
}

const mapStateToProps = (state: IAppStore) => {
    return {
        height: state.application.height,
        configObjectMapGroups: state.configObject.configMapGroups,
        panelItems: state.panelItems,
        urlParameters: state.urlParameters,
    };
};

export default connect<OwnProps, DispatchProps>(mapStateToProps, {
    ...mapDispatcher,
    ...urlParametersDispatcher,
})(App);
