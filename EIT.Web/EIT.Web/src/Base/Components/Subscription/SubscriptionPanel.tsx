import React, { useEffect, useState } from 'react';
import {
    Button,
    Typography,
    Grid,
    Box,
    IconButton,
    RadioGroup,
    Radio,
    FormControlLabel,
    Checkbox,
} from '@mui/material';
import ActionsController from '../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/ActionsController/ActionsController';
import axios from 'axios';
import Loader from '../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/Base/components/Loading/Loader';
import UrlHelper from '../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/Base/helpers/UrlHelper';
import {
    IButtonInfo,
    IUrlInfo,
} from '../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/Base/interfaces/reducers/IAppConfig';

interface Config {
    title: string;
    infoUrl: string;
    editUrl: string;
    userLabel: string;
    emailLabel: string;
    checkboxGroupLabel: string;
    successMessage: string;
    errorMessage: string;
    checkboxes: {
        newssubscription: {
            label: string;
        };
        jointusageregistersubscription: {
            label: string;
        };
    };
    radioGroupLabel: string;
    radioGroupKey: string;
    radioGroup: [
        {
            label: string;
            value: number;
        },
        {
            label: string;
            value: number;
        },
    ];
    submitButton: {
        label: string;
    };
    closeButton: IButtonInfo;
}

interface IUserInfoResponse {
    username: string;
    name: string;
    email: string;
    organization: string;
    newssubscription: string;
    jointusageregistersubscription: string;
    notificationperiod: string;
}
interface IUserInfo {
    username: string;
    name: string;
    email: string;
    organization: string;
}
interface IRequest {
    newssubscription: string;
    jointusageregistersubscription: string;
    notificationperiod: string;
}

interface Props {
    config: Config;
    panelKey: string;
}

const SubscriptionPanel: React.FC<Props> = ({ config, panelKey }) => {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(false);
    const [message, setMessage] = useState('');
    const [requestObject, setRequestObject] = useState<IRequest>({
        newssubscription: "No",
        jointusageregistersubscription: "No",
        notificationperiod: "NotSubscribed",
    });

    const [userInfoState, setUserInfoState] = useState<IUserInfo>({
        username: '',
        name: '',
        email: '',
        organization: '',
    });

    useEffect(() => {
        setLoading(true);
        const source = axios.CancelToken.source();
        axios
            .get<IUserInfoResponse>(config.infoUrl, { cancelToken: source.token })
            .then((response) => {
                const data = response.data;
                setUserInfoState({
                    name: data.name,
                    username: data.username,
                    email: data.email,
                    organization: data.organization,
                });
                setRequestObject({
                    newssubscription: data.newssubscription,
                    jointusageregistersubscription: data.jointusageregistersubscription,
                    notificationperiod: data.notificationperiod,
                });
                setLoading(false);
            })
            .catch((err) => {
                if (axios.isCancel(err)) {
                    console.log('Request canceled:', err.message);
                } else {
                    console.error(err);
                }
                setLoading(false);
            });
        return () => {
            source.cancel('Canceled on component unmount');
        };
    }, []);

    const handleCloseButton = () => {
        ActionsController.trigger({
            activity: 'buttonClicked',
            buttonPath: `panels/${panelKey}/closeButton`,
        });
    };

    const handleValueChange = (field: keyof IRequest, value: string) => {
        setRequestObject((prev) => ({
            ...prev,
            [field]: value,
        }));
    };

    const handleValueChangeRadio = (field: keyof IRequest, event: any) => {
        setRequestObject((prev) => ({
            ...prev,
            [field]: event.target.value,
        }));
    };
    return (
        <Box className={'content-panel'}>
            {loading ? <Loader size="60px" /> : null}
            <Grid container spacing={2}>
                <Grid item xs={12} style={{ textAlign: 'center', position: 'relative' }}>
                    <Typography className={'panel-title'}>{config.title}</Typography>
                    <IconButton
                        style={{ position: 'absolute', top: '0px', right: '0px', marginTop: '8px' }}
                        onClick={handleCloseButton}
                    >
                        <img
                            style={{ height: '25px' }}
                            src={UrlHelper.getUrlPath(config.closeButton.iconUrl as IUrlInfo, window.configUrl)}
                        />
                    </IconButton>
                </Grid>
                <Grid item xs={12}>
                    <Typography className={'text'}>
                        {config.userLabel}: {userInfoState.name}
                    </Typography>
                    <Typography className={'text'}>
                        {config.emailLabel}: {userInfoState.email}
                    </Typography>
                </Grid>
                <Grid item xs={12}>
                    <Typography className={'text-highlight'}>{config.checkboxGroupLabel}:</Typography>
                    <Box sx={{ pl: 2, display: 'flex', flexDirection: 'column' }}>
                        <FormControlLabel
                            className={'text'}
                            control={
                                <Checkbox
                                    checked={requestObject.newssubscription === "Yes"}
                                    onChange={(event) =>
                                        handleValueChange('newssubscription', event.target.checked ? "Yes" : "No")
                                    }
                                />
                            }
                            label={<Typography className={'text'}>{config.checkboxes.newssubscription.label}</Typography>}
                        />
                        <FormControlLabel
                            className={'text'}
                            control={
                                <Checkbox
                                    checked={requestObject.jointusageregistersubscription === "Yes"}
                                    onChange={(event) =>
                                        handleValueChange(
                                            'jointusageregistersubscription',
                                            event.target.checked ? "Yes" : "No",
                                        )
                                    }
                                />
                            }
                            label={<Typography className={'text'}>{config.checkboxes.jointusageregistersubscription.label}</Typography>}
                        />
                    </Box>
                </Grid>
                <Grid item xs={12}>
                    <Grid item>
                        <Typography className={'text-highlight'}>{config.radioGroupLabel}</Typography>
                    </Grid>
                    <RadioGroup
                        aria-labelledby="demo-controlled-radio-buttons-group"
                        name="controlled-radio-buttons-group"
                        value={requestObject.notificationperiod}
                        sx={{ pl: 2 }}
                        onChange={(event) => handleValueChangeRadio('notificationperiod', event)}
                    >
                        {config.radioGroup.map((option) => {
                            return (
                                <FormControlLabel
                                    key={'sub-'+ option.value}
                                    value={option.value}
                                    control={
                                        <Radio
                                            size="medium"
                                            sx={{
                                                '& .MuiSvgIcon-root': {
                                                    fontSize: 16,
                                                },
                                            }}
                                        />
                                    }
                                    className={'text'}
                                    label={<Typography className={'text'}>{option.label}</Typography>}
                                />
                            );
                        })}
                    </RadioGroup>
                </Grid>
                 {message ? 
                    <Grid item xs={12} sx={{ textAlign: 'center', mt: 2 }}>
                        <Typography className={`text ${error? 'red' : 'green'}`}>{message}</Typography>
                    </ Grid> : null}
                <Grid item xs={12} sx={{ textAlign: 'center', mt: 2 }}>
                    <Button
                        variant="contained"
                        onClick={() => {
                            setLoading(true);
                            setError(false);
                            setMessage('');
                            axios
                                .post(config.editUrl, requestObject)
                                .then((response) => {
                                    setLoading(false);
                                    if(response.data && response.data.issuccessful) {
                                        setError(false);
                                        setMessage(config.successMessage);
                                    } else {
                                        setError(true);
                                        setMessage(config.errorMessage);
                                    }
                                    ActionsController.trigger({
                                        activity: 'buttonClicked',
                                        buttonPath: `panels/${panelKey}/submitButton`,
                                    });
                                })
                                .catch((err) => {
                                    setError(true);
                                    setMessage(config.errorMessage);
                                    console.error(err);
                                    setLoading(false);
                                });
                        }}
                    >
                        {config.submitButton.label}
                    </Button>
                </Grid>
            </Grid>
        </Box>
    );
};

export default SubscriptionPanel;
