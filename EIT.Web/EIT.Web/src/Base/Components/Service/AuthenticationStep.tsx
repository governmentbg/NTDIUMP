import * as React from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Checkbox from '@mui/material/Checkbox';
import { Grid, TextField } from '@mui/material';
import { format } from "date-fns";
import { IAuthenticationStep } from './IServicesConfig';
import { useAuth } from '../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/Context/AuthContext';

export interface InfoProps {
    config: IAuthenticationStep
    setNetworkOperator: (value: boolean) => void;
    networkOperator?: boolean;

}

type Props = InfoProps;
export const AuthenticationStep: React.FunctionComponent<InfoProps> = (props: Props) => {
    const [networkOperator, setNetworkOperator] = React.useState(false);
    const {user, isAuthenticated, hasRole} = useAuth();

    React.useEffect(() => {
        setNetworkOperator(props.networkOperator || false);
    }, [])

    const handleChangeChecked = (event: React.ChangeEvent<HTMLInputElement>) => {
        setNetworkOperator(event.target.checked);
        props.setNetworkOperator(event.target.checked);
    };

    React.useEffect(() => {
        if(props.networkOperator) {
            setNetworkOperator(props.networkOperator);
        } else {
            setNetworkOperator(false);
        }
    }, [props.networkOperator])
    
   

    return isAuthenticated? (
        <Box style={{ paddingTop: "20px" }}>
            <Grid container xs={12} spacing={2}>
                <Grid item xs={4}>
                    <TextField
                        disabled
                        className={'textFieldCreatePanel'}
                        variant={'outlined'}
                        InputLabelProps={{ className: "labelCreatePanel" }}
                        id="filled-disabled-1"
                        label={props.config.dateLabel || "Дата"}
                        fullWidth
                        value= {format(new Date(), 'dd.MM.yyyy HH:mm')}
                        />
                </Grid>
                <Grid item xs={4}>
                    <TextField
                        disabled
                        className={'textFieldCreatePanel'}
                        variant={'outlined'}
                        InputLabelProps={{ className: "labelCreatePanel" }}
                        id="filled-disabled-2"
                         label={props.config.nameLabel || "Име"}
                        fullWidth
                        value= {user?.fullName}
                        />
                </Grid>
                <Grid item xs={4}>
                    <TextField
                        disabled
                        className={'textFieldCreatePanel'}
                        variant={'outlined'}
                        InputLabelProps={{ className: "labelCreatePanel" }}
                        id="filled-disabled-3"
                        label={props.config.eikLabel || "ЕИК"}
                        fullWidth
                        value= {user?.organization.idCode || "Няма данни"}
                        />
                </Grid>
                <Grid item xs={12}>
                    <TextField
                        disabled
                        className={'textFieldCreatePanel'}
                        variant={'outlined'}
                        InputLabelProps={{ className: "labelCreatePanel" }}
                        id="filled-disabled-4"
                        label={props.config.organizationLabel || "Организация"}
                        fullWidth
                        value= {user?.organization.name}
                        />
                </Grid>
                {isAuthenticated && hasRole("EIT_Admin") ? null:
                <Grid item xs={12}>
                    <Grid item xs={12} style={{ display: 'flex', flexDirection: 'row', alignItems: 'center' }}>
                            <Typography className={'text'}>
                                {props.config.additionalInfo || ""}
                            </Typography>
                        </Grid>
                        {props.config.checkBoxLabel ? (
                            <Grid item xs={12} spacing={2} style={{ display: 'flex', flexDirection: 'row', alignItems: 'center' }}>
                                <Checkbox
                                    onChange={(event) => {
                                        handleChangeChecked(event);
                                    }}
                                    checked={networkOperator}
                                    defaultChecked={false}
                                    size="small"
                                />
                                <Typography className={'text'}>{props.config.checkBoxLabel}</Typography>
                            </Grid>
                        ) : null}
                </Grid>}
            </Grid>
        </Box>
    ) : <div></div>;
}

export default  AuthenticationStep;