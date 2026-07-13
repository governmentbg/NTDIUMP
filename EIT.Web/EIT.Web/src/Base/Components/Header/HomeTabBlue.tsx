import * as React from 'react';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import CardActions from '@mui/material/CardActions';
import CardContent from '@mui/material/CardContent';
import Grid from '@mui/material/Grid';
import Button from '@mui/material/Button';
import { IconButton } from '@mui/material'; 
import Typography from '@mui/material/Typography';
import CropSquareIcon from '@mui/icons-material/CropSquare';
import MapOutlinedIcon from '@mui/icons-material/MapOutlined';
import { IButtonInfo } from '../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/Base/interfaces/reducers/IAppConfig';
import UrlHelper from '../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/Base/helpers/UrlHelper';
import parse from 'html-react-parser';
import ActionsController from '../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/ActionsController/ActionsController';
import { IUrlInfo } from '../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/Base/interfaces/reducers/IAppConfig';

export interface HomeTabProps {
  home:IHomeData
}

export interface IHomeData {
    description: string 
    linkLabel: string 
    linkValue: string 
    leftIconUrl: IUrlInfo
    centerIconUrl: IUrlInfo
    rightIconUrl: IUrlInfo
    headerTitle:  string; 
    homeLabel: string; 
    mapLabel: string; 
    
    languageTooltip: string;
    languageLabel: string;
    language: { [key: string]: string };
    registersLabel: string; 
    servicesLabel: string; 
    profileLabel: string; 
    systemInfoLabel:  string; 
    ntdLabel: string; 
    sessionDialogTitle: string; 
    sessionDialogLabel: string; 
    loginButtonLabel: string; 
    feedbackLabel: string;
    newsLabel: string;
    downloadDocumentButton: IButtonInfo,
    downloadDocumentRegulator: IUrlInfo,
    downloadDocumentOperator: IUrlInfo,
    downloadDocumentAdmin: IUrlInfo,
    downloadDocumentPublic: IUrlInfo,
    downloadDocumentMunicipality: IUrlInfo,
}

const HomeTab : React.FunctionComponent<HomeTabProps> = (props: HomeTabProps) => {
    return (
        <Grid container style={{ width: '100%', height: 'auto' }}>
            <Card sx={{ height: '95px', marginTop: '2px', minWidth: "100%", marginLeft: '2px', display: "inline-block", justifyContent: "center", alignItems: "center" }}>
               <Grid container xs={12}>
                    <Grid item xs={4} alignItems={"center"} justifyContent={'center'} style={{ textAlign: "center", fontSize: "14px", height: "60px" }}>
                         <img src={ UrlHelper.getUrlPath( props.home.leftIconUrl,  window.configUrl)} style={{ maxHeight: "60px", marginLeft: 10, }}
                                    />
                    </Grid>
                     <Grid item xs={4} alignItems={"center"} justifyContent={'center'} style={{ textAlign: "center", fontSize: "14px", height: "60px"}}>
                          <img src={UrlHelper.getUrlPath( props.home.centerIconUrl,  window.configUrl)} style={{ maxHeight: "60px", marginLeft: 5, }}
                                        />
                    </Grid>
                     <Grid item xs={4} alignItems={"center"} justifyContent={'center'} style={{ textAlign: "center", fontSize: "14px", height: "60px"}}>
                         <img src={UrlHelper.getUrlPath( props.home.rightIconUrl,  window.configUrl)} style={{ maxHeight: "60px", marginLeft: 5, }}
                                        />
                    </Grid>
                    <Grid item xs={12}>
                        <span style={{ fontSize: 11, marginLeft: "10%", maxWidth: "80%", textAlign: "center", float: "left", lineHeight: 1.1, color: "#232322" }} >
                            {props.home.description}
                        </span>
                    </Grid>
                    <Grid item xs={12}>
                        <div style={{ marginRight: 10, float: "right", bottom: 0, right: 0, fontSize: 11, lineHeight: 1.1, marginTop: '-10px', color: "#232322"}} >
                            {props.home.linkLabel}
                            <a href={`mailto:${props.home.linkValue}`} >{props.home.linkValue}</a>
                        </div>
                    </Grid>
                  
               </Grid>
            </Card>
        </Grid>
    )
    
}



export default HomeTab