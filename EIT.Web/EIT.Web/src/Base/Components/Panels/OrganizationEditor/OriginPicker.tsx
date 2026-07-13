import { Grid, Typography, RadioGroup, FormControlLabel, Radio, IconButton, TextField } from '@mui/material';
import React, { useEffect } from 'react';
import TroubleshootIcon from '@mui/icons-material/Troubleshoot';
import CheckIcon from '@mui/icons-material/Check';
import ClearIcon from '@mui/icons-material/Clear';
import axios from 'axios';
import { IFieldError } from './IOrganizationEditor';
import { useAuth } from '../../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/Context/AuthContext';

interface OwnProps {
    onChange: (value: string, key: string) => void;
    errors: IFieldError;
    value?: string;
    origin?: string;
    disabled?: boolean;
    field: {
        label: string;
        type: string;
        errorEIKLength: string;
        keyIdCode: string;
        keyName: string;
        checkUrl: string;
        getRegixStatusUrl: string;
        description: string;
        errorEIKButton
        descriptionForeign: string;
        identLabel: string;
        identLabelForeign: string;
        errorMessage: string;
        checkButtonTitle: string;
        radioOptions?: {
            bulgarian: {
                label: string;
                errorMessage: string;
            };
            foreign: {
                label: string;
                errorMessage: string;
            };
        };
    };
}

type Props = OwnProps;
const originTypes = ['Bulgarian', 'Foreign'];

const OriginPicker = (props: Props) => {
    const [organizationType, setOrganizationType] = React.useState(0);
    const [organizationEik, setOrganizationEik] = React.useState('');
    const [eikAvailable, setEikAvailable] = React.useState(false);
    const [invalidOrganizationError, setInvalidOrganizationError] = React.useState({error: false} as IFieldError);
    const [message, setMessage] = React.useState('');
    const [success, setSuccess] = React.useState(false);

    const { hasRole } = useAuth();

    useEffect(() => {
        if (props.value) {
            setOrganizationEik(props.value);
        }
    }, []);

    useEffect(() => {
        if (props.value) {
            setOrganizationEik(props.value);
            setEikAvailable(true);
            setInvalidOrganizationError({error: false});
        }
    }, [props.value]);

    useEffect(() => {
        if (organizationEik && !eikAvailable) {
            setInvalidOrganizationError({error: true, message: props.field.errorEIKButton}); // Default error message
        } else {
            setInvalidOrganizationError(props.errors); 
        }
    }, [props.errors]);
    useEffect(() => {
        if (props.origin) {
            if(props.origin == originTypes[0])
            {
                setOrganizationType(0)
            } else {
                setOrganizationType(1)
            }
        }
    }, [props.origin]);
    const handleChangeOrganizationType = (event: React.ChangeEvent<HTMLInputElement>) => {
        setOrganizationType(organizationType === 0 ? 1 : 0); 
        props.onChange(originTypes[organizationType === 0 ? 1 : 0], 'origin'); // Default to Bulgarian when switching
    };

    const handleCheckOrganizationEIK = (origin: number) => {
        if(organizationType == 0 &&!validateEikLength(organizationEik)) {
            return;
        }
        const query = {
            page: 1,
            pageSize: 10,
            origin: origin,
            name: '',
            identification: organizationEik,
        };
        axios
            .post(props.field.checkUrl, query, {
                headers: { 'Access-Control-Allow-Origin': '*', accept: 'text/plain' },
            })
            .then((response) => {
                if (response.data && response.data.result.length > 0) {
                    setEikAvailable(false);
                    setInvalidOrganizationError({error: true, message: props.field.radioOptions?.bulgarian.errorMessage});
                } else {
                    setEikAvailable(true);
                    setInvalidOrganizationError({error: false});
                    props.onChange(organizationEik, props.field.keyIdCode);
                }
            })
            .catch((error) => {
                if (error.response && error.response.data === 'Organization not found') {
                    setEikAvailable(false);
                    setInvalidOrganizationError({error: true, message: props.field.radioOptions?.bulgarian.errorMessage });
                } else {
                    console.error('Error checking EIK:', error);
                    setInvalidOrganizationError({error: true, message: props.field.errorMessage });
                }
            });
    };
    const handleCheckOrganizationRegix = (value: string) => {
        const query = {
            idcode: value,
        };
        axios
            .post(props.field.getRegixStatusUrl, query)
            .then((response) => {
                if (response.data && response.data.issuccessful &&  response.data.name) {
                    setMessage('')
                    setSuccess(true)
                } else {
                    setMessage('')
                    setSuccess(false)
                }
            })
            .catch((error) => {
                setMessage('')
                setSuccess(false)
            });
    };
    const handleOnChangeOrganizationEIK = (value: string) => {
        setOrganizationEik(value);
        if(organizationType == 0 && !validateEikLength(value)) {
            setInvalidOrganizationError({error: true, message: props.field['errorEIKLength'] });
        } else {
            setInvalidOrganizationError({error: false});
        }
    };
    const validateEikLength = (value: string): boolean => {
        if(value && value.length >= 9 && value.length <= 13) {
            return true;
        }
        return false;
    }
    return (
        <Grid container item spacing={1}>
            <Grid container item xs={12} spacing={1}>
                <Grid item xs={12} >
                    <Typography className={'text-highlight'}>{props.field.label}</Typography>
                </Grid>
                <Grid item xs={12} >
                    <RadioGroup
                        aria-labelledby="demo-controlled-radio-buttons-group"
                        name="controlled-radio-buttons-group"
                        value={organizationType}
                        onChange={handleChangeOrganizationType}
                    >
                        <FormControlLabel
                            value={0}
                            control={
                                <Radio
                                    size="medium"
                                    sx={{
                                        '& .MuiSvgIcon-root': {
                                            fontSize: 16,
                                        },
                                    }}
                                    disabled={props.disabled??false}

                                />
                            }
                            className={'text'}
                            label={ <Typography className={'text'}>{props.field.radioOptions?.bulgarian.label}</Typography>}
                        />
                        <FormControlLabel
                            value={1}
                            control={
                                <Radio
                                    size="medium"
                                    sx={{
                                        '& .MuiSvgIcon-root': {
                                            fontSize: 16,
                                        },
                                    }}
                                    disabled={props.disabled??false}

                                />
                            }
                            className={'text'}
                            label={ <Typography className={'text'}>{props.field.radioOptions?.foreign.label}</Typography>}
                        />
                    </RadioGroup>
                </Grid>
            </Grid>
                <Grid container item xs={12} spacing={1}>
                    <Grid item xs={12}>
                        <Typography className={'text-highlight'}>
                          {organizationType ? props.field.descriptionForeign : props.field.description }
                        </Typography>
                    </Grid>
                    <Grid item xs={12} style={{ display: 'flex', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
                       {organizationType ?
                        <TextField
                            style={{ flex: 1 }}
                            label= {organizationType ? props.field.identLabelForeign :  props.field.identLabel }
                            autoComplete="registration-organizationEIK"
                            className={"textFieldCreatePanel" }
                            fullWidth
                            InputLabelProps={{ className: 'labelCreatePanel' }}
                            id={`registration-organizationEIK`}
                            error={invalidOrganizationError ? invalidOrganizationError.error : false}
                            helperText={invalidOrganizationError ? invalidOrganizationError.message : ''}
                            value={organizationEik || ''}
                            disabled={props.disabled && !hasRole('EIT_Admin') ? true : false}
                            onChange={(event) => handleOnChangeOrganizationEIK(event.target.value)}
                            // onBlur={(event) => handleCheckField(event, 'organizationIdentification')}
                        /> :<TextField
                            style={{ flex: 1 }}
                            label= {organizationType ? props.field.identLabelForeign :  props.field.identLabel }
                            autoComplete="registration-organizationEIK"
                            className={"textFieldCreatePanel" }
                            fullWidth
                            type="number"
                            InputLabelProps={{ className: 'labelCreatePanel' }}
                            id={`registration-organizationEIK`}
                            error={invalidOrganizationError ? invalidOrganizationError.error : false}
                            helperText={invalidOrganizationError ? invalidOrganizationError.message : ''}
                            value={organizationEik || ''}
                            disabled={props.disabled && !hasRole('EIT_Admin') ? true : false}
                            onChange={(event) => handleOnChangeOrganizationEIK(event.target.value)}
                           
                            // onBlur={(event) => handleCheckField(event, 'organizationIdentification')}
                        />}
                        <Grid style={{ alignContent: 'center', alignSelf: 'flex-start', marginTop: '5px' }}>
                            <IconButton className={'small-button primary'} title={props.field.checkButtonTitle} >
                                {eikAvailable ? (
                                    <CheckIcon style={{ color: 'white'}} />
                                ) : invalidOrganizationError && invalidOrganizationError.error ? (
                                    <TroubleshootIcon
                                        style={{ color: 'white'}}

                                        onClick={() => {
                                            handleCheckOrganizationEIK(organizationType);
                                        }}
                                    />
                                ) : (
                                    <TroubleshootIcon
                                        style={{ color: 'white'}}

                                        onClick={() => {
                                            handleCheckOrganizationEIK(organizationType);
                                        }}
                                    />
                                )}
                            </IconButton>
                        </Grid>
                    </Grid>
                </Grid>
        </Grid>
    );
};

export default OriginPicker;
