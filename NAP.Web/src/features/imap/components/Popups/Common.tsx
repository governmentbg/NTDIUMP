"use client"


import React, { CSSProperties } from "react";
import { IconButton, Grid, Tooltip } from "@mui/material";
import Image from "next/image";
import { mainImageDivSx, navButtonMobileSx, navButtonSx, UI_COLOURS, zoneFallbackImgCss } from "@/features/imap";
import { basePath } from "@/shared/utils";

export const ZoomToButton: React.FC<{ isMobile: boolean, title: string, onClick: () => void }> = ({ isMobile, title, onClick }) => {
    return (
        <IconButton sx={isMobile ? navButtonMobileSx : navButtonSx} title={title} onClick={onClick}>
            <Image
                src={`${basePath}/esri/custom/zoom.svg`}
                alt="Zoom"
                width={isMobile ? 28 : 24}
                height={isMobile ? 28 : 24}
            />
        </IconButton>
    )
};

export const RouteStartButton: React.FC<{ isMobile: boolean, title: string, onClick: () => void }> = ({ isMobile, title, onClick }) => {
    return (
        <IconButton sx={isMobile ? navButtonMobileSx : navButtonSx} title={title} onClick={onClick}>
            <Image
                src={`${basePath}/esri/custom/start.svg`}
                alt="Start"
                width={isMobile ? 28 : 24}
                height={isMobile ? 28 : 24}
            />
        </IconButton>
    )
};

export const RouteEndButton: React.FC<{ isMobile: boolean, title: string, onClick: () => void }> = ({ isMobile, title, onClick }) => {
    return (
        <IconButton sx={isMobile ? navButtonMobileSx : navButtonSx} title={title} onClick={onClick}>
            <Image
                src={`${basePath}/esri/custom/destination.svg`}
                alt="Destination"
                width={isMobile ? 28 : 24}
                height={isMobile ? 28 : 24}
            />
        </IconButton>
    )
};

export const MainImage: React.FC<{ src: string, alt: string, imgStyle?: CSSProperties }> = ({ src, alt, imgStyle }) => {
    return (
        <Grid sx={mainImageDivSx}>
            <Image src={`${basePath}${src}`} alt={alt} height={40} width={40} style={imgStyle ? { ...imgStyle } : { objectFit: "fill" }} />
        </Grid>
    )
};

export const MainImageZone: React.FC<{ src: string, alt: string }> = ({ src, alt }) => {
    return (
        <Grid sx={{ ...mainImageDivSx, backgroundColor: "unset" }}>
            {src
                ? <Image width={"60"} height={"60"} style={{ objectFit: "fill" }} alt={alt} src={`${basePath}${src}`} />
                : <Image width={"60"} height={"60"} style={zoneFallbackImgCss} alt={alt} src={`${basePath}/esri/custom/parking_blue.svg`} />
            }
        </Grid>
    )
};

export const IconTooltip: React.FC<{ children: React.ReactNode, title: string, offset?: number[] }> = ({ children, title, offset = [0, -24] }) => {
    return (
        <Tooltip placement="top" arrow={true} title={title} enterTouchDelay={0} leaveTouchDelay={2500} slotProps={{
            tooltip: {
                sx: {
                    backgroundColor: "#ffffff",
                    color: "#015B94",
                    fontSize: "0.6rem",
                    padding: "5px",
                    borderRadius: "4px",
                    boxShadow: "0 2px 8px rgba(0,0,0,0.15)",
                },
            },
            arrow: {
                sx: {
                    color: "#015B94",
                }
            },
            popper: {
                modifiers: [
                    {
                        name: 'offset',
                        options: {
                            offset: offset
                        },
                    },
                ],
            },
        }}>
            <span>
                {children}
            </span>
        </Tooltip>
    )
};