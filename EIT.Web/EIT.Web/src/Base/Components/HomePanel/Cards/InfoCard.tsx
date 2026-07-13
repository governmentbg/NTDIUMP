

import { Card, CardMedia, CardHeader, CardContent, Box, Typography } from "@mui/material";
import React from "react";
import UrlHelper from "../../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/Base/helpers/UrlHelper";
import { IUrlInfo } from "../../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/Base/interfaces/reducers/IAppConfig";
import { appConfig } from "../../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/Base/configs/appConfig";
import { IStatData } from "../HomePanelBlue";

interface InfoCardProps {
    iconUrl: IUrlInfo;
    title?: string;
    subtitle?: string;
    count?: number | string;
    onClick?: () => void;
}

const InfoCard = ({ iconUrl, title, subtitle, count, onClick }: InfoCardProps) => (
    <Card className={onClick? 'info-card info-card-pointer' : 'info-card'} onClick={() => { onClick && onClick(); }}>
        <CardMedia className={'card-media'}>
            <img className={'card-img-half'} src={UrlHelper.getUrlPath(iconUrl, window.configUrl)} />
            <Typography className={'text-h3'}> {count} </Typography>
        </CardMedia>
        <CardContent className={'card-content'}>
            <Typography className={'content-header'}>
                {title}
            </Typography>
             <Typography className={'content-subheader'}>
                {subtitle}
            </Typography>
        </CardContent>
    </Card>
);

export default InfoCard;