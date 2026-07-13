import * as React from 'react';
import { MenuItem, Select, FormControl, SelectChangeEvent, InputLabel, OutlinedInput } from '@mui/material';
import { ICodedValues, IFieldInfo } from '../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/Base/interfaces/reducers/IAppConfig';

interface Props {
    options: Array<ICodedValues>;
    id: string;
    handleOnBlur: Function;
    field: IFieldInfo | undefined;
    value: string | number;
    errorMessage?: any;
    disabled?: boolean;
    menuStyle?: React.CSSProperties;
    label?: string;
    required?: boolean;
}

const labelStyle: React.CSSProperties = {
    fontSize: 15,
    backgroundColor: "white",
    padding: "0px 5px !important",
    marginLeft: "10px !important"
}

const SelectPicker: React.FunctionComponent<Props> = (props: Props) => {
    const hangleOnChange = (event: SelectChangeEvent) => {
        props.handleOnBlur(event.target.value, props.field);
    };

    return (
        <FormControl
            id={props.id}
            fullWidth
            variant="outlined"
            required={props.required ? true : false}
            sx={{ width: "100%" }}>
            <InputLabel className={"labelCreatePanel"} id={"simple-select-label" + props.label}>{props.label || ""}</InputLabel>
            <Select
                labelId={"simple-select-label" + props.label}
                required={props.required ? true : false}
                disabled={props.disabled ? true : false}
                className={"textFieldCreatePanel"}
                style={{ height: '40px'}}
                inputProps={{ style: labelStyle }}
                value={props.value}
                variant={'outlined'}
                error={props.errorMessage ? true : false}
                label={props.label || ""}
                input={<OutlinedInput label={props.label} data-testid={`selectInput-${props.id}`}  className={'textFieldCreatePanel'} />}
                MenuProps={{
                    style: props.menuStyle ? { ...props.menuStyle } : { maxHeight: 400 },
                }}
                onChange={hangleOnChange}
            >
                {props.options.map((item: ICodedValues, index: number) => {
                    return (
                        <MenuItem key={'menu-item-' + index} value={item["code"]} title={`${item["name"]}`}>
                            {item["name"]}
                        </MenuItem>
                    )
                })}
            </Select>
        </FormControl>
    );
}

export default SelectPicker;