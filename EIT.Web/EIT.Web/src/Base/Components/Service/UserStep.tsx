import * as React from 'react';
import{ Box, Grid, Button, Typography, Link } from '@mui/material';
import { IUserStep } from './IServicesConfig';
import ActionsController from '../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/ActionsController/ActionsController';
import { useAuth } from '../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/Context/AuthContext';
import {
    createServiceState,
} from './ServicesHelper';
export interface InfoProps {
    config: IUserStep;
    serviceKey?: string;
    onClickEAuth?: () => void;
    eAuthComplete?: boolean;
    eAuthUser?: string;
    eAuthSuccess?: boolean;
}

type Props = InfoProps 
export const UserStep: React.FunctionComponent<InfoProps> = (props: Props) => {
    const { user, isAuthenticated, hasRole } = useAuth();

    const loginClicked = () => {
        createServiceState(props.serviceKey || '');
        ActionsController.trigger({
            activity: "buttonClicked",
            buttonPath: "panels/userProfile/notLogedButtons/loginButton"
        });
    }

    return isAuthenticated?(
        <Box style={{ paddingTop: '20px', width: '100%', flex: '1'}}>
            <p className="text">{props.config.infoLabel}</p>
            <p className="text-highlight">{props.config.userTitle}</p>
            <div className="service-info-container">
                <table className="service-info-table" style={{ width: '100%' }}>
                    <tr>
                        <td>
                            <p className="service-info-label">{props.config.userLabel}</p>
                        </td>
                        <td>
                            <p className="service-info-label">
                                {user?.fullName}
                            </p>
                        </td>
                    </tr>
                    <tr>
                        <td>
                            <p className="service-info-label">{props.config.organizationLabel}</p>
                        </td>
                        <td>
                            <p className="service-info-label">
                                {user?.organization.name}
                            </p>
                        </td>
                    </tr>
                </table>
            </div>
            {!hasRole("EIT_Admin") && props.config.authLabel && props.config.authInfoLabel && props.config.authButtonLabel? 
                props.eAuthComplete?  
                props.eAuthSuccess?
                   <Grid item xs={12} spacing={1} style={{ marginTop: '20px' }}>
                          <Typography className={"text"}>
                            {props.config.successAuthLabel} 
                        </Typography>
                        <Typography className={"text"}>
                            {props.config.successUserLabel}: {props.eAuthUser}
                        </Typography>
                    </Grid>: 
                    <Grid item xs={12} spacing={1} style={{ marginTop: '20px' }}>
                          <Typography className={"text"}>
                            {props.config.authError} 
                        </Typography>
                    </Grid> :
                    <Grid item xs={12} spacing={1} style={{ marginTop: '20px' }}>
                        <Typography className={"text"}>
                            {props.config.authLabel}
                        </Typography>
                         <Typography className={"text"}>
                            {props.config.authInfoLabel} <Link href="#" onClick={props.onClickEAuth}> {props.config.authButtonLabel}</Link>
                        </Typography>
                    </Grid> 
                : null}
        </Box>
    ):
    ( 
        <Box style={{ paddingTop: "20px" }}>
           <Grid item container xs={12} style={{ display: "flex", justifyContent: "center" }}>
               <Button
                    variant="contained"
                    className={'submit-button'}
                    onClick={() => {
                        loginClicked();
                    }} >
                    {props.config.loginButton}
                </Button>
           </Grid>
        </Box>
    )
    
}


export default UserStep;