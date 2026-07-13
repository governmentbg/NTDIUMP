import { Card, CardMedia, CardHeader, CardContent, Box, Typography,Dialog, DialogActions, DialogTitle, DialogContent, Button, TextField, IconButton, Grid } from "@mui/material";
import React, { useEffect, useState } from "react";
import { IStatData } from "../HomePanelBlue";
import axios from "axios";
import BorderColorIcon from '@mui/icons-material/BorderColor';
import { useAuth } from "../../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/Context/AuthContext";

interface InfoCardProps {
    title?: string;
    statisticsData: IStatData;
    resolvedDisputesTab?: any;
    labels: { [key:string]: string}
}
const formatDate = (date: Date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
}
const defaultParams = {
    disputescount: 0,
    disputessince: formatDate(new Date()),
    url: "",
}
const ServicesCard = ({ title, statisticsData, labels, resolvedDisputesTab }: InfoCardProps) => {
    const [count, setCount] = useState<number>(0);
    const [newCount, setNewCount] = useState<number | string>(0);
    const [link, setLink] = useState<string>("");
    const [newLink, setNewLink] = useState<string>(" ");
    const [open, setOpen] = useState<boolean>(false);
    const [error, setError] = useState<string>("");
    const [success, setSuccess] = useState<string>("");
    const [loading, setLoading] = useState<boolean>(false);
    const [year, setYear] = useState<string>("");
    const [enabledCountInput, setEnabledCountInput] = useState<boolean>(false);
    const [enabledLinkInput, setEnabledLinkInput] = useState<boolean>(false);
    const { hasPermission } = useAuth();  

    useEffect (() => {
        if (resolvedDisputesTab && resolvedDisputesTab.getInfoUrl) {
             getInfo(resolvedDisputesTab.getInfoUrl).then((res: any) => {
                if (res.data) {
                    const result: any = res.data;
                    setCount(result?.disputescount || 0);
                    setLink(result.url || "");
                    setNewCount(result?.disputescount || 0);
                    setNewLink(result.url || "");
                    setYear(getYearFromDateString(result?.disputessince));
                }
            }).catch((err) => {
                console.log(err);
            })
        }
    }, []);
    
    const getYearFromDateString = (value: string) => {
        const date = new Date(value);
        if (isNaN(date.getTime())) {
            return new Date().getFullYear().toString();;
        }
        return date.getFullYear().toString();
    };

    const getInfo = (url: string) => {
        return new Promise((resolve, reject) => {
            if (url) {
                axios.get(url, { headers: { 'Access-Control-Allow-Origin': '*' } }).then((response) => {
                    resolve(response);
                }).catch((error) => {
                    reject(error);
                });
            }
        });
    };
    
    const handleOpen = () => {
        setError("");
        setOpen(true);
    };

    const handleClose = () => {
        setOpen(false);
        resetParams();
    };

    const resetParams = () => {
        setNewCount(count);
        setNewLink(link);
        setEnabledCountInput(false);
        setEnabledLinkInput(false);
        setError("");
        setSuccess("");
    };

    

    const isValidUrl = (value: string) => {
        if (!value) return false;
        try {
            new URL(value);
            return true;
        } catch {
            return false;
        }
    };

    const handleSave = () => {
        if (typeof newCount !== "number" || !isValidUrl(newLink)) {
            setError(resolvedDisputesTab.errorInvalidParamsMessage);
            return;
        }
        setLoading(true);
        const data: any = {
            disputessince: defaultParams.disputessince,
            disputescount: newCount,
            url: newLink
        }
        editInfo(resolvedDisputesTab.editInfoUrl || "", data)
            .then((res: any) => {
                if (res.data && res.data?.issuccessful && res.data?.data) {
                    const result = res.data.data;
                    setCount(result?.disputescount || 0);
                    setLink(result.url || "");
                    setSuccess(resolvedDisputesTab.successMessage);
                }
            }).catch(() => {
                setError(resolvedDisputesTab.errorMessage)
            }).finally(() => setLoading(false));
    };


    const editInfo = (url: string, data: any) => {
        return new Promise((resolve, reject) => {
            if (url) {
                axios.post(url, data).then((response) => {
                    resolve(response);
                }).catch((error) => {
                    reject(error);
                });
            }
        });
    };
    return (
        <Card className={'services-card'}>
            <CardMedia className={'card-media'}>
                <Typography className={'services-title'}>
                    {resolvedDisputesTab.title}
                </Typography>
            </CardMedia>
            <CardContent className={'card-content'}>
                <Box className={'services-content light'}>
                    <Box className={'services-content-item'}>
                        <Typography className={'services-content-title'}>
                            {statisticsData.services1.total_count}
                        </Typography>
                        <Typography className={'services-content-subtitle'}>
                            {labels.services1}
                        </Typography>
                    </Box>
                    <Box className={'services-content-item'}>
                        <Typography className={'services-content-title'}>
                            {statisticsData.services2.total_count}
                        </Typography>
                        <Typography className={'services-content-subtitle'}>
                        {labels.services2}
                        </Typography>
                    </Box>
                </Box>
                <Box  className={'services-content dark'}>
                    <Box className={'services-content-item'}>
                        <Typography className={'services-content-title'}>
                        {statisticsData.services3.total_count}
                        </Typography>
                        <Typography className={'services-content-subtitle'}>
                            {labels.services3}
                        </Typography>
                    </Box>
                    <Box className={'services-content-item'}>
                        <Typography className={'services-content-title'}>
                            {statisticsData.services52.total_count}
                        </Typography>
                        <Typography className={'services-content-subtitle'}>
                            {labels.services52}
                        </Typography>
                    </Box>
                </Box>
                <Box  className={'services-content-last'}>
                    <Box className={'services-content-item'} style={{position: 'relative'}}>
                            {hasPermission('ResolvedDisputes') ?
                                <IconButton
                                    onClick={handleOpen}
                                    title={resolvedDisputesTab.buttonLabel}
                                    size="small"
                                    style={{position: 'absolute', top: '10px', right: '10px'}}
                                    sx={{ ml: 1, p: 0.5 }}
                                >
                                    <BorderColorIcon color="primary" fontSize="small" />
                                </IconButton>
                                : null}
                        <Typography className={'services-content-title-last'} >
                        {count}
                        </Typography>
                        <Typography className={'services-content-subtitle-last link'} onClick={() => {
                            if (link) {
                                window.open(link, '_blank');
                            }
                        }}>
                        {resolvedDisputesTab.countLabel}
                        </Typography>
                         <Typography className={'services-content-subtitle-last'} >
                        {resolvedDisputesTab.yearPrefix + year}
                        </Typography>
                    </Box>
                </Box>
            </CardContent>
              <Dialog open={open} onClose={handleClose} fullWidth maxWidth="sm">
                <DialogTitle textAlign={"center"} >{resolvedDisputesTab.dialogTitle1}<br />{resolvedDisputesTab.dialogTitle2}</DialogTitle>
                <DialogContent sx={{ pt: 1 }}>
                    <Grid item container xs={12} alignItems="center">
                        <Grid item xs={11}>
                            <TextField
                                autoFocus
                                margin="dense"
                                label={resolvedDisputesTab.countLabel}
                                type="number"
                                fullWidth
                                disabled={!enabledCountInput}
                                value={Number.isNaN(newCount) ? "" : newCount}
                                onChange={(e) => {
                                    let value = e.target.value;
                                    if (value === "") {
                                        setNewCount(NaN);
                                        setError("");
                                        setSuccess("");
                                        return;
                                    }
                                    let numVal = Number(value);
                                    if (numVal > Number.MAX_SAFE_INTEGER) {
                                        value = value.slice(0, -1);
                                        numVal = Number(value);
                                    }
                                    setError("");
                                    setSuccess("");
                                    setNewCount(numVal);
                                }}
                                inputProps={{ min: 0, step: 1, inputMode: "numeric", pattern: "[0-9]*" , 'data-testid':`textInput-count`}} />
                        </Grid>
                        <Grid item xs={1} pt="5px" >
                            <IconButton
                                onClick={() => setEnabledCountInput(enabledCountInput ? false : true)}
                                title={resolvedDisputesTab.changeLabel}
                                size="small"
                                sx={{ ml: 1, p: 0.5, border: "1px solid", borderRadius: "5px" }}
                            >
                                <BorderColorIcon color="primary" fontSize="small" />
                            </IconButton>
                        </Grid>
                    </Grid>
                    <Grid item container xs={12} alignItems="center">
                        <Grid item xs={11}>
                            <TextField
                                margin="dense"
                                label={resolvedDisputesTab.linkLabel}
                                fullWidth
                                disabled={!enabledLinkInput}
                                value={newLink || " "}
                                onChange={(e) => {
                                    setNewLink(e.target.value?.trim());
                                    setError("");
                                    setSuccess("");
                                }} />
                        </Grid>
                        <Grid item xs={1} pt="5px" >
                            <IconButton
                                onClick={() => setEnabledLinkInput(enabledLinkInput ? false : true)}
                                title={resolvedDisputesTab.changeLinkLabel}
                                size="small"

                                sx={{ ml: 1, p: 0.5, border: "1px solid", borderRadius: "5px" }}
                            >
                                <BorderColorIcon color="primary" fontSize="small" />
                            </IconButton>
                        </Grid>
                    </Grid>
                    {error ?
                        <Grid item xs={12} sx={{ padding: '16px', textAlign: 'center' }}>
                            <Typography sx={{ fontSize: "15px", color: "red" }}>{error}</Typography>
                        </Grid> : null}
                    {success ?
                        <Grid item xs={12} sx={{ padding: '16px', textAlign: 'center' }}>
                            <Typography sx={{ fontSize: "15px", color: "green" }}>{success}</Typography>
                        </Grid> : null}
                    {/* {loading ? (
                        <Loader size="30px" />
                    ) : null} */}
                </DialogContent>
                <DialogActions>
                    <Button onClick={handleClose}>{resolvedDisputesTab.cancelLabel}</Button>
                    <Button onClick={handleSave} variant="contained" disabled={loading || success ? true : false}>{resolvedDisputesTab.saveLabel}</Button>
                </DialogActions>
            </Dialog>
        </Card>
    );
}

export default ServicesCard;