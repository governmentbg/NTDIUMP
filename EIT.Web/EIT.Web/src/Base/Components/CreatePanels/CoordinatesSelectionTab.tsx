import { Grid, TextField, Button, Typography, IconButton } from '@mui/material';
import React, { useEffect } from 'react';
import UrlHelper from '../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/Base/helpers/UrlHelper';
import {
    IUrlInfo,
    SourceActivityEnumNEW,
} from '../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/Base/interfaces/reducers/IAppConfig';
import ActionsController from '../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/ActionsController/ActionsController';
import { Point, Polygon } from '@arcgis/core/geometry';
import EventsManager from '../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/ActionsController/EventsManager';
import * as geometryEngine from '@arcgis/core/geometry/geometryEngine';

interface OwnProps {
    coordinatesConfig: any;
    type: 'point' | 'polygon';
    setGeometry: Function;
    locationDescription: string;
    setLocationDescription: Function;
}

type Props = OwnProps;

const CoordinatesSelectionTab = (props: Props) => {
    const [coordinates, setCoordinates] = React.useState<string>('');
    const [error, setError] = React.useState<string>('');

    const handleClick = (event: React.MouseEvent<HTMLButtonElement>, key: string) => {
        console.log(coordinates.split('\n'));
        const coordinatesArray = coordinates.split('\n').map((coord) => {
            let singleCoordinates = new Array();
            if (coord.includes(',')) {
                coord.split(',').forEach((c) => {
                    singleCoordinates.push(c.trim());
                });
            } else {
                coord.split(' ').forEach((c) => {
                    singleCoordinates.push(c.trim());
                });
            }

            return singleCoordinates;
        });

        let geometry = {};
        switch (props.type) {
            case 'point':
                if (coordinatesArray.length !== 1) {
                    setError(props.coordinatesConfig.errorMessagePoint);
                    return;
                }
                geometry = new Point({
                    x: parseFloat(coordinatesArray[0][0]),
                    y: parseFloat(coordinatesArray[0][1]),
                    spatialReference: { wkid: 7804 }, 
                });
                break;
            case 'polygon':
                if (coordinatesArray.length < 3) {
                    setError(props.coordinatesConfig.errorMessagePolygon);
                    return;
                }
                geometry =  geometryEngine.simplify(new Polygon({
                    rings: [coordinatesArray],
                    spatialReference: { wkid: 7804 }, 
                }));
                break;
            default:
                setError('');
                return;
        }
        props.setGeometry(geometry);
    };

    const handleOnChange = (value: string) => {
        setCoordinates(value);
    };

    return (
        <Grid container spacing={2}>
            <Grid item xs={12}>
                <TextField
                    label={props.coordinatesConfig.fields['coordinates'].label}
                    title={props.coordinatesConfig.hint}
                    autoComplete="location-coordinates-selection"
                    id="location-coordinates-selection"
                    onChange={(event) => {
                        handleOnChange(event.target.value);
                    }}
                    fullWidth
                    multiline
                    rows={4}
                    
                    inputProps={{'data-testid':`textInput-coordinates-selection`}}
                    className={'multiFieldCreatePanel'}
                    InputLabelProps={{className:'labelCreatePanel'}}
                />
            </Grid>
            <Grid item xs={12}>
                <TextField
                    label={props.coordinatesConfig.fields['locationdescription'].label}
                    autoComplete="location-description"
                    id="location-description"
                    onChange={(event) => {
                        props.setLocationDescription(event.target.value);
                    }}
                    value={props.locationDescription}
                    fullWidth
                    multiline
                    rows={3}
                    inputProps={{'data-testid':`textInput-location-description`}}
                    className={'multiFieldCreatePanel'}
                    InputLabelProps={{className:'labelCreatePanel'}}
                />
            </Grid>
            <Grid>{error ? <Typography>{error}</Typography> : null}</Grid>
            <Grid item xs={12} style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '16px' }}>
                <Button
                    key={"validateCoordinates"}
                    className={'submit-small-button'}  
                    data-testid={`button-validate`}
                    variant="contained"
                    onClick={(event) => {
                        handleClick(event, "validateCoordinates");
                    }}>
                    {props.coordinatesConfig.buttons["validateCoordinates"].label}
                </Button>
                <IconButton 
                    className={'small-button primary'}
                    data-testid={`iconButton-zoom`}
                    onClick={(event) => { handleClick(event, "zoomToCoordinates"); }} >
                        <img style={{ height: '25px' }} src={UrlHelper.getUrlPath(props.coordinatesConfig.buttons["zoomToCoordinates"].iconUrl as IUrlInfo, window.configUrl)} />
                </IconButton>
            </Grid>
        </Grid>
    );
};

export default CoordinatesSelectionTab;
