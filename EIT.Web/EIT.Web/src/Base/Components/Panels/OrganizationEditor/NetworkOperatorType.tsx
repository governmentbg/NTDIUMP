import { Grid, Typography, FormControlLabel, Checkbox } from '@mui/material';
import React, { useEffect } from 'react';
import { IFieldError } from './IOrganizationEditor';

interface OwnProps {
    onChange: (value: string, key: string) => void;
    errors: IFieldError;
    esmValue?: string;
    fiValue?: string;
    disabled?: boolean;
    field: {
        label: string;
        checkboxes: {
           [key:string]: {
                label: string;
            }
        };
    };
}

type Props = OwnProps;
const originTypes = ['Bulgarian', 'Foreign'];

const NetworkOperatorType = (props: Props) => {
    const [organizationType, setOrganizationType] = React.useState(0);
    const [organizationEik, setOrganizationEik] = React.useState('');
    const [eikAvailable, setEikAvailable] = React.useState(false);
    const [invalidOrganizationError, setInvalidOrganizationError] = React.useState({error: false} as IFieldError);
    const [message, setMessage] = React.useState('');
    const [success, setSuccess] = React.useState(false);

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
            setInvalidOrganizationError({error: true, message: props.field.radioOptions?.bulgarian.errorMessage}); // Default error message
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
    const handleChangeOperatorType = (event: React.ChangeEvent<HTMLInputElement>) => {
        setOrganizationType(organizationType === 0 ? 1 : 0); 
        props.onChange(originTypes[organizationType === 0 ? 1 : 0], 'origin'); // Default to Bulgarian when switching
    };

    return (
        <Grid container item spacing={1}>
            <Grid container item xs={12} spacing={1}>
                <Grid item xs={12} >
                    <Typography className={'text-highlight'}>{props.field.label}</Typography>
                </Grid>
                <Grid item xs={12} >
                    <FormControlLabel
                            className={'text'}
                            control={
                                <Checkbox
                                    checked={props.esmValue  == 'Yes' ? true : false}
                                    onChange={(event) =>
                                        props.onChange(event.target.checked ? 'Yes' : 'No'as any, 'isecnlisted' )
                                    }
                                />
                            }
                            label={<Typography className={'text'}>{props.field.checkboxes['isecnlisted'].label}</Typography>}
                        />
                    <FormControlLabel
                        className={'text'}
                        control={
                            <Checkbox
                                checked={props.fiValue == 'Yes' ? true : false}
                                onChange={(event) =>
                                    
                                    props.onChange(event.target.checked ? 'Yes' : 'No' as any, 'isphnlisted' )
                                }
                            />
                        }
                        label={<Typography className={'text'}>{props.field.checkboxes['isphnlisted'].label}</Typography>}
                    />
                </Grid>
            </Grid>
        </Grid>
    );
};

export default NetworkOperatorType;
