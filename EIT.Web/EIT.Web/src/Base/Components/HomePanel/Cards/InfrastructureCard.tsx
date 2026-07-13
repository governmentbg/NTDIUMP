

import { Card, CardMedia, CardContent, Box, Typography } from "@mui/material";
import React from "react";
import { IStatData } from "../HomePanelBlue";
interface InfoCardProps {
    statisticsData: IStatData;
    title: string;
    objectLabel: string;
    objectsLabel: string;
    lengthLabel: string;
    labels: { [key:string]: string};
}
//   {infrastrCardItem(statisticsData, "commnet")}
//                                             {infrastrCardItem("comm")}
//                                             {infrastrCardItem("electric")}
//                                             {infrastrCardItem("railroad")}

const InfrastructureCard = ({ title, objectLabel, objectsLabel, lengthLabel, labels, statisticsData }: InfoCardProps) => {
    const infrastrCardItem = (statisticsData: IStatData, key: keyof IStatData) => {
        const count = statisticsData[key]?.total_count || 0;
        const countUnit = count === 1 ? objectLabel: objectsLabel;
        const length = Math.ceil(statisticsData[key]?.total_length || 0);
        return `${count} ${countUnit} и ${length} ${lengthLabel}`
    };
    
    return (
        <Card className={'infrastructure-card'}>
            <CardMedia className={'card-media'}>
                <Typography className={'infrastructure-title'}>
                    {title}
                </Typography>
            </CardMedia>
            <CardContent className={'card-content'}>
                <Box className={'infrastructure-content light'}>
                    <Typography className={'infrastructure-content-title'}>
                        {infrastrCardItem(statisticsData, "commnet")}
                    </Typography>
                    <Typography className={'infrastructure-content-subtitle'}>
                        {labels.commnet}
                    </Typography>
                </Box>
                <Box  className={'infrastructure-content dark'}>
                    <Typography className={'infrastructure-content-title'}>
                       {infrastrCardItem(statisticsData, "comm")}
                    </Typography>
                    <Typography className={'infrastructure-content-subtitle'}>
                        {labels.comm}
                    </Typography>
                </Box>
                <Box className={'infrastructure-content light'}>
                    <Typography className={'infrastructure-content-title'}>
                        {infrastrCardItem(statisticsData, "electric")}
                    </Typography>
                    <Typography className={'infrastructure-content-subtitle'}>
                         {labels.electric}
                    </Typography>
                </Box>
                <Box  className={'infrastructure-content dark'} style={{ height: '98px'}}>
                    <Typography className={'infrastructure-content-title'}>
                       {infrastrCardItem(statisticsData, "railroad")}
                    </Typography>
                    <Typography className={'infrastructure-content-subtitle'}>
                         {labels.railroad}
                    </Typography>
                </Box>
            </CardContent>
        </Card>
    );
}

export default InfrastructureCard;