

import { Card, CardMedia, CardHeader, CardContent, Box, Typography } from "@mui/material";
import React from "react";
import { IUrlInfo } from "../../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/Base/interfaces/reducers/IAppConfig";
import UrlHelper from "../../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/Base/helpers/UrlHelper";

interface InfoCardProps {
        iconUrl: IUrlInfo;
        title?: string;
        subtitle?: string;
        onClick?: () => void;
}
const InfoCardSmall = ({ iconUrl, title, subtitle, onClick }: InfoCardProps) => (
    <Card className={onClick? 'info-card-small info-card-pointer' : 'info-card-small' }  onClick={() => { onClick && onClick(); }}>
        <CardMedia className={'card-media'}>
            <img className={'card-img-full'} src={UrlHelper.getUrlPath(iconUrl, window.configUrl)} />
        </CardMedia>
        <CardContent className={'card-content'}>
            <Typography className={'content-header'}>
                {title}
            </Typography>
            {subtitle?
            <Typography className={'content-subheader'}>
                {subtitle}
            </Typography> : null}
            
        </CardContent>
    </Card>
);

export default InfoCardSmall;