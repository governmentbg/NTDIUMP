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
import UrlHelper from '../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/Base/helpers/UrlHelper';
import parse from 'html-react-parser';
import { Dialog } from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import ActionsController from '../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/ActionsController/ActionsController';
import { IServicesConfig } from '../Service/IServicesConfig';
import axios from 'axios';
import { IBroadbandPanelConfig } from '../Broadband/BroadbandPanel';
import MailOutlineIcon from '@mui/icons-material/MailOutline';
import { IHomeData } from './HomeTabBlue';
import EventsManager from '../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/ActionsController/EventsManager';
import { useAuth } from '../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/Context/AuthContext';

export interface IGISData {
    title: string;
    tools:{ [key: string]: IButtonInfo }
    basemaps:{ [key: string]: IButtonInfo }
    import:{ [key: string]: IButtonInfo }
    search:{ [key: string]: IButtonInfo }
    export:{ [key: string]: IButtonInfo }
}
export interface IUsersTabData { 
    title: string,
	searchLabel: string,
    mapGroupId: string,
    operationalLayerId: string,
    layerId: string,
    organizations: {
       createButton: IButtonInfo
       allButton: IButtonInfo
       editButton: IButtonInfo
    },
    users: {
       allButton: IButtonInfo
       searchButton: IButtonInfo
    }
}
export interface IRegisterData { 
    mapGroupId: string,
    operationalLayerId: string,
    layerId: string,
    label: string,
    iconUrl: IUrlInfo,
    description: string,
    buttonlabel: string,
    buttons: { [key:string]: IButtonInfo }
}
interface IOpenData {
    title: string;
    buttons: {
        [key:string]: IButtonInfo
    }
}
export interface HeaderMobileProps {
    profile: { items: { [key: string]: IButtonInfo }, defaultItems: string[]};
    registers: { [key: string]: IRegisterData };
    services: IServicesConfig;
    users: IUsersTabData;
    userProfile: IUserProfile;
    systemInfoTab: any;
    broadbandPanel: IBroadbandPanelConfig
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


type Props =   HeaderMobileProps;
const BlueHeaderMobile: React.FunctionComponent<Props> = (props: Props) => {
    const [open, setOpen] = React.useState(false);
    const [openDialog, setOpenDialog] = React.useState(false);
    const [openDialogSession, setOpenDialogSession] = React.useState(false);
    const [systemInfoText, setSystemInfoText] = React.useState('');
    const [anchorElLanguage, setAnchorElLanguage] = React.useState<null | HTMLElement>(null);
    const openLanguage = Boolean(anchorElLanguage);
    const { user } = useAuth();
    React.useEffect(() => {
        EventsManager.on('sessionExpired', () => {
            setOpenDialogSession(true);
        });
    }, [])
    
    const handleLanguage = (event: React.MouseEvent<HTMLElement>) => {
        setAnchorElLanguage(event.currentTarget);
    };
    
         const handleClickLanguage = (event: React.MouseEvent<HTMLLIElement, MouseEvent>, key: string) => {
            window.setCookie('eit-lang', key, 365);
            setAnchorElLanguage(null);
            location.reload();
        };
        
    const handleCloseLanguage= () => {
        setAnchorElLanguage(null);
    };
    const toggleDrawer = (newOpen: boolean) => () => {
        setOpen(newOpen);
    };

    const handleClickSystemInfo = () => {
        if (!systemInfoText)
            axios.get(UrlHelper.getUrlPath(props.systemInfoTab['infoUrl'] as IUrlInfo, window.configUrl)).then((response) => {
                setSystemInfoText(response.data);
                setOpenDialog(true);
            });
        else {
            setOpenDialog(true);
        }
    }
    const handleCloseDialog = () => {
        setOpenDialog(false);
    };
    const handleClickFeedbackButton = (event: React.MouseEvent<any>) => {
        ActionsController.trigger({
            activity: 'buttonClicked',
            buttonPath: `panels/openCreateFeedbackPanelMobile`,
        });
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
            buttonPath: `panels/servicesTabMobile/${key}`,
        });
        if (props.setSelectedPanel) {
            props.setSelectedPanel(event, '2');
        }
    };
     const handleClickBroadband = (event: React.MouseEvent<HTMLLIElement, MouseEvent>, key: string) => {
        ActionsController.trigger({
            activity: 'buttonClicked',
            buttonPath: `panels/broadbandPanelMobile/${key}`,
        });
        if (props.setSelectedPanel) {
            props.setSelectedPanel(event, '2');
        }
    };
  
    const handleClickOpenData = (event: React.MouseEvent<HTMLLIElement, MouseEvent>, key: string) => {
        ActionsController.trigger({
            activity: 'buttonClicked',
            buttonPath: `panels/openDataTabMobile/${key}`,
        }, { });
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
    const DrawerList = (
        <Box className={'side-menu-container'} onClick={toggleDrawer(false)}>
            <List subheader={
                <ListSubheader className={'group-title'} component="p">
                    {props.home.registersLabel}
                </ListSubheader>
            }>
                {Object.keys(props.registers).map((key) => {
                    const register = props.registers[key];
                    return (
                        <ListItem className={'group-item'} key={key} disablePadding>
                            <ListItemButton
                                onClick={(event) => handleClickRegistersMobile(event as any, key)}
                            >
                                <ListItemText className={'item-text'} primary={register.label} />
                            </ListItemButton>
                        </ListItem>
                    );
                })}
            </List>
            <List subheader={
                <ListSubheader className={'group-title'} component="p">
                    {props.home.servicesLabel}
                </ListSubheader>
            }>
                <ListItem className={'group-item'}  disablePadding>
                    <ListItemButton
                        onClick={(event) => {
                            handleClickServices(event as any, 'service3');
                        }}
                    >
                        <ListItemText className={'item-text'} primary={props.services['service3'].title} />
                    </ListItemButton>
                </ListItem>
                <ListItem className={'group-item'}  disablePadding>
                    <ListItemButton
                        onClick={(event) => {
                            handleClickServices(event as any, 'service4');
                        }}
                    >
                        <ListItemText className={'item-text'} primary={props.services['service4'].title} />
                    </ListItemButton>
                </ListItem>
            </List>
            <List subheader={
                <ListSubheader className={'group-title'} component="p">
                    {props.broadbandPanel.title}
                </ListSubheader>
            }>
                {Object.keys(props.broadbandPanel.publicButtons).map((key) =>  {
                    const btn = props.broadbandPanel.publicButtons[key];
                    return (
                        <ListItem className={'group-item'} key={key} disablePadding>
                            <ListItemButton
                                onClick={(event) => handleClickBroadband(event as any, key)}
                            >
                                <ListItemText className={'item-text'} primary={btn.label} />
                            </ListItemButton>
                        </ListItem>
                    );
                })}
            </List> 
            <List subheader={
                <ListSubheader  className={'group-title'} component="p">
                    {props.openData.title}
                </ListSubheader>
            }>
                {Object.keys(props.openData.buttons).map((key) =>  {
                    const btn = props.openData.buttons[key];
                    return (
                        <ListItem className={'group-item'} key={key} disablePadding>
                            <ListItemButton
                                onClick={(event) => handleClickOpenData(event as any, key)}
                            >
                                <ListItemText className={'item-text'} primary={btn.label} />
                            </ListItemButton>
                        </ListItem>
                    );
                })}
            </List>
             <List>
                <ListItem className={'group-title'} disablePadding>
                    <ListItemButton
                        onClick={handleClickSystemInfo}
                    >
                        <ListItemText className={'item-text'} primary= {props.home.systemInfoLabel} />
                    </ListItemButton>
                </ListItem>
                 <ListItem className={'group-title'} disablePadding>
                    <ListItemButton
                        onClick={(event) => handleClickNTD(event as any, 'ntd')}
                    >
                        <ListItemText className={'item-text'}primary= {props.home.ntdLabel} />
                    </ListItemButton>
                </ListItem>
            </List>
        </Box>
    );
    return (
        <AppBar position="static" elevation={1} style={{ zIndex: 5 }} >
            <Box className={'header-container'}style={{ flexDirection: 'column'}}>
                 <img
                    alt=''
                    src={UrlHelper.getUrlPath(props.home.centerIconUrl, window.configUrl)}
                    style={{maxHeight: '56px', flex: 0}}
                />
                <Typography className={'header-text'} style={{ fontSize: '1rem'}}>
                    {props.home.headerTitle}
                </Typography>
            </Box>
            <Container className={'toolbar-container'}>
                <Toolbar disableGutters>
                    <Box sx={{ flexGrow: 1, display: 'flex', justifyContent: 'start', gap: '16px', alignItems: 'center', flexDirection: 'row' }}>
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
                   <Box sx={{ flexGrow: 0,
                            minWidth: '80px',
                            maxWidth: '100px',
                            justifyContent: 'space-around',
                            display: 'flex',
                        }}>
                        <Tooltip title={props.home.feedbackLabel}>
                            <Button
                                data-testid="feedback-menu-button"
                                onClick={handleClickFeedbackButton} >
                                <MailOutlineIcon sx={{ color: 'white' }} />
                            </Button>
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
                        <Typography >
                            {props.home.systemInfoLabel}
                        </Typography>
                         <IconButton
                            edge="start"
                            color="inherit"
                            onClick={handleCloseDialog}
                            aria-label="close"
                        >
                            <CloseIcon />
                        </IconButton>
                    </Toolbar>
                </AppBar>
                {parse(systemInfoText)}
            </Dialog>
             
        </AppBar>
    );
};


export default BlueHeaderMobile;
