

import { Card, CardMedia, CardHeader, CardContent, Box, Typography } from "@mui/material";
import React from "react";
import UrlHelper from "../../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/Base/helpers/UrlHelper";
import { IUrlInfo } from "../../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/Base/interfaces/reducers/IAppConfig";
import { appConfig } from "../../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/Base/configs/appConfig";

interface InfoCardProps {
    title?: string;
    body?: any;
    date?: string;
}

const NewsCard = ({ date, title, body }: InfoCardProps) => (
    <Card className={'news-item'}>
        <CardContent className={'news-content'}>
            <Typography className={'news-title'}>
                {title}
            </Typography>
            {body}
            <Typography className={'news-subtitle'}>
                {date}
            </Typography>
        </CardContent>
    </Card>
);

export default NewsCard;