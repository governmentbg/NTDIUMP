import React from 'react';
import {
  
    Typography,
    Grid,
    Box,
    IconButton, Link
} from '@mui/material';
import ActionsController from '../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/ActionsController/ActionsController';
import UrlHelper from '../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/Base/helpers/UrlHelper';
import { IButtonInfo, IUrlInfo } from '../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/Base/interfaces/reducers/IAppConfig';

interface OwnProps {
    config: IOpenDataConfig;
    panelKey: string
}

interface IOpenDataConfig  {
    title: string,
    description: string,
    openData: [{
        title: string;
        url: string;
    }]
    buttons: {
        close: IButtonInfo
    }
}

type Props = OwnProps;
const OpenDataPanel = ({config, panelKey} : Props) => {
    const handleCloseButton = () => {
        ActionsController.trigger({
            activity: 'buttonClicked',
            buttonPath: `panels/${panelKey}/close`,
        });
    };
    return (
         <Box className={'content-panel'}>
            <Grid container spacing={2}>
                <Grid item xs={12} style={{ textAlign: 'center', position: 'relative', paddingBottom: '15px' }}>
                    <Typography className={'panel-title'}>{config.title}</Typography>
                    <IconButton
                        style={{ position: 'absolute', top: '0px', right: '0px', marginTop: '8px' }}
                        onClick={handleCloseButton}>
                        <img
                            style={{ height: '25px' }}
                            src={UrlHelper.getUrlPath(config.buttons.close.iconUrl as IUrlInfo, window.configUrl)}
                        />
                    </IconButton>
                </Grid>
                <Grid item xs={12}>
                    <Typography className={'text'}>{config.description}</Typography>
                </Grid>
                {config.openData.map(odObject=>
                    <Grid container item xs={12}>
                        <Grid item xs={12}>
                            <Typography className={'text'}>{odObject.title}</Typography>
                        </Grid>
                        <Grid item xs={12}>
                            <Link className={'link'} style={{ wordWrap: 'break-word', display: 'block'}} href={odObject.url} target="_blank" >{odObject.url}</Link>
                        </Grid>
                    </Grid>
                )}
            </Grid>
        </Box>
    );
};

export default OpenDataPanel;
