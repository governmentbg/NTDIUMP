import { Grid, Typography, Button } from "@mui/material";
import { result } from "lodash";
import React, { useEffect } from "react";
import ActionsControllerEIT from "../../../ActionsControllerEIT";
import CopyTextField from './CopyTextField';

interface IServiceResultConfig {
    result: {
        [key: string]: string;
    }
}

interface OwnProps {
    serviceResultConfig: {
        resultLabel: string;
        resetButtonLabel: string;
        errorFileValidation: string;
        errorMessageField: string;
        labels: { [key: string]: string }
    };
    serviceKey: string;
    setService: Function;
    result: IServiceResultConfig;
}

type Props = OwnProps;

const ResultStep = (props: Props) => {
    const [errorMessage, setErrorMessage] = React.useState<string>('');
    const [result, setResult] = React.useState<IServiceResultConfig>(props.result);
     useEffect(() => {
        setResult(props.result);
        setErrorMessage(getResultErrorMessage(props.result)); 
    }, []);

    useEffect(() => {
        setResult(props.result);
        setErrorMessage(getResultErrorMessage(props.result)); 
    }, [props.result]);

    const getResultErrorMessage = (result: any) => {
        if (result && result.gpJobStatus && !result.gpJobStatus.success) {
            return result.gpJobStatus[props.serviceResultConfig.errorMessageField]
        } 
        return '';
    }

    return (
        <Grid style={{ marginTop: '20px', marginBottom: '20px', width: '100%' }}>
            <Typography className={'text'} style={{ fontWeight: 'bold' }}>
                {props.serviceResultConfig.resultLabel}
            </Typography>
            {Object.keys(props.serviceResultConfig.labels).map((key) => {
                return (
                    <Grid container key={key} style={{ marginBottom: '10px', display: 'flex', flexDirection: 'row' }}>
                        <Typography className={'text'} >
                            {props.serviceResultConfig.labels[key]}
                        </Typography>
                        { key === 'incomingNumber' && result && (result as any)[key] ? (
                        <Typography className={'text-highlight'} >
                            {result && (result as any)[key] ? (result as any)[key] : ""}
                        </Typography>):null }
                    </Grid>
                );
            })}
            {errorMessage ? (
                <Grid container item xs={12} style={{ padding: '8px'}}>
                    <Grid item xs={12} style={{ padding: '8px'}}>
                        <Typography className={'text-highlight red'}>{props.serviceResultConfig.errorFileValidation}</Typography>
                    </Grid>  
                    <Grid item xs={12} style={{ padding: '8px'}}>
                        <CopyTextField value={errorMessage} label="Error Message" />
                    </Grid> 
                </Grid> 
            ) : null}
            {props.serviceResultConfig.resetButtonLabel?
            <Button className={'submit-button'} variant="contained" onClick={()=>
            {
                if(props.setService && props.serviceKey) {
                    ActionsControllerEIT.instance?.resetService(props.serviceKey, null)
                    props.setService(props.serviceKey)
                }
            }}>{props.serviceResultConfig.resetButtonLabel}</Button>:null}
        </Grid>
    );
};

export default ResultStep;
