import React, { useState } from 'react';
import { Geometry } from '@arcgis/core/geometry';
import MapView from '@arcgis/core/views/MapView';
import { ChildObject, IConfig } from './PreviewProject';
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
  FormControlLabel
} from '@mui/material';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import bgLocale from 'date-fns/locale/bg';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import FieldHelper from '../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/Base/helpers/FieldsHelper';
import Graphic from '@arcgis/core/Graphic';
import Field from '@arcgis/core/layers/support/Field';
interface Props {
    config: IConfig;
    child: ChildObject;
    index: number;
    isMobile: boolean;
}

const ChildComponentPreview: React.FC<Props> = ({config,isMobile, child, index }) => {

    
    const renderFields = () => {  
        var childObj = {...child};
        var fields = isMobile? config.mobilenetworks.fields : config.fixednetworks.fields
        Object.keys(fields).map(key=> {
            if(fields[key].type == 'date' && childObj[key]) {
                childObj[key] = FieldHelper.formatValueByType(childObj[key], 'date');
            }
            if(fields[key].type == 'domain' && childObj[key]) {
                childObj[key] = fields[key].options ? fields[key].options[childObj[key]] : childObj[key];
            }
        })
        return <Grid container> {Object.entries(fields).map(([key, field]) => {
            if( key != 'geometry') {
                return (
                    <Grid
                        container
                        item
                        className={'item-row'}
                        style={{ padding: '8px'}}
                        >
                        <Grid
                            item
                            className={'item-row-title'}
                            xs={4}
                        >
                            <Typography
                                variant="overline"
                            >{`${field.label}:`}</Typography>
                        </Grid>
                        <Grid 
                            item
                            className={'item-row-value'}
                            xs={8}> 
                                <Typography
                                    variant="overline"
                                    maxHeight="inherit"
                                >{childObj[key]}</Typography>
                        </Grid>
                    </Grid>
                );
            }
        })}</Grid>
    };

    return renderFields();
};

export default ChildComponentPreview;
