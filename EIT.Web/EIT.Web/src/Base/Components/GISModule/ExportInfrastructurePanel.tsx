import React, { useState } from 'react';
import { Link, Button, Typography, Grid, IconButton, Card, CardContent, Box } from '@mui/material';
import ActionsController from '../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/ActionsController/ActionsController';
import { IAutocompleteFilterGroup, IButtonInfo, IUrlInfo } from '../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/Base/interfaces/reducers/IAppConfig';
import UrlHelper from '../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/Base/helpers/UrlHelper';
import SearchField from '../SearchInfrastructure/SearchField';
import axios from 'axios';
import fileDownload from 'js-file-download';
import Loader from '../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/Base/components/Loading/Loader';

interface Config {
    title: string;
    description: string;
    submitServiceUrl: string;
    statusUrl: string;
    documentInfoUrl: string;
    loadingLabel: string;
    downloadUrl: string;
    jobTimeoutInMinutes: number;
    cardFileName: string;
    cardFileSize: string;
    errorApiMsg: string;
    successApiMsg: string;
    emptyResultMsg: string;
    operatorAutocomplete: {
        label: string;
        fieldName: string;
        staticQueryParam: string;
        autocompleteGroups: Array<IAutocompleteFilterGroup>;
    },
    searchButton: IButtonInfo
    searchMapButton: IButtonInfo;
    closeButton: IButtonInfo
}

interface Props {
    config: Config;
    panelKey: string;
}

interface IFiltersValues {
    [key: string]: string | number | null | undefined;
}

interface IStatusApiResponse {
    serviceId: string;
    executionStatus: string;
    errorMessage: string;
    incomingNumber: string;
    eDeliveryNumber: string;
}


interface ISubmitServiceApiResponse {
    serviceId: string;
    errorMessage: string;
}

interface IDocumentInfoApiResponse {
    serviceId: string;
    id: number;
    index: number;
    name: string;
    type: string;
    size: number;
    formattedSize: string;
    errorMessage: string;
}

interface IResult {
    name: string;
    type: string;
    size: number;
    formattedSize: string;
    url: string;
}

const ExportInfrastructurePanel: React.FC<Props> = ({ config, panelKey }) => {
    const [loading, setLoading] = useState<boolean>(false);
    const [error, setError] = useState<string>("");
    const [success, setSuccess] = useState<string>("");
    const [empty, setEmpty] = useState<string>("");
    const [filterValues, setFilterValues] = useState<IFiltersValues>({});
    const [result, setResult] = useState<IResult>({} as IResult);

    const handleCloseButton = () => {
        ActionsController.trigger({
            activity: 'buttonClicked',
            buttonPath: `panels/${panelKey}/closeButton`,
        });
    };

    const onFilterChangedAutocomplete = (value: any, filterKey: string, currentConf: any) => {
        const filtersChange = { ...filterValues };
        if (value) {
            filtersChange[filterKey] = value
        } else {
            delete filtersChange[filterKey];
        }
        setFilterValues(filtersChange);
        resetData();
    };

    const resetData = () => {
        setError("");
        setSuccess("");
        setEmpty("");
        setResult({} as IResult);
    }

    const generateDataAsync = async (networkoperatorid: string, url: string) => {
        try {
            const _url = `${url}/?munId=${networkoperatorid}`;
            const { data } = await axios.get<ISubmitServiceApiResponse>(_url);
            const serviceId = data?.serviceId;
            if (serviceId) {
                return serviceId;
            }
            const errMsg = data?.errorMessage || config.errorApiMsg;
            throw new Error(errMsg);
        } catch (err: any) {
            const errMsg = err?.response?.data?.errorMessage || err?.errorMessage || config.errorApiMsg;
            throw new Error(errMsg);
        }
    };

    const checkStatusAsync = async (serviceId: string, url: string, maxMinutes: number) => {
        const endTime = Date.now() + maxMinutes * 60 * 1000;
        return new Promise<any>((resolve, reject) => {
            const checkStatus = async () => {
                if (Date.now() > endTime) {
                    clearInterval(timer);
                    return reject(new Error);
                }
                try {
                    const { data } = await axios.get<IStatusApiResponse>(`${url}/${serviceId}`);
                    const status = data?.executionStatus;
                    if (status === "Completed") {
                        clearInterval(timer);
                        return resolve(data);
                    }
                    if (status === "EmptyResult") {
                        clearInterval(timer);
                        return resolve(data);
                    }
                    if (status === "Failed") {
                        clearInterval(timer);
                        return reject(new Error);
                    }
                } catch (err) {
                    clearInterval(timer);
                    return reject(err);
                }
            };

            const timer = setInterval(checkStatus, 10000);
            checkStatus();
        });
    };

    const getDocumentInfoAsync = async (serviceId: string, url: string) => {
        try {
            const _url = url.replace("{ServiceId}", serviceId);
            const { data } = await axios.get<IDocumentInfoApiResponse[]>(_url);
            const name = data && data.length && data[0]?.name;
            if (name) {
                return data[0];
            }
            const errMsg = (data as any)?.errorMessage || config.errorApiMsg;
            throw new Error(errMsg);
        } catch (err: any) {
            const errMsg = err?.response?.data?.errorMessage || err?.errorMessage || config.errorApiMsg;
            throw new Error(errMsg);
        }
    };

    const handleSubmitAsync = async () => {
        if (!filterValues["networkoperatorid"]) {
            return;
        }

        try {
            setLoading(true);
            resetData();
            const serviceId = await generateDataAsync(filterValues["networkoperatorid"] as string, config.submitServiceUrl);
            if (serviceId) {
                const data: IStatusApiResponse = await checkStatusAsync(serviceId, config.statusUrl, config.jobTimeoutInMinutes);
                if(data?.executionStatus === "EmptyResult") {
                    setEmpty(config.emptyResultMsg)
                    setLoading(false);
                    setError("");
                    setSuccess("")
                    setResult({} as IResult);
                }
                if (data?.executionStatus === "Completed" && data?.serviceId) {
                    const documentData = await getDocumentInfoAsync(serviceId, config.documentInfoUrl);
                    const res: IResult = {
                        name: documentData.name,
                        size: documentData.size,
                        url: config?.downloadUrl?.replace("{ServiceId}", serviceId).replace("{Id}", `${documentData?.id}`),
                        formattedSize: documentData.formattedSize,
                        type: documentData.type
                    }
                    setLoading(false);
                    setSuccess(config.successApiMsg);
                    setEmpty("")
                    setError("");
                    setResult(res);
                }
            }
        } catch (err) {
            setLoading(false);
            const errMsg = err?.response?.data?.message || err?.message || config.errorApiMsg;
            setError(errMsg);
            setSuccess("");
            setEmpty("");
            setResult({} as IResult);
        }
    };

    const handleClick = (e: React.MouseEvent, url: string, name: string) => {
        e.preventDefault();
        setLoading(true);
        setError("");
        axios.get(url, {
            headers: { 'Access-Control-Allow-Origin': '*' },
            responseType: 'blob',
        })
            .then((data) => {
                fileDownload(data.data, name);
            }).catch((err) => {
                console.log(err)
                setError(config.errorApiMsg);
            }).finally(() => {
                setLoading(false);
            });
    };


    const renderResult = () => {
        const name = config.cardFileName + result?.name;
        const size = config.cardFileSize + Math.round((result?.size / (1024 * 1024)) * 100) / 100 + " MB";
        return (
            <Grid item xs={12}>
                <Card sx={{ width: "100%", backgroundColor: "beige" }}>
                    <CardContent>
                        <Grid item xs={12} p="0px 9px">
                            <Typography sx={{
                                wordBreak: "break-word",
                                overflowWrap: "anywhere",
                                whiteSpace: "normal",
                                fontSize: "12px"
                            }}>
                                {name}
                            </Typography>
                        </Grid>
                        <Grid item xs={12} p="0px 9px">
                            <Typography sx={{
                                wordBreak: "break-word",
                                overflowWrap: "anywhere",
                                whiteSpace: "normal",
                                fontSize: "12px"
                            }}>
                                {size}
                            </Typography>
                        </Grid>
                        <Grid item xs={12} p="0px 9px">
                            <Link key={`att2-${result.name}`}
                                component="button"
                                textAlign="start"
                                onClick={(e) => handleClick(e, result.url, result.name)}
                                sx={{
                                    width: "100%",
                                    wordBreak: "break-word",
                                    overflowWrap: "anywhere",
                                    whiteSpace: "normal",
                                }}>
                                {result.name}
                            </Link>
                            {/* <Link key={`att-${result.name}`}
                                href={`${result.url}`}
                                target="_blank" rel="noopener"
                                underline="hover" download
                                sx={{
                                    width: "100%",
                                    wordBreak: "break-word",
                                    overflowWrap: "anywhere",
                                    whiteSpace: "normal",
                                }}>
                                {result.name}
                            </Link> */}
                        </Grid>
                    </CardContent>
                </Card>
            </Grid>
        )
    }


    return (
        <Box className={'content-panel'}>
            {loading ? (
                <Loader size="60px" title={config.loadingLabel}/>
            ) : null}
            <Grid container spacing={2}>
                <Grid item xs={12} style={{ textAlign: 'center', position: 'relative', paddingBottom: '15px' }}>
                    <Typography
                        className={'panel-title'}
                    >
                        {config.title}
                    </Typography>
                    <IconButton  data-testid={`iconButton-close`} style={{ position: 'absolute', top: '0px', right: '0px', marginTop: '8px' }} onClick={handleCloseButton}>
                        <img
                            style={{ height: '25px' }}
                            src={UrlHelper.getUrlPath(config.closeButton.iconUrl as IUrlInfo, window.configUrl)}
                        />
                    </IconButton>
                </Grid>
                <Grid item xs={12} style={{ textAlign: 'center', paddingBottom: '15px' }}>
                    <Typography
                        className={'text'}
                    >
                        {config.description}
                    </Typography>
                </Grid>
               
                <Grid item xs={12}>
                    <SearchField
                        autocompleteoptions={config.operatorAutocomplete.autocompleteGroups}
                        fieldName={config.operatorAutocomplete.fieldName}
                        onChangeValue={onFilterChangedAutocomplete}
                        geometry={undefined}
                        label={config.operatorAutocomplete.label}
                        value={filterValues[config.operatorAutocomplete.fieldName] as string}
                        staticQueryParam={config.operatorAutocomplete.staticQueryParam} />
                </Grid>
                {error ?
                    <Grid item xs={12} sx={{ textAlign: 'center' }}>
                        <Typography className={'text-highlight red'}>{error}</Typography>
                    </Grid> : null}
                <Grid item xs={12} alignItems={'center'} justifyContent={"center"} style={{ display: 'flex'}}>
                    <Button variant="contained"
                        className={'submit-small-button'}
                        onClick={handleSubmitAsync}
                        disabled={!filterValues["networkoperatorid"] || success ? true : false}
                        style={{ minWidth: '150px', width: '210px' }}>
                        {config.searchButton.label}
                    </Button>
                </Grid>
                {success ?
                    <Grid item xs={12} sx={{ padding: '16px', textAlign: 'center' }}>
                        <Typography className={'text-highlight green'}>{success}</Typography>
                    </Grid> : null}
                {empty ?
                    <Grid item xs={12} sx={{ padding: '16px', textAlign: 'center' }}>
                        <Typography className={'text'}>{empty}</Typography>
                    </Grid> : null}

                {result?.name ? renderResult() : null}
            </Grid>
        </Box>
    );
};

export default ExportInfrastructurePanel;