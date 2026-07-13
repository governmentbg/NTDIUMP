import * as React from 'react';
import { useState, useEffect } from 'react';
import axios from 'axios';
import {
    IAppConfig,
    IButtonInfo,
    IUrlInfo,
} from '../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/Base/interfaces/reducers/IAppConfig';
import { Box, Grid, Typography} from '@mui/material'
import UrlHelper from '../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/Base/helpers/UrlHelper';
import { IconButton } from '@mui/material';
import ActionsController from '../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/ActionsController/ActionsController';
import { appConfig } from '../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/Base/configs/appConfig';
import EventsManager from '../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/ActionsController/EventsManager';
import CloseIcon from '@mui/icons-material/Close';

interface Props {
    panelKey: string;
}
export interface IContentPanelConfig {
    title: string;
    url: IUrlInfo;
    closeButton: IButtonInfo;
}

export const ContentInfoPanel = (props: Props) => {
    const [externalHTMLContent, setEexternalHTMLContent] = useState('');
    const [configuration, setConfiguration] = useState<IContentPanelConfig>();

    useEffect(() => {
        EventsManager.on('setContentPanel', (payload) => {
            if (payload) {
                setConfiguration({ ...(appConfig.views.panels.contentPanel[payload] as any) });
            }
        });
    }, []);
    useEffect(() => {
        if (configuration) {
            const url = UrlHelper.getUrlPath(configuration.url, window.configUrl);
            axios
                .get(url)
                .then((res) => {
                    setEexternalHTMLContent(res.data);
                })
                .catch((err) => {
                    console.error(err);
                });
        }
    }, [configuration]);
    const handleCloseButton = () => {
        ActionsController.trigger({
            activity: 'buttonClicked',
            buttonPath: `panels/${props.panelKey}/closeButton`,
        });
    };
    return (
        <Box className={'content-panel'} style={{ height: '100%', padding: '0', maxWidth: '100%',  margin: '0', maxHeight: '100%' }}>
             {configuration?<Grid style={{ backgroundColor: '#015b94', width:' 100%', display: 'flex', alignItems:'center', flex: 1 }} className={'system-info-header'}>
                <Typography component={'p'} textAlign={'center'} style={{ color: 'white' }} >
                   {configuration?.title}
                </Typography>
                    <IconButton  data-testid={`iconButton-close`} style={{ position: 'absolute', top: '5px', right: '5px'}} onClick={handleCloseButton}>
                        <CloseIcon style={{ color: 'white' }}/>
                    </IconButton>
            </Grid>
            :null}
            <div style={{ display: 'flex', width: '100%' }} dangerouslySetInnerHTML={{ __html: externalHTMLContent }} />
        </Box>
    );
};
