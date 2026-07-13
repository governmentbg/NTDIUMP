import React, { useEffect, useState } from 'react';
import { Typography, Grid, IconButton, Link, Box } from '@mui/material';
import ActionsController from '../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/ActionsController/ActionsController';
import { appConfig } from '../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/Base/configs/appConfig';
import axios from 'axios';
import {
    IUrlInfo,
} from '../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/Base/interfaces/reducers/IAppConfig';
import UrlHelper from '../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/Base/helpers/UrlHelper';
import { QueryManager } from '../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/Base/QueryManager';
import * as query from '@arcgis/core/rest/query.js';
import Query from '@arcgis/core/rest/support/Query';
import fileDownload from 'js-file-download';
import Loader from '../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/Base/components/Loading/Loader';

export interface IBroadbandExportConfig {
    title: string;
    mapGroupId: string;
    operationalLayerId: string;
    layerId: string;
    keyField: string;
    valueField: string;
    downloadUrl: string;
    iconFormat?: IUrlInfo;
    requirements: {
        label: string;
		documentUrl: IUrlInfo;
    }
    buttons: {
        close: {
            label: string;
            iconUrl: IUrlInfo;
        };
    };
}
interface Props {
    config: IBroadbandExportConfig;
    panelKey: string;
}
interface IDownloadData {
    url: string;
    label: string;
}

const ExportPanel: React.FC<Props> = ({ config, panelKey }) => {
    const [loading, setLoading] = useState<boolean>(false);
    const [data, setData] = useState<Array<IDownloadData>>([]);
    useEffect(() => {
        const url = appConfig.data.mapGroups?.[config.mapGroupId].operationalLayers?.[config.operationalLayerId]
            .layers?.[config.layerId].url as string;
        setLoading(true);
        const queryObject = {
            outFields: [config.keyField, config.valueField],
            where: '1=1',
            returnGeometry: false,
        } as Query;
        QueryManager.fetch(url, queryObject, query.executeQueryJSON)
            .then((response) => {
                setLoading(false);
                if (response.features && response.features.length > 0) {
                    const formattedOptions = response.features.map((item: any) => {
                        return {
                            url: `${config.downloadUrl}${item.attributes[config.keyField]}`,
                            label: item.attributes[config.valueField],
                        } as IDownloadData;
                    });
                    setData(formattedOptions);
                } else {
                    setData([]);
                }
            })
            .catch((error) => {
                setLoading(false);
            });
    }, []);

    const handleCloseButton = () => {
        ActionsController.trigger({
            activity: 'buttonClicked',
            buttonPath: `panels/${panelKey}/closeButton`,
        });
    };
    const downloadDocument = (downloadUrl: string, documentId: string) => {
        axios
            .get(downloadUrl, {
                responseType: 'blob',
                headers: { 'Access-Control-Allow-Origin': '*', 'Content-Type': 'application/json' },
                withCredentials: true,
            })
            .then((response) => {
                if (response.data) {
                    fileDownload(response.data, `${documentId}.zip`);
                }
            })
            .catch((error) => {
                console.log('Error downloading document:', error);
            });
    };
    return (
        <Box className={'content-panel'}>
           {loading ? (
                <Loader size="60px" />
            ) : null}
            <Grid container>
                <Grid item xs={12} style={{ textAlign: 'center', position: 'relative', paddingBottom: '16px' }}>
                    <Typography
                        className={'panel-title'}
                    >
                        {config.title}
                    </Typography>
                    <IconButton data-testid={`iconButton-close`}style={{ position: 'absolute', top: '0px', right: '0px', marginTop: '-8px' }} onClick={handleCloseButton}>
                        <img
                            style={{ height: '25px' }}
                            src={UrlHelper.getUrlPath(config.buttons.close.iconUrl as IUrlInfo, window.configUrl)}
                        />
                    </IconButton>
                </Grid>
                <Grid item xs={12} style={{ padding: '5px' }}>
                    <Link href={UrlHelper.getUrlPath(config.requirements.documentUrl, window.configUrl)} target="_blank" rel="noreferrer" className={'link'}>
                        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                            <g clipPath="url(#clip0_11813_132811)">
                                <path opacity="0.87" d="M17 7H13V9H17C18.65 9 20 10.35 20 12C20 13.65 18.65 15 17 15H13V17H17C19.76 17 22 14.76 22 12C22 9.24 19.76 7 17 7ZM11 15H7C5.35 15 4 13.65 4 12C4 10.35 5.35 9 7 9H11V7H7C4.24 7 2 9.24 2 12C2 14.76 4.24 17 7 17H11V15ZM8 11H16V13H8V11Z" fill="#0288D1"/>
                            </g>
                            <defs>
                                <clipPath id="clip0_11813_132811">
                                    <rect width="24" height="24" fill="white"/>
                                </clipPath>
                            </defs>
                        </svg>
                    {config.requirements.label}</Link>
                </Grid>
           
                {data.map((item, index) => {
                    return (
                        <Grid item xs={6} style={{ padding: '5px' }}>
                            <Link className={'link'} key={`download-data-${index}`} href={"#"} onClick={() => downloadDocument(item.url, item.label)} underline="hover">
                                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                                    <g clipPath="url(#clip0_11813_132811)">
                                        <path opacity="0.87" d="M17 7H13V9H17C18.65 9 20 10.35 20 12C20 13.65 18.65 15 17 15H13V17H17C19.76 17 22 14.76 22 12C22 9.24 19.76 7 17 7ZM11 15H7C5.35 15 4 13.65 4 12C4 10.35 5.35 9 7 9H11V7H7C4.24 7 2 9.24 2 12C2 14.76 4.24 17 7 17H11V15ZM8 11H16V13H8V11Z" fill="#0288D1"/>
                                    </g>
                                    <defs>
                                        <clipPath id="clip0_11813_132811">
                                            <rect width="24" height="24" fill="white"/>
                                        </clipPath>
                                    </defs>
                                </svg>
                                {item.label}
                            </Link>
                        </Grid>
                    );
                })}
            </Grid>
        </Box>
    );
};

export default ExportPanel;
