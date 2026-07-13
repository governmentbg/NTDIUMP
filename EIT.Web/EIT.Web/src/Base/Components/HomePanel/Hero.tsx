import React, { useEffect, useState } from 'react';
import { Box, Typography } from '@mui/material';
import { set } from 'date-fns';

interface HeroProps {
    videoSrc: string;
    arrowSrc: string;
    title: string;
    subtitle: string;
    hidden: boolean;
}

const Hero: React.FC<HeroProps> = ({ videoSrc, title, subtitle, hidden }) => {
    const [hiddenLocal, setHiddenLocal] = useState(false);
    useEffect(() => {
      setHiddenLocal(hidden);
    }, [hidden]);
    return (
        <Box
            sx={{
                position: 'relative',
                width: '100%',
                height: '98vh',
                overflow: 'hidden',
                transition: 'opacity 0.6s ease, transform 0.6s ease',
                opacity: hiddenLocal ? 0 : 1,
                transform: hiddenLocal ? 'translateY(-40px)' : 'translateY(0)',
                pointerEvents: hiddenLocal ? 'none' : 'auto',
            }}
        >
            {/* Background Video */}
            <Box
                component="video"
                src={videoSrc}
                autoPlay
                loop
                muted
                playsInline
                sx={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover',
                    zIndex: -1,
                }}
            />

            {/* Overlay Content */}
            <Box
                sx={{
                    position: 'absolute',
                    top: '50%',
                    left: '50%',
                    transform: 'translate(-50%, -50%)',
                    textAlign: 'center',
                    color: '#fff',
                }}
            >
                <Typography variant="h2" sx={{ fontWeight: 700, textShadow: '0 0 10px rgba(0,0,0,0.6)' }}>
                    {title}
                </Typography>
                <Typography variant="h5" sx={{ mt: 2, textShadow: '0 0 10px rgba(0,0,0,0.6)' }}>
                    {subtitle}
                </Typography>
                  <Box className="arrow-container">
                    <Box className="arrow-down"/>
                </Box>
            </Box>
        </Box>
    );
};

export default Hero;
