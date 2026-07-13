import { IconButton, Grid, Typography } from '@mui/material';
import React from 'react';
import ActionsController from '../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/ActionsController/ActionsController';
import {
    IUrlInfo,
    SourceActivityEnumNEW,
} from '../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/Base/interfaces/reducers/IAppConfig';
import UrlHelper from '../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/Base/helpers/UrlHelper';

interface OwnProps {
    mapDraw: any;
    buttonPath: string;
}

type Props = OwnProps;

const MapDrawTab = (props: Props) => {
    const handleClick = (event: React.MouseEvent<HTMLButtonElement>, key: string) => {
        ActionsController.trigger({
            activity: SourceActivityEnumNEW.BUTTON_CLICK,
            buttonPath: `${props.buttonPath}/${key}`
        });
    };
    return (
        <Grid className={'group-container'}>
            {Object.keys(props.mapDraw.buttons).map((key) => {
                const button = props.mapDraw.buttons[key];
                const iconUrl = UrlHelper.getUrlPath(button.iconUrl as IUrlInfo, window.configUrl);
                return (
                    <IconButton
                        key={key}
                        data-testid={`iconButton-${key}`}
                        className={'grouped-button'}
                        onClick={(event) => {
                            handleClick(event, key);
                        }}
                        title={button.label}
                    >
                        {<img src={iconUrl} />}
                    </IconButton>
                );
            })}
        </Grid>
    );
};

export default MapDrawTab;
