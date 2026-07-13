import React, { useEffect, useState } from 'react';
import {
    TextField,
    MenuItem,
    Select,
    InputLabel,
    FormControl,
    Checkbox,
    ListItemText,
    OutlinedInput,
    Button,
    Typography,
    Grid,
    FormControlLabel,
    Box,
    IconButton
} from '@mui/material';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import bgLocale from 'date-fns/locale/bg';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import Sketch from '@arcgis/core/widgets/Sketch';
import GraphicsLayer from '@arcgis/core/layers/GraphicsLayer';
import SimpleLineSymbol from '@arcgis/core/symbols/SimpleLineSymbol';
import SimpleFillSymbol from '@arcgis/core/symbols/SimpleFillSymbol';
import SimpleMarkerSymbol from '@arcgis/core/symbols/SimpleMarkerSymbol';
import ActionsController from '../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/ActionsController/ActionsController';
import { appConfig } from '../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/Base/configs/appConfig';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import axios from 'axios';
import Loader from '../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/Base/components/Loading/Loader';
import UrlHelper from '../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/Base/helpers/UrlHelper';
import { IButtonInfo, IUrlInfo } from '../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/Base/interfaces/reducers/IAppConfig';
import ClearIcon from '@mui/icons-material/Clear';

interface OwnProps {
    config: IMetadataSearchConfig;
    panelKey: string
}
interface IMetadataSearchConfig  {
    title: string;
    url: string;
    fields: {
        keywords: {
            label: string
        },
        revisiondate: {
            label: string;
            
        }
    },
    successMessage: string,
    failureMessage: string;
    errorMessage: string;
    buttons: {
        submit: IButtonInfo;
        close: IButtonInfo;
    }
				
}
interface IResponseData {
    issuccessful: boolean;
    message: string;
    count: number;
}

type Props = OwnProps;
const OpenDataSearchPanel = ({config, panelKey} : Props) => {
    const [loading, setLoading] = useState(false)
    const [formValues, setFormValues] = useState<Record<string, any>>({});
    const [ success, setSuccess] = useState(false)
    const [ message, setMessage] = useState('')

    useEffect(() => {
      
    }, []);
   
    const handleCloseButton = () => {
        ActionsController.trigger({
            activity: 'buttonClicked',
            buttonPath: `panels/${panelKey}/close`,
        });
    };

    const handleChange = (key: string, value: any) => {
        setFormValues((prev) => ({ ...prev, [key]: value }));
    };

    const submit = () => {
        setLoading(true)
        setMessage('')
        axios.post(config.url, formValues).then(response=>{
            const responseData = response.data as IResponseData;
            setLoading(false);
            if(responseData.issuccessful && responseData.count) {
                setMessage(config.successMessage)
                setSuccess(true);
            } else {
                setMessage(config.failureMessage)
                setSuccess(false);
            }
        }).catch(error=>{
            console.error(error);
            setLoading(false);
            setSuccess(false);
            setMessage(config.errorMessage);
        })
    }

    return (
         <Box className={'content-panel'}>
            {loading ? <Loader size="60px" /> : null}
            <Grid container spacing={2}>
                <Grid item xs={12} style={{ textAlign: 'center', position: 'relative', paddingBottom: '15px' }}>
                    <Typography className={'panel-title'}>{config.title}</Typography>
                    <IconButton
                        style={{ position: 'absolute', top: '0px', right: '0px', marginTop: '8px' }}
                        onClick={handleCloseButton}>
                        <img
                            style={{ height: '25px' }}
                            src={UrlHelper.getUrlPath(config.buttons.close.iconUrl as IUrlInfo, window.configUrl)}
                        />
                    </IconButton>
                </Grid>
                <Grid item xs={12}>
                    <TextField
                        className={"textFieldCreatePanel" }
                        label={config.fields.keywords.label}
                        fullWidth
                        InputLabelProps={{ className: 'labelCreatePanel' }}
                        onChange={(e) => handleChange("keywords", e.target.value)}
                    />
                </Grid>
                <Grid item xs={12}>
                    <LocalizationProvider dateAdapter={AdapterDateFns} adapterLocale={bgLocale}>
                        <DatePicker
                            className={'datePickerCreatePanel'}
                            label={config.fields.revisiondate.label}
                            slotProps={{
                                textField: {
                                    
                                    inputProps: {'data-testid':`datePicker-opendata`},
                                    style: { width: '100%' },
                                    className: 'textFieldCreatePanel',
                                    InputLabelProps: { className: 'labelCreatePanel' },
                                    // InputProps: {
                                    //     endAdornment: (
                                    //     <IconButton
                                    //         onClick={() => handleChange('revisiondate', null)}
                                    //         aria-label="clear date"
                                    //         size="small"
                                    //     >
                                    //         <ClearIcon fontSize="small" />
                                    //     </IconButton>
                                    //     )
                                    // }
                                },
                            }}
                            value={formValues['revisiondate']? new Date(formValues['revisiondate'] as number) : null}
                            onChange={(newValue) => handleChange('revisiondate', newValue? newValue.getTime(): null )}
                        />
                    </LocalizationProvider>
                </Grid>
                {message?
                 <Grid item xs={12} display={'flex'} justifyContent={'center'} alignItems={'center'}>
                    <Typography className={success?'text green': 'text red'}>{message}</Typography>
                 </Grid>: null}
                <Grid item xs={12} display={'flex'} justifyContent={'center'} alignItems={'center'}>
                    <Button
                        variant="contained"
                        onClick={submit}
                        className={'submit-button'} >
                            {config.buttons.submit.label}
                    </Button>
                </Grid>
                
            </Grid>
        </Box>
    );
};

export default OpenDataSearchPanel;
