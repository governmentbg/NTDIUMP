import { Grid, Typography, RadioGroup, FormControlLabel, Radio, IconButton, TextField } from '@mui/material';
import React, { useEffect } from 'react';
import CheckIcon from '@mui/icons-material/Check';
import WarningAmberIcon from '@mui/icons-material/WarningAmber';
import axios from 'axios';

interface OwnProps {
    value: string
    field: {
        getRegixStatusUrl: string
        successMessage: string
        failureMessage: string
        errorMessage: string
    };
}

type Props = OwnProps;


const Regix = (props: Props) => {
    const [message, setMessage] = React.useState('');
    const [success, setSuccess] = React.useState(false);

    useEffect(() => {
        if (props.value) {
            handleCheckOrganizationRegix(props.value)
        }
    }, []);

    useEffect(() => {
        if (props.value) {
            handleCheckOrganizationRegix(props.value)
        }
    }, [props.value]);

  
    const handleCheckOrganizationRegix = (value: string) => {
        const query = {
            idcode: value,
        };
        axios
            .post(props.field.getRegixStatusUrl, query)
            .then((response) => {
                if (response.data && response.data.issuccessful &&  response.data.name) {
                    setMessage(props.field.successMessage)
                    setSuccess(true)
                } else {
                    setMessage(props.field.failureMessage)
                    setSuccess(false)
                }
            })
            .catch((error) => {
                console.log(error)
                setMessage(props.field.errorMessage)
                setSuccess(false)
            });
    };
    

    return (
        <Grid container item spacing={1}>
            {message?
            <Grid item xs={12} style={{ display: 'flex', justifyContent: 'center', alignItems: 'center'}}>
                {success? <CheckIcon className={'green'} /> : <WarningAmberIcon className={'warn'} />}
                <Typography style={{ padding: '16px' }} className={'text'}>{message}</Typography>
            </Grid>: null}
        </Grid>
    );
};

export default Regix;
