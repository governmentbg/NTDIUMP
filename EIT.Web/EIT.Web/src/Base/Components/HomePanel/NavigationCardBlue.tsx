import { Paper, Box, Button, Typography } from "@mui/material";
import React from "react";
import parse from "html-react-parser";


interface NavigationCard {
    title: string;
    bgColor: string;
    hoverColor: string;
    icon: any;
    count?: number;
}

const NavigationCard = ({ title, count, bgColor, hoverColor, icon }: NavigationCard) => (
    <Paper
        elevation={3}
        sx={{
            display: 'flex',
            width: 325,
            height: 140,
            overflow: 'hidden',
            backgroundColor: bgColor,
        }}
    >
        <Box
            alignContent={'center'}
            sx={{
                backgroundColor: bgColor,
            }}
        >   
        {icon}
        </Box>
        <Button
            sx={{ p: 2, bgcolor: bgColor, color: 'white', width: '80%', '&:hover': { bgcolor: hoverColor}, borderRadius: '0px' }}
            style={{textAlign:'start', justifyContent:'space-evenly', textTransform: 'none', display: 'flex', flexDirection: 'column', paddingTop: "16px" }}
        >
            <Typography fontSize="12px" textAlign="left">
                {parse(title)}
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