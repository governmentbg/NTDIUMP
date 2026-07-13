import * as React from 'react';
import { useEffect } from 'react';
import { Tab, Tabs } from '@mui/material';
import { IAppConfig, IPanelItem } from '../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/Base/interfaces/reducers/IAppConfig';
import TabPanel from '../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/Base/components/TabPanel';
import UrlHelper from '../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/Base/helpers/UrlHelper';
import { Panel } from './Panels';
import { openTab } from '../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/ActionsController/Actions';
const DIRECTIONRIGHT = 'right';

interface IPropsTabComponent {
    panelItem: IPanelItem;
    index: string;
    groupIndex: string | undefined;
    togglePanel: (e: React.MouseEvent<HTMLButtonElement, MouseEvent>, index: string, groupIndex?: string) => void;
    // getPanelItem: Function,
    // getPanelItem: JSX.Element,
    configMapGroups: any;
    appConfig: IAppConfig;
    // selectedTab: string;
    // setSelectedTab: (id: string) => void;
    isMap: (panelItem: IPanelItem) => boolean;
    parentHeight: number;
}

const TabComponent: React.FunctionComponent<IPropsTabComponent> = (props: IPropsTabComponent) => {
    // const [selectedPanel, setSelectedPanel] = React.useState(props.selectedTab);
    const [selectedPanel, setSelectedPanel] = React.useState(
        Object.keys(props.panelItem.items).find(
            (x) => props.panelItem.items[x].selected && props.panelItem.items[x].render,
        ) || Object.keys(props.panelItem.items)[0],
    );
    const handleTabChange = (value: string) => {
        openTab(value);
        //setSelectedPanel(value);

        // props.setSelectedTab(value);
    };


    useEffect(() => {
        const selectedTab = Object.keys(props.panelItem.items).find(
            (x) => props.panelItem.items[x].selected && props.panelItem.items[x].render,
        );
        if (selectedTab) {
            setSelectedPanel(selectedTab);
        }
    }, [props.panelItem]);

    const getSelectedPanel = (selectedPanel: string, panel: IPanelItem) => {
        let result = selectedPanel;
        let newResult = '';
        let backUpResult = '';
        Object.keys(panel.items).map((key, index) => {
            const x = props.panelItem.items[key];
            if (x.render && key == selectedPanel && (x.dynamicType || x.type !== 'payloadTable')) {
                newResult = selectedPanel;
            }
            if (!backUpResult && x.render) {
                backUpResult = key;
            }
        });
        if (newResult != result) {
            result = backUpResult;
        }
        return result;
    };

    return (
        <div style={{ height: 'calc(100% - 40px)', position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }}>
            <Tabs
                className={'eit-tabs'}
                variant="scrollable"
                scrollButtons="auto"
                value={getSelectedPanel(selectedPanel, props.panelItem)}
                TabIndicatorProps={{ className: 'eit-tab-indicator'}}
                TabScrollButtonProps={{ className: 'eit-tab-scroll-button'}}
                onChange={(e, n) => {
                    handleTabChange(n);
                }}
            >
                {Object.keys(props.panelItem.items).map((key, index) => {
                    const x = props.panelItem.items[key];
                    return x.render && (x.dynamicType || x.type !== 'payloadTable') ? (
                        <Tab
                            value={key}
                            className={'eit-tabs-item'}
                            key={'tabs-header-' + index}
                            label={
                                
                                <div style={{ display: 'flex', alignItems: 'center' }}>
                                    {x.iconUrl ? (
                                            <img
                                                src={UrlHelper.getUrlPath(x.iconUrl, window.configUrl)}
                                                alt={x.label ? x.label : ''}
                                            />
                                        ) : (
                                            ''
                                        )}
                                    {x.label ? (
                                        <span
                                            className={'eit-tabs-item-text'}
                                        >
                                            {x.label}
                                        </span>
                                    ) : (
                                        ''
                                    )}
                                    {x.title ? (
                                        <span
                                           className={'eit-tabs-item-text'}
                                        >
                                            {x.title}
                                        </span>
                                    ) : (
                                        ''
                                    )}
                                </div>
                            }
                        />
                    ) : null;
                })}
            </Tabs>

            {Object.keys(props.panelItem.items).map((key, index) => {
                const x = props.panelItem.items[key];
                return x.render && (x.dynamicType || x.type !== 'payloadTable') ? (
                    <TabPanel
                        key={'tabs-content-' + index}
                        value={selectedPanel}
                        index={key}
                        panelItem={props.panelItem}
                    >
                        <Panel
                            panelItem={x as any as IPanelItem}
                            index={key}
                            configMapGroups={props.configMapGroups}
                            appConfig={props.appConfig}
                            groupIndex={props.groupIndex}
                            // setSelectedTab={props.setSelectedTab}
                            // selectedTab={props.selectedTab}
                            togglePanel={props.togglePanel}
                            isMap={props.isMap}
                            // isMap={}
                            parentHeight={props.parentHeight}
                        />
                        {/* {props.getPanelItem} */}
                        {/* {React.cloneElement(props.getPanelItem, {panelItem: x as IPanelItem, index, configMapGroups: props.configMapGroups, appConfig: props.appConfig, groupIndex: props.groupIndex, setSelectedTab: props.setSelectedTab, selectedTab: props.selectedTab})} */}
                        {/* {props.getPanelItem(x as IPanelItem, index, props.configMapGroups, props.appConfig, props.groupIndex, props.setSelectedTab, props.selectedTab)} */}
                    </TabPanel>
                ) : null;
            })}
        </div>
    );
};

export default TabComponent;
