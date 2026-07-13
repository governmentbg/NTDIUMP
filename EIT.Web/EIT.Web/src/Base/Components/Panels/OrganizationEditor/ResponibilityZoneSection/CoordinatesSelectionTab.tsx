import { Grid, TextField, Button, Typography, IconButton } from '@mui/material';
import React, { useEffect } from 'react';
import UrlHelper from '../../../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/Base/helpers/UrlHelper';
import {
    IUrlInfo,
    SourceActivityEnumNEW,
} from '../../../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/Base/interfaces/reducers/IAppConfig';
import { ICoordinates } from '../IOrganizationEditor';
import ActionsController from '../../../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/ActionsController/ActionsController';
import { Point, Polygon } from '@arcgis/core/geometry';
import EventsManager from '../../../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/ActionsController/EventsManager';

interface OwnProps {
    coordinatesConfig: ICoordinates;
    type: 'point' | 'polygon';
    pointEventName?: string;
    polygonEventName?: string;
}

type Props = OwnProps;

const CoordinatesSelectionTab = (props: Props) => {
    const [coordinates, setCoordinates] = React.useState<string>('');
    const [error, setError] = React.useState<string>('');
    const numberTestString = "[0-9]*\.?[0-9]+([eE][-+]?[0-9]+)?";
    const speMap = {
        space: " ",
        tab: "\t",
        comma: ",",
        commaSpace: ", ",
        commaTab: ",\t",
    }

    useEffect(() => {

        EventsManager.on('validateCoordinates', (data) => {
            const payload = data[0];
            const features = payload[0].features;
            const geometryType = data[1].geometryType;
            ActionsController.trigger(
                {
                    activity: 'buttonClicked',
                    buttonPath: 'markValidatedCoordinates',
                },
                payload,
            );

            switch (geometryType) {
                case 'point':
                    EventsManager.emit(props.pointEventName || 'setLocationPointCoordinates',
                        features,
                    );
                    break;
                case 'polygon':
                    EventsManager.emit(props.polygonEventName || 'setResponsibilityZoneCoordinates',
                        features,
                    );
                    break;
            }
        });

    }, []);

   const getLineStringValidatorRegex = (): {[key: string]: RegExp} => {
        return {
            space: new RegExp(`^${numberTestString} ${numberTestString}$`, "g"),
            tab: new RegExp(`^${numberTestString}\t${numberTestString}$`, "g"),
            comma: new RegExp(`^${numberTestString},${numberTestString}$`, "g"),
            commaSpace: new RegExp(`^${numberTestString}, ${numberTestString}$`, "g"),
            commaTab: new RegExp(`^${numberTestString},\t${numberTestString}$`, "g"),
        }
    }

    const parseLineString = (lineString: string, regexes: {[key: string]: RegExp}): Array<number> => {
        let coordinates: Array<number> = [];
        for(let key in regexes){
            if(regexes[key].test(lineString)){
                let point = lineString.split(speMap[key])
                coordinates = [parseFloat(point[0]), parseFloat(point[1])]
            }
        }
        return coordinates;
    }
    const handleClick = (event: React.MouseEvent<HTMLButtonElement>, key: string) => {
        console.log(coordinates.split('\n'));
        var errorMsg = '';
        const coordinatesArray = coordinates.split('\n').map((coord, index) => {
            let regex = getLineStringValidatorRegex();
            let coordinates = parseLineString(coord, regex);
            if(coordinates.length != 2){
                errorMsg = `${props.coordinatesConfig.errorMessageLine} ${index + 1}`;
            }
            return coordinates;
        });
        if(errorMsg){
            setError(errorMsg);
            return;
        }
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
                geometry = new Polygon({
                    rings: [coordinatesArray],
                    spatialReference: { wkid: 7804 }, 
                });
                break;
            default:
                setError('');
                return;
        }

        setError('');
        const features = [{ attributes: {}, geometry: geometry }];
        ActionsController.trigger(
            {
                activity: SourceActivityEnumNEW.BUTTON_CLICK,
                buttonPath: `createOrganizationTab/responsibilityZoneSection/locationPicker/coordinates/${key}/${props.type}`,
            },
            [{ features: features }],
        );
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
                    className={'multiFieldCreatePanel'}
                    inputProps={{'data-testid':`textInput-coordinates` }}
                    InputLabelProps={{className:'labelCreatePanel'}}
                />
            </Grid>
            <Grid item xs={12} >{error ? <Typography className={'text-highlight red'} >{error}</Typography> : null}</Grid>
            <Grid item xs={12} style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '16px' }}>
                <Button
                    key={"validateCoordinates"}
                    className={'submit-small-button'}  
                    variant="contained"
                    data-testid={'button-validate'}
                    onClick={(event) => {
                        handleClick(event, "validateCoordinates");
                    }}
                    
                >
                    {props.coordinatesConfig.buttons["validateCoordinates"].label}
                </Button>
                <IconButton 
                    className={'small-button primary'}
                    data-testid={'iconButton-zoom'}
                    onClick={(event) => { handleClick(event, "zoomToCoordinates"); }} >
                        <img style={{ height: '25px' }} src={UrlHelper.getUrlPath(props.coordinatesConfig.buttons["zoomToCoordinates"].iconUrl as IUrlInfo, window.configUrl)} />
                </IconButton>
            </Grid>
        </Grid>
    );
};

export default CoordinatesSelectionTab;
