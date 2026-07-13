

import { Paper, Avatar, Box, Typography } from "@mui/material";
import React from "react";

interface InfoCardProps {
    icon: string;
    title: string;
    content: React.ReactNode;
}

const InfoCard = ({ icon, title, content }: InfoCardProps) => (
    <Paper variant="outlined" sx={{ padding: '0px 12px', position: 'relative', borderRadius: 2, width: '100%', height: '100%', borderColor: '#015B94' }}>
        <Avatar
            src={icon}
            sx={{
                position: 'absolute',
                top: -20,
                left: -20,
                width: 60,
                height: 60,
                bgcolor: 'transparent',
            }}
        />
        <Box mt={4}>
            <Typography variant="h6" fontWeight="bold" gutterBottom>
                {title}
            </Typography>
            {content}
        </Box>
    </Paper>
);

export default InfoCard;