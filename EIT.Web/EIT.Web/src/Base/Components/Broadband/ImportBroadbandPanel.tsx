import React, { useEffect, useState } from 'react';
import {
    Box,
    Button,
    MenuItem,
    Select,
    TextField,
    Link,
    Typography,
    Grid, 
    Card,
    CardContent,
    IconButton,FormControl, InputLabel, OutlinedInput
} from '@mui/material';
import { IButtonInfo, IUrlInfo } from '../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/Base/interfaces/reducers/IAppConfig';
import UrlHelper from '../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/Base/helpers/UrlHelper';
import { appConfig } from '../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/Base/configs/appConfig';
import { QueryManager } from '../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/Base/QueryManager';
import * as query from '@arcgis/core/rest/query.js';
import Query from '@arcgis/core/rest/support/Query';
import fileDownload from 'js-file-download';
import axios from 'axios';
import { styled } from '@mui/material/styles';
import ActionsController from '../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/ActionsController/ActionsController';
import Loader from '../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/Base/components/Loading/Loader';

interface IBroadbandPanelConfig {
	title: string;
	infoLabel: string;
    mapGroupId: string;
    operationalLayerId: string;
    layerId: string;
    loadingLabel?: string;
    keyField: string;
    valueField: string;
    downloadShpUrl: string;
    downloadKmzUrl: string;
    countryLabel: string;
	countryKey: string;
    cardFileName: string;
	cardFileSize: string;
    errorMessage: string;
    errorFileMessage: string;
    errorMessageField: string;
    successMessage: string;
    fileExtensions: {
        shp: string;
        kmz: string;
    };
    keywordsLabel: string;
    insertOptionsLabel: string;
    insertOptions: {[key:string]: string};
    urls: { [key:string]: string};
    uploadDocumentUrl: string;
    documentTypes:{ [key:string]: string};
	typeLabel: string;
    regionSelectLabel: string;
	typeOptions: { [key: string] : { label: string; value: string} };
	exampleDataLabel: string;
    jobTimeoutInMinutes: number;
    statusUrl: string;
	exampleData: {
		 [key: string] :{
			textDocument: { label: string; documentUrl: { url: string; urlType: string } };
			exampleDocument: { label: string; documentUrl: { url: string; urlType: string } }
		 } 
	};
	attachButton: IButtonInfo;
	buttons: {
		close :IButtonInfo;
		import: IButtonInfo;
	}
}

interface ITypeOptions {
	[key: string] : IType;
}

interface IType { 
	label: string; 
	value: string;
}

interface IDownloadData {
    urlShp: string;
    urlKmz: string;
    key: string;
    label: string;
}

type ImportBroadbandPanelProps = {
	config: IBroadbandPanelConfig;
    panelKey: string;
}

interface IStatusApiResponse {
	error_bg: string;
    error_en: string;
    success: boolean;
    summary :{inserted: number, updated: number}
}

const UploadInput = styled('input')({
	clip: 'rect(0 0 0 0)',
	clipPath: 'inset(50%)',
	height: 1,
	overflow: 'hidden',
	position: 'absolute',
	bottom: 0,
	left: 0,
	whiteSpace: 'nowrap',
	width: 1,
});

const ImportBroadbandPanel: React.FC<ImportBroadbandPanelProps> = ({config, panelKey}) => {
    const [selectedOption, setSelectedOption] = useState<string>("mobile");
    const [loading, setLoading] = useState<boolean>(false);
    const [selectedFile, setFile] = useState<File | null>(null);
    const [selectedRegion, setSelectedRegion] = useState<string | null>(null);
    const [data, setData] = useState<Array<IDownloadData>>([]);
    const [keyword, setKeyword] = useState<string>();
    const [deleteBeforeInsert, setDeleteBeforeInsert] = useState<string>("0");
    const [message, setMessage] = useState<string>('');
    const [error, setError] = useState<boolean>(false);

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
                            urlKmz: `${config.downloadKmzUrl}${item.attributes[config.keyField]}${config.fileExtensions.kmz}`,
                            urlShp: `${config.downloadShpUrl}${item.attributes[config.keyField]}${config.fileExtensions.shp}`,
                            key: item.attributes[config.keyField],
                            label: item.attributes[config.valueField],
                        } as IDownloadData;
                    });
                    const countryOption =  { 
                        urlKmz: `${config.downloadKmzUrl}${config.countryKey}${config.fileExtensions.kmz}`,
                        urlShp: `${config.downloadShpUrl}${config.countryKey}${config.fileExtensions.shp}`,
                        key: config.countryKey,
                        label: config.countryLabel
                    } as IDownloadData;   
                    setSelectedRegion(config.countryKey);
                    setData([countryOption, ...formattedOptions]);
                } else {
                    setData([]);
                }
            })
            .catch((error) => {
                setLoading(false);
            });
    }, []);

    // const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    //     if (event.target.files && event.target.files[0]) {
    //         const uploadedFile = event.target.files[0];
    //         if (uploadedFile.type === 'text/csv') {
    //             setFile(uploadedFile);
    //         } else {
    //             alert('Only CSV files are allowed!');
    //         }
    //     }
    // };
    const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        if (event.target.files && event.target.files[0]) {
            const uploadedFile = event.target.files[0];
            const fileName = uploadedFile.name.toLowerCase();
            const fileType = uploadedFile.type;
            
            // Check both file extension and MIME type for better cross-browser support
            const isValidCsv = fileName.endsWith('.csv') || 
                            fileType === 'text/csv' || 
                            fileType === 'application/vnd.ms-excel';
            
            if (isValidCsv) {
                setFile(uploadedFile);
            } else {
                alert('Only CSV files are allowed!');
            }
        }
    };
    const handleRemoveFile = () => {
        setFile(null);
    };

   const checkJobStatusAsync = (jobId: string, url: string, maxMinutes: number) => {
		const endTime = Date.now() + maxMinutes * 60 * 1000;
	    return new Promise<string>((resolve, reject) => {
            const checkStatus = async () => {
                if (Date.now() > endTime) {
                    clearInterval(timer);
                    return reject(new Error("Timeout reached"));
                }

                try {
                    const { data } = await axios.get(`${url}/?jobId=${jobId}`);
                    const status = data?.success;
                    if (status === true || status === false) {
                        clearInterval(timer);
                        return resolve(data);
                    }

                } catch (error: any) {
                    clearInterval(timer);
                    return reject(error.response?.data);
                }
            };

            const timer = setInterval(checkStatus, 5000);
            checkStatus();
        });
    };

    const handleSubmit = (file:File, selectedType: string, keyword:string, deletebeforeinsert: boolean) => {
        if(file && selectedType) {
            setLoading(true);
            setError(false)
            setMessage('');
            const formData = new FormData();
            formData.append('files', file);

            axios.post(`${config.uploadDocumentUrl}?uploadType=${config.documentTypes[selectedType]}`, formData, { headers: { 'Content-Type': 'multipart/form-data' }, }).then(response => {
                if(response.data && response.data.itemid) {
                    var attachmentId = response.data.itemid;
                    var payload =   {
                        keywords: keyword,
                        deletebeforeinsert: deletebeforeinsert,
                        uploadedfileid: attachmentId
                    }
                    axios.post(`${config.urls[selectedType]}`, payload, { headers: { 'Content-Type': 'application/json' }, withCredentials: true }).then(res => {
                        if(res.data && res.data.jobId) {
                            const jobId = res.data.jobId;
                            checkJobStatusAsync(jobId, config.statusUrl, config.jobTimeoutInMinutes).then((response: any) => {
                                if (response.success === true) {
                                    setFile(null);
                                    setLoading(false)
                                    setMessage(config.successMessage)
                                    setError(false)
                                } else {
                                    setLoading(false)
                                    setMessage(response[config.errorMessageField] || config.errorMessage)
                                    setError(true)
                                }
                            }).catch(error => {
                                if (error.success === true) {
                                    setFile(null);
                                    setLoading(false)
                                    setMessage(config.successMessage)
                                    setError(false)
                                } else {
                                    setLoading(false)
                                    setMessage(error[config.errorMessageField] || config.errorMessage)
                                    setError(true)
                                }
                            });
                        } else {
                            setLoading(false)
                            setMessage(config.errorMessage)
                            setError(true)
                        }
                    }).catch(error => {
                        setLoading(false)
                        console.error('Error submitting form:', error);
                        setMessage(config.errorMessage)
                        setError(true)
                    });
                    
                } else {
                    setLoading(false)
                    setMessage(config.errorFileMessage)
                    setError(true)
                }
            }).catch(error => {
                setLoading(false)
                setMessage(config.errorFileMessage)
                setError(true)
                console.error('Error submitting form:', error);
                });
        }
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
    const renderFileCard = (files: File[]) => {
		const file = files[0];
		if (file && file.name && file.size) {
			const name = config.cardFileName + file.name;
			const size = config.cardFileSize + Math.round((file.size / (1024 * 1024)) * 100) / 100 + " MB";
			return (
                <Grid item container xs={12} spacing={2}>
                    <Grid item xs={12}>
                        <Card sx={{ width: '100%', backgroundColor: 'beige' }}>
                            <CardContent>
                                <Typography className={'text'}>{name}</Typography>
                                <Typography className={'text'}>{size}</Typography>
                            </CardContent>
                        </Card>
                    </Grid>
                </Grid>
			)
		}
		return null;
	};
    const handleCloseButton = () => {
        ActionsController.trigger({
            activity: 'buttonClicked',
            buttonPath: `panels/${panelKey}/closeButton`,
        });
    };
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
                        <IconButton data-testid={`iconButton-close`} style={{ position: 'absolute', top: '0px', right: '0px', marginTop: '8px' }} onClick={handleCloseButton}>
                            <img
                                style={{ height: '25px' }}
                                src={UrlHelper.getUrlPath(config.buttons.close.iconUrl as IUrlInfo, window.configUrl)}
                            />
                        </IconButton>
                    </Grid>
                    {config.infoLabel?<Grid item xs={12} style={{ padding: "10px"}}>
                        <Typography className={'text'}>{config.infoLabel}</Typography>
                    </Grid>: null}
                    <Grid item xs={12}>
                        <FormControl style={{width: 'calc(100% - 140px)'}} >
                            <InputLabel className={"labelCreatePanel"}>{config.regionSelectLabel}</InputLabel>
                            <Select
                                value={selectedRegion ? selectedRegion : config.countryKey} 
                                onChange={(e) => setSelectedRegion(e.target.value)}
                                style={{ height: '40px'}}
                                input={<OutlinedInput label={config.regionSelectLabel} data-testid={`selectInput-regionSelect`}  className={'textFieldCreatePanel'} />} >
                                {data.map((info,index) => {
                                    return <MenuItem key={`broadband-region-option-${index}`} value={info.key}>
                                        {info.label}
                                    </MenuItem>
                                })}
                            </Select>
                        </FormControl>
                        <Button variant="outlined" className={'text'} style={{ width: 'auto', marginLeft: '5px', height: '40px', color: '#015B94' }} href={data.find(i => i.key === selectedRegion)?.urlShp as string} target='_blank'
                        // onClick={() => { downloadDocument(data.find(i => i.key === selectedRegion)?.urlShp as string, selectedRegion as string) }}
                        > {'SHP'}</Button>
                        <Button variant="outlined" className={'text'} style={{ width: 'auto', marginLeft: '5px', height: '40px', color: '#015B94'  }} disabled={selectedRegion == config.countryKey}  href={data.find(i => i.key === selectedRegion)?.urlKmz as string} target='_blank'
                        // onClick={() => { downloadDocument(data.find(i => i.key === selectedRegion)?.urlKmz as string, selectedRegion as string) }}
                        > {'KMZ'}</Button>

                    </Grid>
                    <Grid item xs={12}>
                            <FormControl fullWidth >
                                <InputLabel className={"labelCreatePanel"}>{config.typeLabel}</InputLabel>
                                <Select
                                    value={selectedOption ? selectedOption : ''} 
                                    onChange={(e) => setSelectedOption(e.target.value)}
                                    style={{ height: '40px'}}
                                    input={<OutlinedInput label={config.typeLabel} data-testid={`selectInput-type`}  className={'textFieldCreatePanel'} />} >
                                    {Object.keys(config.typeOptions).map((key,index) => {
                                        return <MenuItem key={`broadband-type-option-${index}`} value={config.typeOptions[key].value}>
                                            {config.typeOptions[key].label}
                                        </MenuItem>
                                    })}
                                </Select>
                            </FormControl>
                    </Grid>
                    
                    {selectedOption && (
                        <Grid item xs={12}>
                            <Typography gutterBottom className={'text-highlight'}>
                            {config.exampleDataLabel}
                            </Typography>
                            <Box display="flex" flexDirection={'column'}>
                                <Link href={UrlHelper.getUrlPath(config.exampleData[selectedOption].textDocument.documentUrl as IUrlInfo, window.configUrl)} className={'link'} >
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
                                    {config.exampleData[selectedOption].textDocument.label}
                                </Link>
                                <Link href={UrlHelper.getUrlPath(config.exampleData[selectedOption].exampleDocument.documentUrl as IUrlInfo, window.configUrl)} className={'link'} >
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
                                    {config.exampleData[selectedOption].exampleDocument.label}
                                </Link>
                            </Box>
                        </Grid>
                    )}
                    <Grid item xs={12} alignItems={'center'} sx={{ display: 'flex' }}>
                        <Button
                            component="label"
                            role={undefined}
                            className={'submit-button'}
                            variant="contained"
                            tabIndex={-1}
                            fullWidth
                            sx={{ minWidth: '150px', flex: 1 }}
                        >
                            {config.attachButton.label}
                            <UploadInput
                                type="file"
                                accept='.csv'
                                onClick={(event) => ((event.target as HTMLInputElement).value = "")}
                                onChange={(event) => handleFileChange(event)}
                            />
                        </Button>
                    </Grid>
                    {renderFileCard(selectedFile ? [selectedFile] : [])}
                    {selectedOption && selectedFile?
                        <Grid item xs={12} >
                            <TextField
                                id='keywords-input'
                                fullWidth
                                variant="outlined"
                                inputProps={{'data-testid':`textInput-keywords` }}
                                InputLabelProps={{ className: "labelCreatePanel" }}
                                className={"textFieldCreatePanel"}
                                value={keyword || ""}
                                label={config.keywordsLabel}
                                onChange={(event: any) => setKeyword(event.target.value)}
                                />
                        </Grid> : null
                    }
                    {selectedOption && selectedFile?
                    <Grid item xs={12}>
                        <FormControl fullWidth >
                            <InputLabel className={"labelCreatePanel"}>{config.insertOptionsLabel}</InputLabel>
                            <Select
                                value={deleteBeforeInsert} 
                                style={{ height: '40px'}}
                                onChange={(e) => setDeleteBeforeInsert(e.target.value)}
                                input={<OutlinedInput data-testid={`selectInput-deleteBeforeInsert`}  label={config.typeLabel} className={'textFieldCreatePanel'} />} >
                                {Object.keys(config.insertOptions).map((key,index) => {
                                    return <MenuItem key={`broadband-insert-option-${index}`} value={key}>
                                        {config.insertOptions[key]}
                                    </MenuItem>
                                })}
                            </Select>
                        </FormControl>
                </Grid> : null
                }
                {message ? <Grid item xs={12} style={{ padding: '16px', textAlign: 'center' }}>
                    <Typography className={'text-highlight'} style={error? { color:'#aa0000' }:{}}>{message}</Typography>
                </Grid> : null}
                <Grid item xs={12} alignItems={'center'} sx={{ display: 'flex' }}>
                    <Button
                        className={'submit-button'}
                        variant="contained"
                        onClick={() => handleSubmit(selectedFile as File, selectedOption, keyword as string, deleteBeforeInsert === "1")}
                        fullWidth
                        sx={{ minWidth: '150px', flex: 1 }}
                        disabled={!selectedOption || !selectedFile}>
                        {config.buttons.import.label}
                    </Button>
                </Grid>
            </Grid>
        </Box>
    );
};

export default ImportBroadbandPanel;
