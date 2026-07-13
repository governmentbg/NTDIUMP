import { SxProps } from '@mui/material';

export const updateActionLabelSx: SxProps = {
    width: '100%',
    display: 'inline-block',
    overflow: 'hidden',
    whiteSpace: 'nowrap',
    textOverflow: 'ellipsis',
    fontFamily: 'Arial, Helvetica, sans-serif',
    color: '#7F7F7F',
    textTransform: 'none',
    letterSpacing: "0.06em",
    lineHeight: "1"
}

export const buttonSx = {
    minWidth: '100px',
    margin: '5px',
    fontSize: "11px",
    lineHeight: "1"
}

export const actionsWrapperSx: SxProps = {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-around",
    border: "1px solid lightgray",
    borderRadius: "4px",
    padding: "0px 0px 0px 16px !important",
    marginLeft: "16px",
    marginTop: "15px"
}

export const buttonGroupSx: SxProps = {
    minWidth: '100px',
    margin: '0px 5px 10px 5px',
    fontSize: "10px",
    width: "155px",
    maxHeight: "40px",
    height: "40px",
    lineHeight: "1"
};

