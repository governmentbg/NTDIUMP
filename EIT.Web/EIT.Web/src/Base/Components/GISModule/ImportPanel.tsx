import React, { useState } from 'react';
import axios from 'axios';
import { styled } from '@mui/material/styles';
import { Typography, Grid, Link, Button, Card, CardContent, TextField, IconButton, Box } from '@mui/material';
import { IButtonInfo, ICodedValues, IUrlInfo } from '../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/Base/interfaces/reducers/IAppConfig';
import UrlHelper from '../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/Base/helpers/UrlHelper';
import SelectPicker from '../Broadband/SelectPicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import bgLocale from 'date-fns/locale/bg';
import Loader from '../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/Base/components/Loading/Loader';
import ActionsController from '../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/ActionsController/ActionsController';
import UploadFileIcon from '@mui/icons-material/UploadFile';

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

interface Config {
	title: string;
	closeButton: IButtonInfo;
	documentsUploadUrl: string;
	importDataUrl: string;
	jobStatusUrl: string;
	intro1: string;
	intro2: string;
	intro3: string;
	labelFormat: string;
	labelLoading: string;
	labelType: string;
	labelRequirement: string;
	labelSampleData: string;
	labelUpload: string;
	labelSubmit: string;
	cardTitle: string;
	cardLabelAccuracy:  string;
	cardLabelMethod:  string;
	cardLabelKeywords: string;
	cardLabelToDate: string;
	cardFileName:  string;
	cardFileSize:  string;
	errorFileFormat: string;
	errorFileSize: string;
	errorRequiredField: string;
	errorApiMsg: string;
	errorMessageField: string;
	successApiMsg: string;
	fileFormatOptions: Record<string, string>;
	infrastructureTypeOptions: Record<string, string>;
	requirementsLabels: Record<string, string>;
	requirementsLinks: Record<string, IUrlInfo>;
	baseSampleDataUrl: string;
	sampleDataLinks: Record<string, IUrlInfo>;
	credibilityOptions: Record<string, string>;
	insertOptions: Record<string, string>;
	maxFileSizeMB: number;
	jobTimeoutInMinutes: number;
}

interface Props {
	config: Config;
	panelKey: string;
}

const defaultOption: ICodedValues = { code: "", name: "" };

const createOptions = (options: Record<string, string>) => {
	const _options: ICodedValues[] = [defaultOption];
	if (options) {
		for (const key in options) {
			_options.push({ code: key, name: options[key] })
		}
	}
	return _options;
};

const allowedFileExtensions: Record<string, string[]> = {
	"1": [".zip"],
	"2": [".kmz", ".kml"],
	"3": [".zip"],
	"4": [".zip"]
};

const uploadHeaders = { "Content-Type": "multipart/form-data" };

interface IUploadData {
	files: File[];
	uploadType: string;
}

interface IUploadApiResponse {
	issuccessful: boolean;
	message: string;
	itemid?: string;
};

interface IImportData {
	infrastructuretypeid: string;
	revisiondate: number;
	credibility: string;
	keywords: string;
	deletebeforeinsert: string;
	uploadedfileid: string;
}

interface IImportValidation {
	infrastructuretypeid: string;
	revisiondate: string;
	credibility: string;
	deletebeforeinsert: string;
}

interface IImportDataApiParams {
	infrastructuretypeid: number;
	revisiondate: number;
	credibility: number;
	keywords: string;
	deletebeforeinsert: boolean;
	uploadedfileid: string;
	fileextension: number;
}

interface IJobStatusApiResponse {
	jobId: string;
	jobStatus: string;
	messages: [{
		type: string;
		description: string;
	}]
}

const defaultUploadData = {
	files: [],
	uploadType: "ImportData"
} as IUploadData;

const defaultImportData = {
	infrastructuretypeid: "",
	revisiondate: Date.now(),
	credibility: "",
	keywords: "",
	deletebeforeinsert: "",
	uploadedfileid: ""
} as IImportData;

const defaultImportValidation = {
	infrastructuretypeid: "",
	revisiondate: "",
	credibility: "",
	deletebeforeinsert: "",
} as IImportValidation;

const ImportPanel: React.FC<Props> = ({ config, panelKey }) => {
	const [loading, setLoading] = useState<boolean>(false);
	const [fileValidationError, setFileValidationError] = useState<string>("");
	const [success, setSuccess] = useState<string>("");
	const [importValidationError, setImportValidationError] = useState<IImportValidation>(defaultImportValidation);
	const [selectedFileFormatOption, setSelectedFileFormatOption] = useState<ICodedValues>({} as ICodedValues);
	const [selectedInfrastructureOption, setSelectedInfrastructureOption] = useState<ICodedValues>({} as ICodedValues);
	const [uploadData, setUploadData] = useState<IUploadData>(defaultUploadData);
	const [importData, setImportData] = useState<IImportData>(defaultImportData);

	const fileFormatOptions: ICodedValues[] = createOptions(config.fileFormatOptions);
	const infrastructureTypeOptions: ICodedValues[] = createOptions(config.infrastructureTypeOptions);
	const credibilityOptions: ICodedValues[] = createOptions(config.credibilityOptions);
	const insertOptions: ICodedValues[] = createOptions(config.insertOptions);

	const isValidSubmitData = uploadData.files[0] && uploadData.files[0]?.name
		&& importData.credibility && importData.infrastructuretypeid
		&& importData.deletebeforeinsert && typeof importData.revisiondate === "number";

	const handleFileFormatSelect = (options: ICodedValues[], value: any, setSelectedOption: Function, selectedOption: ICodedValues) => {
		const found = options.find(o => o.code === value);
		if (found && selectedOption.code !== value) {
			setSelectedOption(found);
			if (uploadData.files[0] && uploadData.files[0]?.name) {
				setUploadData(defaultUploadData);
			}
			if (fileValidationError) {
				setFileValidationError("");
			}
		}
	};

	const handleFileChange = (event: any) => {
		if (event.target.files && event.target.files.length) {
			const file = event.target.files[0] as File;
			if (!allowedFileExtensions[selectedFileFormatOption.code].some((ext) => file.name.toLowerCase().endsWith(ext))) {
				resetData(config.errorFileFormat);
				return;
			}
			const maxAllowedSize = config.maxFileSizeMB * 1024 * 1024;
			if (file.size > maxAllowedSize) {
				resetData(config.errorFileSize);
				return;
			}
			setUploadData({ ...uploadData, files: [file] });
			setImportData({ ...importData, keywords: infrastructureTypeOptions.find(o => o.code === importData.infrastructuretypeid)?.name || "" })
			setFileValidationError("");
			return;
		}
		resetData("");
	};

	const resetData = (fileErrorMsg: string) => {
		setUploadData(defaultUploadData);
		setImportData(defaultImportData);
		setFileValidationError(fileErrorMsg);
	};

	const handleImportData = (value: any, key: keyof IImportData | keyof IImportValidation, setSelectedOption?: Function, options?: ICodedValues[]) => {
		if (options?.length) {
			const found = options.find(o => o.code === value);
			if (found && importData[key] !== value) {
				if(setSelectedOption){
					setSelectedOption(found);
				}
				setImportData({ ...importData, [key]: found.code });
			}
		} else if (importData[key] !== value) {
			setImportData({ ...importData, [key]: value });
		}
		if (importValidationError.hasOwnProperty(key)) {
			if (value) {
				setImportValidationError({ ...importValidationError, [key]: "" });
			} else {
				setImportValidationError({ ...importValidationError, [key]: config.errorRequiredField });
			}
		}
		if (key === "infrastructuretypeid" && fileValidationError) {
			setFileValidationError("");
		}
	};

	const uploadFilesAsync = async (uploadData: IUploadData, url: string) => {
		try {
			const formData = new FormData();
			uploadData.files.forEach((file) => formData.append("files", file));
			const { data } = await axios.post<IUploadApiResponse>(`${url}?uploadType=${uploadData.uploadType}`, formData, { headers: uploadHeaders });
			const success = Boolean(data?.issuccessful);
			const itemId = data?.itemid;
			if (success && itemId) {
				return itemId;
			}
			const errMsg = data?.message || config.errorApiMsg;
			throw new Error(errMsg);
		} catch (err: any) {
			const errMsg = err?.response?.data?.message || err?.message || config.errorApiMsg;
			throw new Error(errMsg);
		}
	};

	const importDataAsync = async (importData: IImportData, url: string, itemId: string) => {
		try {
			const importObj: IImportDataApiParams = {
				infrastructuretypeid: Number(importData.infrastructuretypeid),
				revisiondate: importData.revisiondate,
				credibility: Number(importData.credibility),
				keywords: importData.keywords,
				deletebeforeinsert: Boolean(Number(importData.deletebeforeinsert)),
				uploadedfileid: itemId,
				fileextension: Number(selectedFileFormatOption.code)
			}

			const { data } = await axios.post<IJobStatusApiResponse>(url, importObj);
			const jobId = data?.jobId;
			if (jobId) {
				return jobId;
			}
			const errMsg = (data?.messages?.length && data?.messages[0]?.description) || config.errorApiMsg;
			throw new Error(errMsg);
		} catch (err: any) {
			const errMsg = err?.response?.data?.message || err?.message || config.errorApiMsg;
			throw new Error(errMsg);
		}
	};

	const checkJobStatusAsyncOld = async (jobId: string, url: string, maxMinutes: number) => {
		const endTime = Date.now() + maxMinutes * 60 * 1000;
		return new Promise<string>((resolve, reject) => {
			const checkStatus = async () => {
				if (Date.now() > endTime) {
					clearInterval(timer);
					return reject(new Error);
				}
				try {
					const { data } = await axios.get(`${url}/?jobId=${jobId}`);
					const status = data?.jobStatus;
					if (status === "esriJobSucceeded") {
						clearInterval(timer);
						return resolve(status);
					}
					if (status === "esriJobFailed" || status === "esriJobCancelled") {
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
 	const checkJobStatusAsync = (jobId: string, url: string, maxMinutes: number): any => {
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
	const handleSubmitAsync = async (uploadData: IUploadData, importData: IImportData) => {
		if (Object.values(importValidationError).some((v) => v) || fileValidationError) {
			return;
		}

		if (!isValidSubmitData) {
			return;
		}

		try {
			setLoading(true);
			const itemId = await uploadFilesAsync(uploadData, config.documentsUploadUrl);
			const jobId = await importDataAsync(importData, config.importDataUrl, itemId);
			if (jobId) {
				const response = await checkJobStatusAsync(jobId, config.jobStatusUrl, config.jobTimeoutInMinutes) as any;
				if (response.success === true) {
					setLoading(false)
					setSuccess(config.successApiMsg);
					resetData("");
				} else {
					setLoading(false)
					resetData(response[config.errorMessageField] || config.errorApiMsg)
				}
			}
		} catch (err) {
			setLoading(false);
			const errMsg = err?.response?.data?.message || err?.message || config.errorApiMsg;
			resetData(errMsg);
		}
		
	};
	const formatSampleDataUrl = (option: ICodedValues, infrastructureOption: ICodedValues) => {
		if (option.code && config.sampleDataLinks[option.code]) {
			return  `${config.baseSampleDataUrl}/${infrastructureOption.code}/${config.sampleDataLinks[option.code].url}`;
		}
	}
	const renderFileRequirements = (option: ICodedValues, infrastructureOption: ICodedValues) => {
		if (option.name && option.code && infrastructureOption.name && infrastructureOption.code) {
			return (
				<Grid item container xs={12} direction={"column"}>
					<Typography className={'text-highlight'}>{config.requirementsLabels[option.code]}</Typography>
					<Link href={UrlHelper.getUrlPath(config.requirementsLinks[option.code], window.configUrl)} target="_blank" rel="noreferrer" className={'link'}>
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
						{config.labelRequirement}</Link>
					<Link href={UrlHelper.getUrlPath({url: formatSampleDataUrl(option, infrastructureOption)} as IUrlInfo, window.configUrl)} className={'link'} >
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
						{config.labelSampleData}</Link>
				</Grid>
			)
		}
		return null;
	};

	const renderFileCard = (files: File[]) => {
		const file = files[0];
		if (file && file.name && file.size) {
			const name =file.name; //config.cardFileName + file.name;
			const size =Math.round((file.size / (1024 * 1024)) * 100) / 100 + " MB"; //config.cardFileSize + Math.round((file.size / (1024 * 1024)) * 100) / 100 + " MB";
			return (
				<Grid item container xs={12} spacing={2}>
					<Grid item xs={12} style={{ display: 'flex', alignItems: 'center',  height: '60px', gap: '32px' }}>
						<Button
							component="label"
							role={undefined}
							variant="contained"
							style={{ width: '160px'}}
							className={'submit-small-button'}
							tabIndex={-1}
							fullWidth
							disabled={selectedFileFormatOption.name && importData.infrastructuretypeid ? false : true}
						>
							{config.labelUpload}
							<UploadInput
								type="file"
								accept={selectedFileFormatOption?.code && allowedFileExtensions[selectedFileFormatOption.code] ? allowedFileExtensions[selectedFileFormatOption.code].join(",") : "*/*"}
								onClick={(event) => ((event.target as HTMLInputElement).value = "")}
								onChange={(event) => handleFileChange(event)}
							/>
						</Button>
						<Box style={{display: 'flex', flexDirection: 'row', gap: '16px', alignItems: 'center'}}>
							<UploadFileIcon />
							<Box style={{display: 'flex', flexDirection: 'column'}}>
								<Typography className={'text'}>
									{name}
								</Typography>
								<Typography className={'text'}>
									{size}
								</Typography>
							</Box>
						</Box>
						
					</Grid>
					<Grid item xs={12}>
						<LocalizationProvider
							dateAdapter={AdapterDateFns}
							adapterLocale={bgLocale} >
							<DatePicker
								sx={{ width: "100%" }}
								className={"datePickerCreatePanel"}
								format="dd/MM/yyyy"
								label={config.cardLabelToDate}
								slotProps={{
									textField: {
										
										inputProps: {'data-testid':`datePicker-import`},
										style: { width: '100%' },
										className: 'textFieldCreatePanel',
										error: importValidationError.revisiondate ? true : false,
										InputLabelProps: { className: 'labelCreatePanel' },
										onBlur: (e) => {
											const value = e.currentTarget.value.trim();
											const incomplete = /[YMD]/i.test(value);
											if (!value || incomplete) {
												handleImportData(null, "revisiondate");
											}
										},
									}
								}}
								value={importData.revisiondate || null}
								onChange={(value, context) => {
									if (!context.validationError) {
										handleImportData(Number(value), "revisiondate")
									}
								}}
							/>
						</LocalizationProvider>
					</Grid>
					<Grid item xs={12}>
						<SelectPicker
							id='credibility-select'
							required={true}
							options={credibilityOptions}
							field={undefined}
							value={credibilityOptions.find(o => o.code === importData.credibility)?.code || ""}
							label={config.cardLabelAccuracy}
							errorMessage={importValidationError.credibility}
							handleOnBlur={(value: any) => handleImportData(value, "credibility", undefined, credibilityOptions)} />
					</Grid>
					<Grid item xs={12}>
						<TextField
							id='keywords-input'
							fullWidth
							variant="outlined"
							
							inputProps={{'data-testid':`textInput-keywords`}}
							InputLabelProps={{ className: "labelCreatePanel" }}
							className={"textFieldCreatePanel"}
							value={importData.keywords || ""}
							label={config.cardLabelKeywords}
							onChange={(event: any) => handleImportData(event.target.value, "keywords")}
							onBlur={(event: any) => handleImportData(event.target.value, "keywords")} />
					</Grid>
					<Grid item xs={12}>
						<SelectPicker
							id='insert-select'
							required={true}
							options={insertOptions}
							field={undefined}
							value={insertOptions.find(o => o.code === importData.deletebeforeinsert)?.code || ""}
							label={config.cardLabelMethod}
							errorMessage={importValidationError.deletebeforeinsert}
							handleOnBlur={(value: any) => handleImportData(value, "deletebeforeinsert", undefined, insertOptions)} />
					</Grid>
				</Grid>
			)
		}
		return <Grid item container xs={12} spacing={2}>
			<Grid item xs={12} style={{ display: 'flex', alignItems: 'center',  height: '60px' }}>
				<Button
					component="label"
					role={undefined}
					variant="contained"
					className={'submit-small-button'}
					style={{ width: '160px'}}
					tabIndex={-1}
					fullWidth
					disabled={selectedFileFormatOption.name && importData.infrastructuretypeid ? false : true}
				>
					{config.labelUpload}
					<UploadInput
						type="file"
						accept={selectedFileFormatOption?.code && allowedFileExtensions[selectedFileFormatOption.code] ? allowedFileExtensions[selectedFileFormatOption.code].join(",") : "*/*"}
						onClick={(event) => ((event.target as HTMLInputElement).value = "")}
						onChange={(event) => handleFileChange(event)}
					/>
				</Button>
			</Grid>
		</Grid>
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
				<Loader size="60px" title={config.labelLoading}/>
			) : null}
			<Grid container style={{ gap: '16px'}}>
				<Grid item xs={12} style={{ textAlign: 'center', position: 'relative', paddingBottom: '16px' }}>
					<Typography
						className={'panel-title'}
					>
						{config.title}
					</Typography>
						<IconButton style={{ position: 'absolute', top: '0px', right: '0px', marginTop: '-8px' }} onClick={handleCloseButton}>
						<img
							style={{ height: '25px' }}
							src={UrlHelper.getUrlPath(config.closeButton.iconUrl as IUrlInfo, window.configUrl)}
						/>
					</IconButton>
				</Grid>
				<Grid item xs={12} gap={'16px'} >
					<Typography className={'text'}>
						{config.intro1}
					</Typography>
					<Typography className={'text'}>
						{config.intro2}
					</Typography>
					<Link href={UrlHelper.getUrlPath(config.requirementsLinks["99"], window.configUrl)} className={'link'}>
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
						{config.intro3}
					</Link>
				</Grid>
				<Grid item xs={12}>
					<SelectPicker
						id='file-format-select'
						required={true}
						options={fileFormatOptions}
						field={undefined}
						value={selectedFileFormatOption.code || ""}
						label={config.labelFormat}
						handleOnBlur={(value: any) => handleFileFormatSelect(fileFormatOptions, value, setSelectedFileFormatOption, selectedFileFormatOption)} />
				</Grid>
				<Grid item xs={12}>
					<SelectPicker
						id='infrastructure-type-select'
						required={true}
						options={infrastructureTypeOptions}
						field={undefined}
						value={infrastructureTypeOptions.find(o => o.code === importData.infrastructuretypeid)?.code || ""}
						label={config.labelType}
						errorMessage={importValidationError.infrastructuretypeid}
						handleOnBlur={(value: any) => handleImportData(value, "infrastructuretypeid", setSelectedInfrastructureOption, infrastructureTypeOptions)} />
				</Grid>
				{renderFileRequirements(selectedFileFormatOption, selectedInfrastructureOption)}
				{fileValidationError ?
					<Grid item xs={12} sx={{ padding: '16px', textAlign: 'center' }}>
						<Typography className={'text-highlight red'}>{fileValidationError}</Typography>
					</Grid> : null}
				{success ?
					<Grid item xs={12} sx={{ padding: '16px', textAlign: 'center' }}>
						<Typography  className={'text-highlight green'}>{success}</Typography>
					</Grid> : null}
				{renderFileCard(uploadData.files)}
				<Grid item xs={12} alignItems={'center'} sx={{ display: 'flex' }}>
					<Button
						variant="contained"
						className={'submit-small-button'}
						onClick={() => handleSubmitAsync(uploadData, importData)}
						fullWidth
						sx={{ width: '160px'}}
						disabled={isValidSubmitData ? false : true}>
						{config.labelSubmit}
					</Button>
				</Grid>
			</Grid>
		</Box>
	);
};

export default ImportPanel;