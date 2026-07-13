

import { Card, CardMedia, CardHeader, CardContent, Box, Typography } from "@mui/material";
import React from "react";

interface InfoCardProps {
    title: string;
    label1: string;
    value1: string;
    label2: string;
    value2: string;
    label3: string;
    value3: string;
    label4: string;
    value4: string;
    label5: string;
    value5: string;
}
interface IProps {
    infoCard: InfoCardProps;
}
const ContactsCard = ({ infoCard }: IProps) => (
    <Card className={'contacts-card'}>
        <CardMedia className={'card-media'}>
            <Typography className={'contacts-title'}>
                {infoCard.title}
            </Typography>
        </CardMedia>
        <CardContent className={'card-content'}>
            <Typography className={'contacts-content-title'}>
                <span style={{ fontWeight: 'bold' }}>{infoCard.label1}</span><br/><span style={{ fontWeight: 'bold' }}>{infoCard.value1}</span>
            </Typography>
            <Typography className={'contacts-content-title'}>
                <span style={{ fontWeight: 'bold' }}>{infoCard.label2}</span>{infoCard.value2}
            </Typography>
            <Typography className={'contacts-content-title'}>
                 <span style={{ fontWeight: 'bold' }}>{infoCard.label3}</span> {infoCard.value3}
            </Typography>
            <Typography className={'contacts-content-title'}>
                <span style={{ fontWeight: 'bold' }}>{infoCard.label4}</span> {infoCard.value4}
            </Typography>
            <Typography className={'contacts-content-title'}>
                <span style={{ fontWeight: 'bold', width: '100%' }}>{infoCard.label5}</span><br/> {infoCard.value5}
            </Typography>
        </CardContent>
    </Card>
);

export default ContactsCard;