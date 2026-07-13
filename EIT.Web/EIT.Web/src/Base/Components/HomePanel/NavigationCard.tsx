import { Paper, Box, Button, Typography } from "@mui/material";
import React from "react";

interface NavigationCard {
    title: string;
    bgColor: string;
    hoverColor: string;
    img: string
    count?: number;
}

const NavigationCard = ({ title, count, bgColor, hoverColor, img }: NavigationCard) => (
    <Paper
        elevation={3}
        sx={{
            display: 'flex',
            width: 325,
            height: 200,
            overflow: 'hidden'
        }}
    >
        <Box
            sx={{
                width: '20%',
                backgroundImage: `url(${img})`,
                backgroundSize: 'cover',
            }}
        />
        <Button
            sx={{ p: 2, bgcolor: bgColor, color: 'white', width: '80%', '&:hover': { bgcolor: hoverColor}, borderRadius: '0px' }}
            style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-evenly',  paddingTop: count ? "45px" : "16px", alignItems: 'flex-start' }}
        >
            <Typography fontSize="12px" textAlign="left">
                {title}
            </Typography>
            {count && (
                <Typography fontSize="12px" textAlign="right" alignSelf="end">
                    Брой дейности: {count}
                </Typography>
            )}
        </Button>
    </Paper>
);

export default NavigationCard;