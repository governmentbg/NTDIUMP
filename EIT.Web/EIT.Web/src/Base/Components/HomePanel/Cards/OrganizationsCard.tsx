import React from "react";
import { Card, CardMedia, CardContent, Box, Typography } from "@mui/material";
import { IStatData } from "../HomePanelBlue";

interface InfoCardProps {
    statisticsData: IStatData;
    labels: { [key:string]: string};
}

const OrganizationsCard = ({ statisticsData, labels }: InfoCardProps) => (
    <Card className={'organizations-card'}>
        <CardMedia className={'card-media'}>
            <Typography className={'organizations-title'}>
                {statisticsData.organizations.total_count}
            </Typography>
          
            <Typography className={'organizations-subtitle'}>
                {labels.organizations}
            </Typography>
        </CardMedia>
        <CardContent className={'card-content'}>
            <Box className={'organizations-content light'}>
                <Box className={'organizations-content-item'}>
                     <Typography className={'organizations-content-title'}>
                       {statisticsData.operators.total_count}
                    </Typography>
                    <Typography className={'organizations-content-subtitle'}>
                         {labels.operators}
                    </Typography>
                </Box>
                <Box className={'organizations-content-item'}>
                     <Typography className={'organizations-content-title'}>
                        {statisticsData.municipalities.total_count}
                    </Typography>
                    <Typography className={'organizations-content-subtitle'}>
                       {labels.municipalities}
                    </Typography>
                </Box>
            </Box>
             <Box  className={'organizations-content dark'}>
                <Box className={'organizations-content-item'}>
                     <Typography className={'organizations-content-title'}>
                        {statisticsData.regulators.total_count}
                    </Typography>
                    <Typography className={'organizations-content-subtitle'}>
                        {labels.regulators}
                    </Typography>
                </Box>
                <Box className={'organizations-content-item'}>
                     <Typography className={'organizations-content-title'}>
                        {statisticsData.others.total_count}
                    </Typography>
                    <Typography className={'organizations-content-subtitle'}>
                         {labels.others}
                    </Typography>
                </Box>
            </Box>
        </CardContent>
    </Card>
);

export default OrganizationsCard;