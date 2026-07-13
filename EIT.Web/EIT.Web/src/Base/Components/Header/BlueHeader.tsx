import * as React from 'react';
import AppBar from '@mui/material/AppBar';
import Box from '@mui/material/Box';
import Toolbar from '@mui/material/Toolbar';
import IconButton from '@mui/material/IconButton';
import Typography from '@mui/material/Typography';
import Menu from '@mui/material/Menu';
import MenuIcon from '@mui/icons-material/Menu';
import Container from '@mui/material/Container';
import Avatar from '@mui/material/Avatar';
import Tooltip from '@mui/material/Tooltip';
import MenuItem from '@mui/material/MenuItem';
import Drawer from '@mui/material/Drawer';
import Button from '@mui/material/Button';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import ListSubheader from '@mui/material/ListSubheader';
import {
    IButtonInfo,
    IUrlInfo,
} from '../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/Base/interfaces/reducers/IAppConfig';

import { appConfig } from '../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/Base/configs/appConfig';
import UrlHelper from '../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/Base/helpers/UrlHelper';
import TableViewIcon from '@mui/icons-material/TableView';
import parse from 'html-react-parser';
import { Dialog } from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import ActionsController from '../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/ActionsController/ActionsController';
import { IServicesConfig } from '../Service/IServicesConfig';
import axios from 'axios';
import ProfileItems from '../ProfileItems/ProfileItems';
import { IBroadbandPanelConfig } from '../Broadband/BroadbandPanel';
import MailOutlineIcon from '@mui/icons-material/MailOutline';
import { IHomeData } from './HomeTabBlue';
import EventsManager from '../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/ActionsController/EventsManager';
import { useAuth } from '../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/Context/AuthContext';
import ActionsControllerEIT from '../../../ActionsControllerEIT';
import {
    getServiceState,
    deleteServiceState,
} from '../Service/ServicesHelper';

import { CustomTooltip } from '../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/Base/components/Widgets/CustomMaterialTooltip';
import { useRef } from 'react';
import {IAppConfigExtended, IApiTableLinks, IApiTableLink} from '../../../ActionsControllerEIT'
export interface IGISData {
    title: string;
    tools: { [key: string]: IButtonInfo };
    basemaps: { [key: string]: IButtonInfo };
    import: { [key: string]: IButtonInfo };
    search: { [key: string]: IButtonInfo };
    export: { [key: string]: IButtonInfo };
}
export interface IUsersTabData {
    title: string;
    searchLabel: string;
    mapGroupId: string;
    operationalLayerId: string;
    layerId: string;
    organizations: {
        createButton: IButtonInfo;
        allButton: IButtonInfo;
        editButton: IButtonInfo;
    };
    users: {
        allButton: IButtonInfo;
        searchButton: IButtonInfo;
    };
}
export interface IRegisterData {
    mapGroupId: string;
    operationalLayerId: string;
    layerId: string;
    label: string;
    iconUrl: IUrlInfo;
    description: string;
    buttonlabel: string;
    buttons: { [key: string]: IButtonInfo };
}
interface IOpenData {
    title: string;
    buttons: {
        [key: string]: IButtonInfo;
    };
}
interface IButtonExtended extends IButtonInfo{
    linkId?: string,
    admin?: boolean,
    filters?: {[key:string]: string | number} 
}
export interface HeaderMobileProps {
    profile: { items: { [key: string]: IButtonExtended }; defaultItems: string[] };
    registers: { [key: string]: IRegisterData };
    services: IServicesConfig;
    users: IUsersTabData;
    userProfile: IUserProfile;
    systemInfoTab: any;
    broadbandPanel: IBroadbandPanelConfig;
    newsTab: any;
    home: IHomeData;
    gisConfig: IGISData;
    openData: IOpenData;
    selectedPanel?: string;
    setSelectedPanel?: (event: React.MouseEvent<HTMLElement>, panel: string) => void;
}

interface IUserProfile {
    label: string;
    logedButtons: { [key: string]: IButtonInfo };
    notLogedButtons: { [key: string]: IButtonInfo };
}
interface IProfileCount {
    [key:string]: number;
}

type Props = HeaderMobileProps;
const BlueHeader: React.FunctionComponent<Props> = (props: Props) => {
    const [anchorElProfile, setAnchorElProfile] = React.useState<null | HTMLElement>(null);
    const [anchorElUsers, setAnchorElUsers] = React.useState<null | HTMLElement>(null);
    const [anchorElBroadband, setAnchorElBroadband] = React.useState<null | HTMLElement>(null);
    const [anchorElRegisters, setAnchorElRegisters] = React.useState<null | HTMLElement>(null);
    const [anchorElServices, setAnchorElServices] = React.useState<null | HTMLElement>(null);
    const [anchorElGIS, setAnchorElGIS] = React.useState<null | HTMLElement>(null);
    const [anchorElUser, setAnchorElUser] = React.useState<null | HTMLElement>(null);
    const [anchorElOpenData, setAnchorElOpenData] = React.useState<null | HTMLElement>(null);
    const [anchorElLanguage, setAnchorElLanguage] = React.useState<null | HTMLElement>(null);
    const [open, setOpen] = React.useState(false);
    const [openDialog, setOpenDialog] = React.useState(false);
    const [openDialogSession, setOpenDialogSession] = React.useState(false);
    const [systemInfoText, setSystemInfoText] = React.useState('');
    const { user, isAuthenticated, hasPermissions, hasRole } = useAuth();
    const [profileCount, setProfileCount] = React.useState<IProfileCount>({})
   
    const servicesRef = useRef<HTMLButtonElement | null>(null);

    React.useEffect(() => {
        EventsManager.on('sessionExpired', () => {
            setOpenDialogSession(true);
        });
        EventsManager.on('openServicesMenu', () => {
            setAnchorElServices(servicesRef.current);
        });
        
    }, []);
    React.useEffect(() => {
        if (user) {
            const serviceState = getServiceState();
            if(serviceState) {
                deleteServiceState();
                setTimeout(()=>{
                    if (props.setSelectedPanel) {
                        props.setSelectedPanel({} as any, '2');
                    }
                    ActionsControllerEIT.setServiceStep(serviceState, 1, user)
                }, 3500)
            }
            setTimeout(()=>{
                getProfileCount();
            }, 1000)

        }
    }, [user])

    const openUsers = Boolean(anchorElUsers);
    const openProfile = Boolean(anchorElProfile);
    const openRegisters = Boolean(anchorElRegisters);
    const openServices = Boolean(anchorElServices);
    const openGIS = Boolean(anchorElGIS);
    const openBroadband = Boolean(anchorElBroadband);
    const openData = Boolean(anchorElOpenData);
    const openLanguage = Boolean(anchorElLanguage);

    const toggleDrawer = (newOpen: boolean) => () => {
        setOpen(newOpen);
    };

    const getProfileCount = ()=>{
        const countKeys = Object.keys(props.profile.items).filter(x=> props.profile.items[x].linkId)
        const allPromises = countKeys.map(x=> {
            return getCountPromise(x, props.profile.items[x].linkId as string, props.profile.items[x].filters as any, props.profile.items[x].permissions as string[], props.profile.items[x].admin as boolean )
        })
        Promise.all(allPromises).then(result=> {
            const countObject = {} as any;
            result.map(x=>{
                countObject[x.key] = x.value
            })
            setProfileCount(countObject)
        })
    }

    const getCountPromise = (key: string, linkKey:string, filters: {[key:string]:string}, permissions: string[], admin?: boolean): Promise<{key:string,value: number}>=> {
        return new Promise((resolve, reject) => {
            if(linkKey && filters) {
                if(admin && !hasRole('EIT_Admin')) {
                    resolve({ key: key, value: 0});
                } else if (!hasPermissions(permissions)) {
                    resolve({ key: key, value: 0});
                } else {
                    const link = (appConfig as IAppConfigExtended).data.apiTableLinks[linkKey] as IApiTableLink
                    const url = link.countUrl
                    var query = {} as any
                    Object.keys(filters).map(filterKey=> {
                        const filterValue = filters[filterKey];
                        if(filterValue.includes('{month}')) {
                            const resultDate = new Date(Date.now() - 30 * 86400000);
                            resultDate.setHours(0, 0, 0, 0);
                            query[filterKey] = resultDate.getTime();
                        } else {
                            query[filterKey] = filterValue
                        }
                    })
                    axios.post(url, {...query}).then((response) => {
                        resolve({ key: key, value: response.data});
                    }).catch((error) => {
                        console.error(error)
                        resolve({ key: key, value: 0});
                    });
                }
            } else {
                resolve({ key: key, value: 0});
            }
        });
        
    }

    const handleClickSystemInfo = () => {
        if (!systemInfoText)
            axios
                .get(UrlHelper.getUrlPath(props.systemInfoTab['infoUrl'] as IUrlInfo, window.configUrl))
                .then((response) => {
                    setSystemInfoText(response.data);
                    setOpenDialog(true);
                });
        else {
            setOpenDialog(true);
        }
    };

    const handleCloseDialog = () => {
        setOpenDialog(false);
    };

    const handleCloseDialogSession = (event: any, reason?: any) => {
        if (reason && reason == 'backdropClick' && 'escapeKeyDown') return;
        setOpenDialogSession(false);
        ActionsController.trigger({
            activity: 'buttonClicked',
            buttonPath: 'panels/userProfile/logedButtons/logOut',
        });
    };
    
    const handleOpenUserMenu = (event: React.MouseEvent<HTMLElement>) => {
        setAnchorElUser(event.currentTarget);
    };

    const handleOpenProfile = (event: React.MouseEvent<HTMLElement>) => {
        setAnchorElProfile(event.currentTarget);
    };

    const handleOpenData = (event: React.MouseEvent<HTMLElement>) => {
        setAnchorElOpenData(event.currentTarget);
    };

    const handleLanguage = (event: React.MouseEvent<HTMLElement>) => {
        setAnchorElLanguage(event.currentTarget);
    };

    const handleOpenRegisters = (event: React.MouseEvent<HTMLElement>) => {
        setAnchorElRegisters(event.currentTarget);
    };

    const handleOpenServices = (event: React.MouseEvent<HTMLElement>) => {
        setAnchorElServices(event.currentTarget);
    };

    const handleCloseServices = () => {
        setAnchorElServices(null);
    };
    const handleCloseRegisters = () => {
        setAnchorElRegisters(null);
    };
    const handleClickFeedbackButton = (event: React.MouseEvent<any>) => {
        ActionsController.trigger({
            activity: 'buttonClicked',
            buttonPath: `panels/openCreateFeedbackPanel`,
        });
        if (props.setSelectedPanel) {
            props.setSelectedPanel(event, '2');
        }
    };
    const handleClickUserButton = (
        event: React.MouseEvent<HTMLLIElement, MouseEvent>,
        tabMode: string,
        buttonKey: string,
    ) => {
        ActionsController.trigger({
            activity: 'buttonClicked',
            buttonPath: `panels/userProfile/${tabMode}/${buttonKey}`,
        });
    };
    const handleClickRegisters = (event: React.MouseEvent<HTMLLIElement, MouseEvent>, key: string) => {
        ActionsController.trigger({
            activity: 'buttonClicked',
            buttonPath: `panels/registersTab/${key}`,
        });
        setAnchorElRegisters(null);
        if (props.setSelectedPanel) {
            props.setSelectedPanel(event, '2');
        }
    };
    const handleClickRegistersMobile = (event: React.MouseEvent<HTMLLIElement, MouseEvent>, key: string) => {
        ActionsController.trigger({
            activity: 'buttonClicked',
            buttonPath: `panels/registersTabMobile/${key}`,
        });
        if (props.setSelectedPanel) {
            props.setSelectedPanel(event, '2');
        }
    };
    const handleClickServices = (event: React.MouseEvent<HTMLLIElement, MouseEvent>, key: string) => {
        ActionsController.trigger({
            activity: 'buttonClicked',
            buttonPath: `panels/servicesTab/${key}`,
        });
        // if (key === 'service3') {
        //     setServiceConfig(props.services[key]);
        //     setOpenDialog(true);
        // }
        setAnchorElServices(null);
        if (props.setSelectedPanel) {
            props.setSelectedPanel(event, '2');
        }
    };
    const handleClickProfile = (event: React.MouseEvent<HTMLLIElement, MouseEvent>, key: string) => {
        ActionsController.trigger({
            activity: 'buttonClicked',
            buttonPath: `panels/profileTab/${key}`,
        });
        // if (key === 'service3') {
        //     setServiceConfig(props.services[key]);
        //     setOpenDialog(true);
        // }
        setAnchorElProfile(null);
        if (props.setSelectedPanel) {
            props.setSelectedPanel(event, '2');
        }
    };
    const handleClickUsers = (event: React.MouseEvent<HTMLLIElement, MouseEvent>, key: string) => {
        ActionsController.trigger({
            activity: 'buttonClicked',
            buttonPath: `panels/usersTab/${key}`,
        });
        setAnchorElUsers(null);
        if (props.setSelectedPanel) {
            props.setSelectedPanel(event, '2');
        }
    };
    const handleClickBroadband = (event: React.MouseEvent<HTMLLIElement, MouseEvent>, key: string) => {
        ActionsController.trigger({
            activity: 'buttonClicked',
            buttonPath: `panels/broadbandPanel/${key}`,
        });
        setAnchorElBroadband(null);
        if (props.setSelectedPanel) {
            props.setSelectedPanel(event, '2');
        }
    };
    const handleClickGIS = (event: React.MouseEvent<HTMLLIElement, MouseEvent>, key: string) => {
        ActionsController.trigger(
            {
                activity: 'buttonClicked',
                buttonPath: `panels/GISTab/${key}`,
            },
            { geometry: ActionsController.getMapView()?.mapView?.extent },
        );
        setAnchorElGIS(null);
        if (props.setSelectedPanel) {
            props.setSelectedPanel(event, '2');
        }
    };
    const handleClickOpenData = (event: React.MouseEvent<HTMLLIElement, MouseEvent>, key: string) => {
        ActionsController.trigger(
            {
                activity: 'buttonClicked',
                buttonPath: `panels/openDataTab/${key}`,
            },
            {},
        );
        setAnchorElOpenData(null);
        if (props.setSelectedPanel) {
            props.setSelectedPanel(event, '2');
        }
    };
    const handleClickNTD = (event: React.MouseEvent<HTMLLIElement, MouseEvent>, key: string) => {
        ActionsController.trigger(
            {
                activity: 'buttonClicked',
                buttonPath: `panels/NTD`,
            },
            {},
        );
    };
     const handleClickLanguage = (event: React.MouseEvent<HTMLLIElement, MouseEvent>, key: string) => {
        window.setCookie('eit-lang', key, 365);
        setAnchorElLanguage(null);
        location.reload();
    };
    const handleClickGISIdent = (event: React.MouseEvent<HTMLLIElement, MouseEvent>, key: string) => {
        if (props.setSelectedPanel) {
            props.setSelectedPanel(event, '2');
        }

        setTimeout(() => {
            ActionsController.trigger(
                {
                    activity: 'buttonClicked',
                    buttonPath: `panels/GISTab/${key}`,
                },
                { geometry: ActionsController.getMapView().mapView.extent },
            );
        }, 1000);
        setAnchorElGIS(null);
    };

    const handleClickGISMobile = (
        event: React.MouseEvent<HTMLLIElement, MouseEvent> | React.MouseEvent<HTMLDivElement, MouseEvent>,
        key: string,
    ) => {
        if (props.setSelectedPanel) {
            props.setSelectedPanel(event, '2');
        }
        ActionsController.trigger(
            {
                activity: 'buttonClicked',
                buttonPath: `panels/GISTab/${key}`,
            },
            { geometry: ActionsController.getMapView()?.mapView?.extent },
        );
        setOpen(false);
        setAnchorElRegisters(null);
    };
    const handleCloseProfile = () => {
        setAnchorElProfile(null);
    };

    const handleCloseUserMenu = () => {
        setAnchorElUser(null);
    };
    const handleOpenGIS = (event: React.MouseEvent<HTMLElement>) => {
        setAnchorElGIS(event.currentTarget);
    };
    const handleCloseGIS = () => {
        setAnchorElGIS(null);
    };
    const handleOpenUsers = (event: React.MouseEvent<HTMLElement>) => {
        setAnchorElUsers(event.currentTarget);
    };
    const handleCloseUsers = () => {
        setAnchorElUsers(null);
    };
    const handleOpenBroadband = (event: React.MouseEvent<HTMLElement>) => {
        setAnchorElBroadband(event.currentTarget);
    };
    const handleCloseBroadband = () => {
        setAnchorElBroadband(null);
    };
    const handleCloseOpenData = () => {
        setAnchorElOpenData(null);
    };
    const handleCloseLanguage= () => {
        setAnchorElLanguage(null);
    };
    const stringToColor = (name: string) => {
        // let hash = 0;
        // for (let i = 0; i < name.length; i += 1) {
        //     hash = name.charCodeAt(i) + ((hash << 5) - hash);
        // }

        // let color = '#';
        // for (let i = 0; i < 3; i += 1) {
        //     const value = (hash >> (i * 8)) & 0xff;
        //     const darkened = Math.floor(value * 0.6);
        //     color += `00${darkened.toString(16)}`.slice(-2);
        // }
        // return color;
        let hash = 0;
        for (let i = 0; i < name.length; i += 1) {
            hash = name.charCodeAt(i) + ((hash << 5) - hash);
        }

        const rangeMin = 80;
        const rangeMax = 180;

        const r = rangeMin + (Math.abs((hash >> 0) & 0xff) % (rangeMax - rangeMin));
        const g = rangeMin + (Math.abs((hash >> 8) & 0xff) % (rangeMax - rangeMin));
        const b = rangeMin + (Math.abs((hash >> 16) & 0xff) % (rangeMax - rangeMin));

        return `rgb(${r}, ${g}, ${b})`;
        // let hash = 0;
        // let i;
        // for (i = 0; i < name.length; i += 1) {
        //     hash = name.charCodeAt(i) + ((hash << 5) - hash);
        // }

        // let color = '#';
        // for (i = 0; i < 3; i += 1) {
        //     const value = (hash >> (i * 8)) & 0xff;
        //     color += `00${value.toString(16)}`.slice(-2);
        // }

        // return color;
    };

    const stringAvatar = (name: string) => {
        const parts = name.trim().split(' ').filter(Boolean);
        const initials =
            parts.length === 1 ? parts[0][0].toUpperCase() : (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();

        return {
            sx: {
                bgcolor: stringToColor(name),
                color: '#fff',
                textShadow: '0 0 3px rgba(0,0,0, 0.4)',
            },
            children: initials,
        };
    };
    const handleClickDownloadDocument = ()=> {
        var urlInfo: IUrlInfo = props.home.downloadDocumentPublic;
        if(isAuthenticated) {
            if(hasRole('EIT_Admin')) {
                urlInfo = props.home.downloadDocumentAdmin;
            } else if(hasRole('EIT_Regulator')) {
                urlInfo = props.home.downloadDocumentRegulator;
            } else if(hasRole('EIT_Operator')) {
                urlInfo = props.home.downloadDocumentOperator;
            } else if(hasRole('EIT_Municipality')) {
                urlInfo = props.home.downloadDocumentMunicipality;
            } else if(hasRole('EIT_OperatorAndRegulator')) {
                urlInfo = props.home.downloadDocumentMunicipality;
            }
        }
        window.open(UrlHelper.getUrlPath(urlInfo, window.configUrl), '_blank');
    }
    const DrawerList = (
        <Box className={'side-menu-container'} onClick={toggleDrawer(false)}>
            <List
                subheader={
                    <ListSubheader className={'group-title'} component="p">
                        {props.home.registersLabel}
                    </ListSubheader>
                }
            >
                {Object.keys(props.registers).map((key) => {
                    const register = props.registers[key];
                    return (
                        <ListItem className={'group-item'} key={key} disablePadding>
                            <ListItemButton onClick={(event) => handleClickRegisters(event as any, key)}>
                                <ListItemText className={'item-text'} primary={register.label} />
                            </ListItemButton>
                        </ListItem>
                    );
                })}
            </List>
            <List
                subheader={
                    <ListSubheader className={'group-title'} component="p">
                        {props.home.servicesLabel}
                    </ListSubheader>
                }
            >
                {Object.keys(props.services).map((key, index) => {
                    const service = props.services[key];
                    return (
                        <ListItem className={'group-item'} key={key} disablePadding>
                            <ListItemButton onClick={(event) => handleClickServices(event as any, key)}>
                                <ListItemText className={'item-text'} primary={service.title} />
                            </ListItemButton>
                        </ListItem>
                    );
                })}
            </List>
            {isAuthenticated ? (
                <List
                    subheader={
                        <ListSubheader className={'group-title'} component="p">
                            {props.home.profileLabel}
                        </ListSubheader>
                    }
                >
                    {Object.keys(props.profile.items).map((key) => {
                        const item = props.profile.items[key];
                        if (hasPermissions(item.permissions)) {
                            return (
                                <ListItem className={'group-item'} key={key} disablePadding>
                                    <ListItemButton onClick={(event) => handleClickProfile(event as any, key)}>
                                        <ListItemText className={'item-text'} primary={item.label} />
                                    </ListItemButton>
                                </ListItem>
                            );
                        }
                    })}
                </List>
            ) : null}
            {isAuthenticated &&
            hasPermissions([
                'InfrastructureData',
                'InfrastructureDataViewAll',
                'InfrastructureDataViewTerritory',
                'InfrastructureDownload',
            ]) ? (
                <List
                    subheader={
                        <ListSubheader className={'group-title'} component="p">
                            {props.gisConfig.title}
                        </ListSubheader>
                    }
                >
                    {Object.keys(props.gisConfig.import).map((key) => {
                        const item = props.gisConfig.import[key];
                        if (hasPermissions(item.permissions)) {
                            return (
                                <ListItem className={'group-item'} key={key} disablePadding>
                                    <ListItemButton onClick={(event) => handleClickGIS(event as any, key)}>
                                        <ListItemText className={'item-text'} primary={item.label} />
                                    </ListItemButton>
                                </ListItem>
                            );
                        }
                    })}
                    {Object.keys(props.gisConfig.search).map((key) => {
                        const item = props.gisConfig.search[key];
                        if (hasPermissions(item.permissions)) {
                            return (
                                <ListItem className={'group-item'} key={key} disablePadding>
                                    <ListItemButton onClick={(event) => handleClickGIS(event as any, key)}>
                                        <ListItemText className={'item-text'} primary={item.label} />
                                    </ListItemButton>
                                </ListItem>
                            );
                        }
                    })}
                    {Object.keys(props.gisConfig.export).map((key) => {
                        const item = props.gisConfig.export[key];
                        if (hasPermissions(item.permissions)) {
                            return (
                                <ListItem className={'group-item'} key={key} disablePadding>
                                    <ListItemButton onClick={(event) => handleClickGIS(event as any, key)}>
                                        <ListItemText className={'item-text'} primary={item.label} />
                                    </ListItemButton>
                                </ListItem>
                            );
                        }
                    })}
                </List>
            ) : null}
            {isAuthenticated && hasPermissions(['OrgAdmin']) ? (
                <List
                    subheader={
                        <ListSubheader className={'group-title'} component="p">
                            {props.users.title}
                        </ListSubheader>
                    }
                >
                    {hasPermissions(props.users.organizations.createButton.permissions) ? (
                        <ListItem className={'group-item'} disablePadding>
                            <ListItemButton
                                onClick={(event) => handleClickUsers(event as any, `organizations/createButton`)}
                            >
                                <ListItemText
                                    className={'item-text'}
                                    primary={props.users.organizations.createButton.label}
                                />
                            </ListItemButton>
                        </ListItem>
                    ) : null}
                    {hasPermissions(props.users.organizations.allButton.permissions) ? (
                        <ListItem className={'group-item'} disablePadding>
                            <ListItemButton
                                onClick={(event) => handleClickUsers(event as any, `organizations/allButton`)}
                            >
                                <ListItemText
                                    className={'item-text'}
                                    primary={props.users.organizations.allButton.label}
                                />
                            </ListItemButton>
                        </ListItem>
                    ) : null}
                </List>
            ) : null}

            <List
                subheader={
                    <ListSubheader className={'group-title'} component="p">
                        {props.broadbandPanel.title}
                    </ListSubheader>
                }
            >
                {isAuthenticated
                    ? Object.keys(props.broadbandPanel.privateButtons).map((key) => {
                          const btn = props.broadbandPanel.privateButtons[key];
                          if (hasPermissions(btn.permissions)) {
                              return (
                                  <ListItem className={'group-item'} key={key} disablePadding>
                                      <ListItemButton onClick={(event) => handleClickBroadband(event as any, key)}>
                                          <ListItemText className={'item-text'} primary={btn.label} />
                                      </ListItemButton>
                                  </ListItem>
                              );
                          }
                      })
                    : Object.keys(props.broadbandPanel.publicButtons).map((key) => {
                          const btn = props.broadbandPanel.publicButtons[key];
                          return (
                              <ListItem className={'group-item'} key={key} disablePadding>
                                  <ListItemButton onClick={(event) => handleClickBroadband(event as any, key)}>
                                      <ListItemText className={'item-text'} primary={btn.label} />
                                  </ListItemButton>
                              </ListItem>
                          );
                      })}
            </List>
            <List
                subheader={
                    <ListSubheader className={'group-title'} component="p">
                        {props.openData.title}
                    </ListSubheader>
                }
            >
                {Object.keys(props.openData.buttons).map((key) => {
                    const btn = props.openData.buttons[key];
                    return (
                        <ListItem className={'group-item'} key={key} disablePadding>
                            <ListItemButton onClick={(event) => handleClickOpenData(event as any, key)}>
                                <ListItemText className={'item-text'} primary={btn.label} />
                            </ListItemButton>
                        </ListItem>
                    );
                })}
            </List>
            <List>
                <ListItem className={'group-title'} disablePadding>
                    <ListItemButton onClick={handleClickSystemInfo}>
                        <ListItemText className={'item-text'} primary={props.home.systemInfoLabel} />
                    </ListItemButton>
                </ListItem>
                <ListItem className={'group-title'} disablePadding>
                    <ListItemButton onClick={handleClickNTD as any}>
                        <ListItemText className={'item-text'} primary={props.home.ntdLabel} />
                    </ListItemButton>
                </ListItem>
            </List>
        </Box>
    );
    return (
        <AppBar position="static" elevation={1} style={{ zIndex: 5 }}>
            <Box className={'header-container'} style={{}}>
                <img
                    alt=""
                    src={UrlHelper.getUrlPath(props.home.centerIconUrl, window.configUrl)}
                    style={{ maxHeight: '64px', flex: 0, marginLeft: '-270px' }}
                />
                <Typography className={'header-text'}>{props.home.headerTitle}</Typography>
            </Box>
            <Container maxWidth="xl" className={'toolbar-container'}>
                <Toolbar disableGutters>
                    <Box
                        sx={{
                            flexGrow: 1,
                            display: { md: 'flex', lg: 'none' },
                            justifyContent: 'center',
                            gap: '16px',
                            alignItems: 'center',
                            flexDirection: 'row',
                        }}
                    >
                        <IconButton
                            size="large"
                            aria-label="account of current user"
                            aria-controls="menu-appbar"
                            aria-haspopup="true"
                            onClick={toggleDrawer(true)}
                            color="inherit"
                        >
                            <MenuIcon />
                        </IconButton>
                        <Button
                            id="demo-positioned-buttonhome"
                            className={'toolbar-text'}
                            style={{ color: 'white' }}
                            onClick={(event) => {
                                if (props.setSelectedPanel) {
                                    props.setSelectedPanel(event, '1');
                                }
                            }}
                        >
                            {props.home.homeLabel}
                        </Button>
                        <Button
                            id="demo-positioned-buttonmap"
                            style={{ color: 'white' }}
                            className={'toolbar-text'}
                            onClick={(event) => {
                                if (props.setSelectedPanel) {
                                    props.setSelectedPanel(event, '2');
                                }
                            }}
                        >
                            {props.home.mapLabel}
                        </Button>
                        <Drawer open={open} onClose={toggleDrawer(false)}>
                            {DrawerList}
                        </Drawer>
                    </Box>

                    <Box
                        sx={{
                            flexGrow: 1,
                            display: {
                                xs: 'none',
                                sm: 'none',
                                md: 'none',
                                lg: 'flex',
                                justifyContent: 'center',
                                gap: '16px',
                                alignItems: 'center',
                                flexDirection: 'row',
                            },
                        }}
                    >
                        <Button
                            id="demo-positioned-buttonhome"
                            className={'toolbar-text'}
                            style={{ color: 'white' }}
                            onClick={(event) => {
                                if (props.setSelectedPanel) {
                                    props.setSelectedPanel(event, '1');
                                }
                            }}
                        >
                            {props.home.homeLabel}
                        </Button>
                        <Button
                            id="demo-positioned-buttonmap"
                            style={{ color: 'white' }}
                            className={'toolbar-text'}
                            onClick={(event) => {
                                if (props.setSelectedPanel) {
                                    props.setSelectedPanel(event, '2');
                                }
                            }}
                        >
                            {props.home.mapLabel}
                        </Button>
                        <Button
                            id="demo-positioned-button0"
                            className={'toolbar-text'}
                            aria-controls={openRegisters ? 'demo-positioned-menu0' : undefined}
                            aria-haspopup="true"
                            style={{ color: 'white' }}
                            aria-expanded={openRegisters ? 'true' : undefined}
                            onClick={handleOpenRegisters}
                        >
                            {props.home.registersLabel}
                        </Button>
                        <Menu
                            id="demo-positioned-menu0"
                            className={'menu-container'}
                            
                            anchorEl={anchorElRegisters}
                            open={openRegisters}
                            onClose={handleCloseRegisters}
                            style={{ marginTop: '49px' }}
                            anchorOrigin={{
                                vertical: 'top',
                                horizontal: 'left',
                            }}
                            transformOrigin={{
                                vertical: 'top',
                                horizontal: 'left',
                            }}
                        >
                            {Object.keys(props.registers).map((key) => {
                                const register = props.registers[key];
                                return (
                                    <MenuItem
                                        key={'registers-' + key}
                                        disableRipple
                                        className={'menu-item'}
                                        onClick={(event) => handleClickRegisters(event, key)}
                                    >
                                        {/* 
                                        <ListItemIcon>
                                            <img
                                                src={UrlHelper.getUrlPath(
                                                    register.iconUrl as IUrlInfo,
                                                    window.configUrl,
                                                )}
                                                alt={register.label}
                                                style={{ width: 24, height: 24 }}
                                            />
                                        </ListItemIcon> */}
                                        <ListItemText className={'menu-text'}>
                                            {' '}
                                            {register.label.replace('<br/>', '')}
                                        </ListItemText>
                                    </MenuItem>
                                );
                            })}
                        </Menu>
                        <Button
                            ref={servicesRef}
                            id="demo-positioned-button1"
                            className={'toolbar-text'}
                            aria-controls={openServices ? 'demo-positioned-menu2' : undefined}
                            aria-haspopup="true"
                            style={{ color: 'white' }}
                            aria-expanded={openServices ? 'true' : undefined}
                            onClick={handleOpenServices}
                        >
                            {props.home.servicesLabel}
                        </Button>
                        <Menu
                            id="demo-positioned-menu2"
                            className={'menu-container'}
                            
                            anchorEl={anchorElServices}
                            open={openServices}
                            onClose={handleCloseServices}
                            style={{ marginTop: '49px' }}
                            anchorOrigin={{
                                vertical: 'top',
                                horizontal: 'left',
                            }}
                            transformOrigin={{
                                vertical: 'top',
                                horizontal: 'left',
                            }}
                        >
                            {Object.keys(props.services).map((key, index) => {
                                const service = props.services[key];
                                return (
                                    <MenuItem
                                        key={'services-' + key}
                                        className={'menu-item'}
                                        onClick={(event) => {
                                            handleClickServices(event, key);
                                        }}
                                    >
                                        <ListItemText className={'menu-text'}>
                                            {' '}
                                            {service.title?.replace('<br/>', '')}
                                        </ListItemText>
                                    </MenuItem>
                                );
                            })}
                        </Menu>
                        {isAuthenticated ? (
                            <Button
                                id="demo-positioned-button3"
                                className={'toolbar-text'}
                                aria-controls={openProfile ? 'demo-positioned-menu4' : undefined}
                                aria-haspopup="true"
                                style={{ color: 'white' }}
                                aria-expanded={openProfile ? 'true' : undefined}
                                onClick={handleOpenProfile}
                            >
                                {props.home.profileLabel}
                            </Button>
                        ) : null}
                        {isAuthenticated ? (
                            <Menu
                                id="demo-positioned-menu4"
                                className={'menu-container profile-menu'}
                                
                                anchorEl={anchorElProfile}
                                open={openProfile}
                                onClose={handleCloseProfile}
                                style={{ marginTop: '49px' }}
                                anchorOrigin={{
                                    vertical: 'top',
                                    horizontal: 'left',
                                }}
                                transformOrigin={{
                                    vertical: 'top',
                                    horizontal: 'left',
                                }}
                            >
                                <ProfileItems items={props.profile.items} countData={profileCount} handleClickProfile={handleClickProfile} />
                            </Menu>
                        ) : null}
                        {isAuthenticated &&
                        hasPermissions([
                            'InfrastructureData',
                            'InfrastructureDataViewAll',
                            'InfrastructureDataViewTerritory',
                            'InfrastructureDownload',
                        ]) ? (
                            <Button
                                id="demo-positioned-button5"
                                className={'toolbar-text'}
                                aria-haspopup="true"
                                aria-controls={openGIS ? 'demo-positioned-menu6' : undefined}
                                style={{ color: 'white' }}
                                aria-expanded={openGIS ? 'true' : undefined}
                                onClick={handleOpenGIS}
                            >
                                {props.gisConfig.title}
                            </Button>
                        ) : null}
                        {isAuthenticated &&
                        hasPermissions([
                            'InfrastructureData',
                            'InfrastructureDataViewAll',
                            'InfrastructureDataViewTerritory',
                            'InfrastructureDownload',
                        ]) ? (
                            <Menu
                                id="demo-positioned-menu6"
                                className={'menu-container'}
                                anchorEl={anchorElGIS}
                                open={openGIS}
                                onClose={handleCloseGIS}
                                style={{ marginTop: '49px' }}
                                anchorOrigin={{
                                    vertical: 'top',
                                    horizontal: 'left',
                                }}
                                transformOrigin={{
                                    vertical: 'top',
                                    horizontal: 'left',
                                }}
                            >
                                {Object.keys(props.gisConfig.import).map((key) => {
                                    const imp = props.gisConfig.import[key];
                                    if (hasPermissions(imp.permissions))
                                        return (
                                            <MenuItem
                                                key={'gisConfig-import-' + key}
                                                className={'menu-item'}
                                                onClick={(event) => {
                                                    handleClickGIS(event, key);
                                                }}
                                            >
                                                {/* <ListItemIcon>
                                                <img
                                                    src={UrlHelper.getUrlPath(imp.iconUrl as IUrlInfo, window.configUrl)}
                                                    alt={imp.label}
                                                    style={{ width: 24, height: 24 }}
                                                />
                                            </ListItemIcon> */}
                                                <ListItemText className={'menu-text'}>
                                                    {imp.label?.replace('<br/>', '')}
                                                </ListItemText>
                                            </MenuItem>
                                        );
                                })}

                                {Object.keys(props.gisConfig.search).map((key) => {
                                    const search = props.gisConfig.search[key];
                                    if (hasPermissions(search.permissions))
                                        return (
                                            <MenuItem
                                                key={'gisConfig-search-' + key}
                                                className={'menu-item'}
                                                onClick={(event) => {
                                                    handleClickGIS(event, key);
                                                }}
                                            >
                                                <ListItemText className={'menu-text'}>
                                                    {search.label?.replace('<br/>', '')}
                                                </ListItemText>
                                            </MenuItem>
                                        );
                                })}

                                {Object.keys(props.gisConfig.export).map((key) => {
                                    const gisExport = props.gisConfig.export[key];
                                    if (hasPermissions(gisExport.permissions))
                                        return (
                                            <MenuItem
                                                key={'gisConfig-export-' + key}
                                                className={'menu-item'}
                                                onClick={(event) => {
                                                    handleClickGIS(event, key);
                                                }}
                                            >
                                                <ListItemText className={'menu-text'}>
                                                    {gisExport.label?.replace('<br/>', '')}
                                                </ListItemText>
                                            </MenuItem>
                                        );
                                })}
                            </Menu>
                        ) : null}
                        {isAuthenticated && hasPermissions(['OrgAdmin']) ? (
                            <Button
                                id="demo-positioned-button7"
                                className={'toolbar-text'}
                                aria-haspopup="true"
                                style={{ color: 'white' }}
                                aria-controls={openUsers ? 'demo-positioned-menu7' : undefined}
                                aria-expanded={openUsers ? 'true' : undefined}
                                onClick={handleOpenUsers}
                            >
                                {props.users.title}
                            </Button>
                        ) : null}
                        {isAuthenticated && hasPermissions(['OrgAdmin']) ? (
                            <Menu
                                id="demo-positioned-menu7"
                                className={'menu-container'}
                                anchorEl={anchorElUsers}
                                open={openUsers}
                                onClose={handleCloseUsers}
                                style={{ marginTop: '49px' }}
                                anchorOrigin={{
                                    vertical: 'top',
                                    horizontal: 'left',
                                }}
                                transformOrigin={{
                                    vertical: 'top',
                                    horizontal: 'left',
                                }}
                            >
                                {hasPermissions(props.users.organizations.createButton.permissions) ? (
                                    <MenuItem
                                        className={'menu-item'}
                                        onClick={(event) => handleClickUsers(event, `organizations/createButton`)}
                                    >
                                        <ListItemText className={'menu-text'}>
                                            {props.users.organizations.createButton.label}
                                        </ListItemText>
                                    </MenuItem>
                                ) : null}
                                {hasPermissions(props.users.organizations.allButton.permissions) ? (
                                    <MenuItem
                                        className={'menu-item'}
                                        onClick={(event) => handleClickUsers(event, `organizations/allButton`)}
                                    >
                                        <ListItemText className={'menu-text'}>
                                            {props.users.organizations.allButton.label}
                                        </ListItemText>
                                    </MenuItem>
                                ) : null}
                            </Menu>
                        ) : null}
                        <Box>
                            <Button
                                id="demo-positioned-button8"
                                className={'toolbar-text'}
                                aria-haspopup="true"
                                style={{ color: 'white' }}
                                aria-controls={openBroadband ? 'demo-positioned-menu8' : undefined}
                                aria-expanded={openBroadband ? 'true' : undefined}
                                onClick={handleOpenBroadband}
                            >
                                {props.broadbandPanel.title}
                            </Button>
                            {isAuthenticated ? (
                                <Menu
                                    id="demo-positioned-menu8"
                                    className={'menu-container'}
                                    anchorEl={anchorElBroadband}
                                    open={openBroadband}
                                    onClose={handleCloseBroadband}
                                    style={{ marginTop: '49px' }}
                                    anchorOrigin={{
                                        vertical: 'top',
                                        horizontal: 'left',
                                    }}
                                    transformOrigin={{
                                        vertical: 'top',
                                        horizontal: 'left',
                                    }}
                                >
                                    {Object.keys(props.broadbandPanel.privateButtons).map((key) => {
                                        const btn = props.broadbandPanel.privateButtons[key];
                                        if (hasPermissions(btn.permissions))
                                            return (
                                                <MenuItem
                                                    key={'broadbandPanel-' + key}
                                                    className={'menu-item'}
                                                    onClick={(event) => handleClickBroadband(event, key)}
                                                >
                                                    <ListItemText className={'menu-text'}>
                                                        {props.broadbandPanel.privateButtons[key].label}
                                                    </ListItemText>
                                                </MenuItem>
                                            );
                                    })}
                                </Menu>
                            ) : (
                                <Menu
                                    id="demo-positioned-menu8"
                                    className={'menu-container'}
                                    anchorEl={anchorElBroadband}
                                    open={openBroadband}
                                    onClose={handleCloseBroadband}
                                    style={{ marginTop: '49px' }}
                                    anchorOrigin={{
                                        vertical: 'top',
                                        horizontal: 'left',
                                    }}
                                    transformOrigin={{
                                        vertical: 'top',
                                        horizontal: 'left',
                                    }}
                                >
                                    {Object.keys(props.broadbandPanel.publicButtons).map((key) => {
                                        return key == 'divider' ? null : (
                                            <MenuItem
                                                key={'broadbandPanel-' + key}
                                                className={'menu-item'}
                                                onClick={(event) => handleClickBroadband(event, key)}
                                            >
                                                <ListItemText className={'menu-text'}>
                                                    {props.broadbandPanel.publicButtons[key].label}
                                                </ListItemText>
                                            </MenuItem>
                                        );
                                    })}
                                </Menu>
                            )}
                        </Box>
                        <Button
                            id="demo-positioned-button9"
                            className={'toolbar-text'}
                            aria-haspopup="true"
                            style={{ color: 'white' }}
                            aria-controls={openData ? 'demo-positioned-menu9' : undefined}
                            aria-expanded={openData ? 'true' : undefined}
                            onClick={handleOpenData}
                        >
                            {props.openData.title}
                        </Button>
                        <Menu
                            id="demo-positioned-menu9"
                            className={'menu-container'}
                            anchorEl={anchorElOpenData}
                            open={openData}
                            onClose={handleCloseOpenData}
                            style={{ marginTop: '49px' }}
                            anchorOrigin={{
                                vertical: 'top',
                                horizontal: 'left',
                            }}
                            transformOrigin={{
                                vertical: 'top',
                                horizontal: 'left',
                            }}
                        >
                            {Object.keys(props.openData.buttons).map((key) => {
                                return (
                                    <MenuItem
                                        key={'openData-' + key}
                                        className={'menu-item'}
                                        onClick={(event) => handleClickOpenData(event, key)}
                                    >
                                        <ListItemText className={'menu-text'}>
                                            {props.openData.buttons[key].label}
                                        </ListItemText>
                                    </MenuItem>
                                );
                            })}
                        </Menu>
                        <Button id="demo-positioned-button7" className={'toolbar-text'} onClick={handleClickSystemInfo}>
                            {props.home.systemInfoLabel}
                        </Button>
                        <Button id="demo-positioned-button8" className={'toolbar-text'} onClick={handleClickNTD as any}>
                            {props.home.ntdLabel}
                        </Button>
                    </Box>
                    <Box
                        sx={{
                            flexGrow: 1,
                            minWidth: '80px',
                            maxWidth: '160px',
                            justifyContent: 'space-around',
                            display: 'flex',
                        }}
                    >
                        <IconButton data-testid="profile-menu-button" onClick={handleOpenUserMenu} sx={{ p: 0 }}>
                            {isAuthenticated ? (
                                <Avatar {...stringAvatar(user?.fullName || user?.username || '')} />
                            ) : (
                                <Avatar />
                            )}
                        </IconButton>
                        <Menu
                            sx={{ mt: '45px' }}
                            data-testid="profile-menu"
                            className={'menu-container'}
                            style={{ marginTop: '52px' }}
                            id="menu-appbar"
                            anchorEl={anchorElUser}
                            anchorOrigin={{
                                vertical: 'top',
                                horizontal: 'right',
                            }}
                            keepMounted
                            transformOrigin={{
                                vertical: 'top',
                                horizontal: 'right',
                            }}
                            open={Boolean(anchorElUser)}
                            onClose={handleCloseUserMenu}
                        >
                            {isAuthenticated
                                ? Object.keys(props.userProfile.logedButtons).map((key) => {
                                      const button = props.userProfile.logedButtons[key];
                                      return (
                                          <MenuItem
                                              className={'menu-item'}
                                              data-testid={`profile-button-${key}`}
                                              key={'userProfile-' + key}
                                              onClick={(event) => handleClickUserButton(event, 'logedButtons', key)}
                                          >
                                              <Typography sx={{ textAlign: 'center' }}>{button.label}</Typography>
                                          </MenuItem>
                                      );
                                  })
                                : Object.keys(props.userProfile.notLogedButtons).map((key) => {
                                      const button = props.userProfile.notLogedButtons[key];
                                      return (
                                          <MenuItem
                                              className={'menu-item'}
                                              data-testid={`profile-button-${key}`}
                                              key={'userProfile' + key}
                                              onClick={(event) => handleClickUserButton(event, 'notLogedButtons', key)}
                                          >
                                              <Typography sx={{ textAlign: 'center' }}>{button.label}</Typography>
                                          </MenuItem>
                                      );
                                  })}
                        </Menu>
                        <Tooltip title={props.home.feedbackLabel}>
                            <Button
                                data-testid="feedback-menu-button"
                                style={{ minWidth: '36px', width: '36px' }}
                                onClick={handleClickFeedbackButton}
                            >
                                <MailOutlineIcon sx={{ color: 'white' }} />
                            </Button>
                        </Tooltip>
                        <Tooltip title={props.home.downloadDocumentButton.label}>
                            <IconButton className={'grouped-button'} onClick={handleClickDownloadDocument}>
                                <img src={UrlHelper.getUrlPath(props.home.downloadDocumentButton.iconUrl as IUrlInfo, window.configUrl)} />
                            </IconButton>
                        </Tooltip>
                        <Button
                            id="language-selector-button"
                            className={'toolbar-text'}
                            aria-haspopup="true"
                            style={{ color: 'white', minWidth: '36px' }}
                            aria-controls={openLanguage ? 'language-selector-menu' : undefined}
                            aria-expanded={openLanguage ? 'true' : undefined}
                            onClick={handleLanguage}
                            >
                            {props.home.languageLabel}
                        </Button>
                        <Menu
                            id="language-selector-menu"
                            className={'menu-container'}
                            anchorEl={anchorElLanguage}
                            open={openLanguage}
                            onClose={handleCloseLanguage}
                            style={{ marginTop: '49px' }}
                            anchorOrigin={{
                                vertical: 'top',
                                horizontal: 'left',
                            }}
                            transformOrigin={{
                                vertical: 'top',
                                horizontal: 'left',
                            }}
                        >
                            {Object.keys(props.home.language).map((key) => {
                                return (
                                    <MenuItem
                                        key={'language-' + key}
                                        className={'menu-item'}
                                        onClick={(event) => handleClickLanguage(event, key)}
                                    >
                                        <ListItemText className={'menu-text'}>
                                            {props.home.language[key]}
                                        </ListItemText>
                                    </MenuItem>
                                );
                            })}
                        </Menu>
                    </Box>
                </Toolbar>
            </Container>
            <Dialog
                className={'systemInfoDialog'}
                open={openDialog}
                onClose={handleCloseDialog}
                style={{ overflowY: 'hidden' }}
            >
                <AppBar sx={{ position: 'relative' }}>
                    <Toolbar className={'system-info-header'}>
                        <Typography>{props.home.systemInfoLabel}</Typography>
                        <IconButton edge="start" color="inherit" onClick={handleCloseDialog} aria-label="close">
                            <CloseIcon />
                        </IconButton>
                    </Toolbar>
                </AppBar>
                {parse(systemInfoText)}
            </Dialog>
            <Dialog
                className={'systemInfoDialog'}
                open={openDialogSession}
                onClose={handleCloseDialogSession}
                style={{ overflowY: 'hidden' }}
            >
                <AppBar sx={{ position: 'relative' }}>
                    <Toolbar className={'system-info-header'}>
                        <Typography>{props.home.sessionDialogTitle}</Typography>
                        <IconButton edge="start" color="inherit" onClick={handleCloseDialogSession} aria-label="close">
                            <CloseIcon />
                        </IconButton>
                    </Toolbar>
                </AppBar>
                <Box
                    className={'content-panel'}
                    sx={{ minWidth: '440px', gap: '16px', display: 'flex', flexDirection: 'column' }}
                >
                    <Typography className="text">{props.home.sessionDialogLabel}</Typography>
                    <Button
                        className="submit-button"
                        variant="contained"
                        onClick={() => {
                            ActionsController.trigger({
                                activity: 'buttonClicked',
                                buttonPath: 'panels/userProfile/notLogedButtons/loginButton',
                            });
                        }}
                    >
                        {props.home.loginButtonLabel}
                    </Button>
                </Box>
            </Dialog>
        </AppBar>
    );
};

export default BlueHeader;
