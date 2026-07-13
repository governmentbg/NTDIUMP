import { Paper, Avatar, Box, Typography } from "@mui/material";
import React from "react";

interface InfoCardProps {
    icon: any;
    title: string;
    content: React.ReactNode;
}

const InfoCard = ({ icon, title, content }: InfoCardProps) => (
    <Paper variant="outlined" sx={{ padding: '4px 12px', position: 'relative',backgroundColor: '#FCFCFC', borderRadius: 2, width: '100%', height: '100%', borderColor: '#015B94' }}>
        <Box mt={1}>
             {icon}
            <Typography fontWeight="bold" style={{ padding: 2, marginLeft: 32,fontSize: '13px', color: '#666666' }} gutterBottom>
             {title}
            </Typography>
            {content}
        </Box>
    </Paper>
);

export default InfoCard;