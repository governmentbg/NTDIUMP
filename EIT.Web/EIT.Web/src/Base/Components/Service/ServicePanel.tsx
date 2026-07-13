import * as React from 'react';
import { useEffect, useState, useRef } from 'react';
import Box from '@mui/material/Box';
import Stepper from '@mui/material/Stepper';
import Step from '@mui/material/Step';
import StepButton from '@mui/material/StepButton';
import Typography from '@mui/material/Typography';
import InfoStep from './InfoStep';

import { IServicesConfig } from './IServicesConfig';
import AreaOfInterest from './AreaOfInterest';
import EventsManager from '../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/ActionsController/EventsManager';
import ActionsController from '../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/ActionsController/ActionsController';
import ActionsControllerEIT, {  EITSources } from '../../../ActionsControllerEIT';
import UserStep from './UserStep';
import AuthenticationStep from './AuthenticationStep';
import PreviewPanel from './PreviewPanel';
import {
    IService2Params,
    IService51Params,
    IServicesParamsInterface,
    attachMultipleDocuments,
    attachXml,
    submitService,
} from './ServicesHelper';
import { Grid, IconButton } from '@mui/material';
import axios from 'axios';
import ApplicationInfoStep from './ApplicationInfoStep';
import fileDownload from 'js-file-download';
import ResultStep from './ResultStep';
import ImportCSV from './ImportCSV';
import Loader from '../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/Base/components/Loading/Loader';
import UrlHelper from '../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/Base/helpers/UrlHelper';
import { IUrlInfo } from '../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/Base/interfaces/reducers/IAppConfig';
import { CustomTooltip } from '../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/Base/components/Widgets/CustomMaterialTooltip';
import { useAuth } from '../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/Context/AuthContext';

export interface IStepProps {
    [key: string]: {
        label: string;
        component: any;
        required?: {
            [key: string]: boolean;
        };
    };
}

interface ParentProps {
    serviceConfig: IServicesConfig;
}

export interface IServiceResult {
    serviceId: string;
    id: number;
    index: number;
    name: string;
    type: string;
    size: number;
    formattedSize: string;
    downloadUrl?: string;
}

type Props = ParentProps;

export const ServicesPanel: React.FunctionComponent<ParentProps> = (props: Props) => {
    const [activeStep, setActiveStep] = React.useState(0);
    const [steps, setSteps] = React.useState({} as IStepProps);
    const [serviceKey, setServiceKey] = useState('');
    const intervalRef = useRef(null);
    const [serviceObject, setServiceObject] = useState({} as IServicesParamsInterface);
    const [loading, setLoading] = useState(false);
    const [loadingEAuth, setLoadingEAuth] = useState(false);
    const [result, setResult] = useState(null as null | Array<IServiceResult>);
    const [nextButtonDisabled, disableNextButton] = useState(false);
    const [eAuthComplete, setEAuthComplete] = useState(false);
    const [eAuthSuccess, setEAuthSuccess] = useState(false);
    const [eAuthUser, setEAuthUser] = useState('');
    const { isAuthenticated, hasRole, hasPermissions } = useAuth();
    const channel = React.useMemo(() => new BroadcastChannel('eauth'), []);
    useEffect(() => {
        EventsManager.on(EITSources.SET_SELECTED_SERVICE, (data: any) => {
            disableNextButton(false);
            setTimeout(() => {
                setService(data['serviceKey']);
            }, 100);
        });
        channel.addEventListener('message', (event) => {
             console.log("BC MESSAGE: " + event.data.message);
        });
        // new BroadcastChannel("eauth").postMessage({message: "success"})
        return () => {
            if (intervalRef.current) {
                clearInterval(intervalRef.current); // Clear interval on unmount
            }
            channel.close();
        };
    }, []);

    useEffect(() => {
        if (ActionsControllerEIT.selectedService && ActionsControllerEIT.selectedService[serviceKey]) {
            const key = ActionsControllerEIT.selectedService[serviceKey]?.serviceKey;
            setActiveStep(ActionsControllerEIT.selectedService[serviceKey].step || 0);
            switch (key) {
                case 'service1':
                    setSteps(createStepsService1(key));
                    break;
                case 'service2':
                    setSteps(createStepsService2(key));
                    break;
                case 'service4':
                case 'service3':
                    setSteps(createStepsActivitiesService(key));
                    break;
                case 'service51':
                    setSteps(createStepsService51(key));
                    break;
                case 'service52':
                    setSteps(createStepsService52(key));
                    break;
                case 'service53':
                    setSteps(createStepsService53(key));
                    break;
            }
        }
    }, [serviceObject]);

    useEffect(() => {
        if (ActionsControllerEIT.selectedService && ActionsControllerEIT.selectedService[serviceKey]) {
            const key = ActionsControllerEIT.selectedService[serviceKey]?.serviceKey;

            if (result) {
                if (key === 'service53' && (result as any)['gpJobStatus'] && !(result as any)['gpJobStatus']['success']) {
                    
                } else {
                    setActiveStep(Object.keys(steps).length - 1);
                    ActionsControllerEIT.selectedService[serviceKey as any].step = Object.keys(steps).length - 1;
                }
               
            }

            switch (key) {
                case 'service1':
                    setSteps(createStepsService1(key));
                    break;
                case 'service2':
                    setSteps(createStepsService2(key));
                    break;
                case 'service4':
                case 'service3':
                    setSteps(createStepsActivitiesService(key));
                    break;
                case 'service51':
                    setSteps(createStepsService51(key));
                    break;
                case 'service52':
                    setSteps(createStepsService52(key));
                    break;
                case 'service53':
                    setSteps(createStepsService53(key));
                    break;
            }
        }
    }, [result]);

    const setService = (serviceKey: string) => {
        setServiceKey(serviceKey);
        setActiveStep(ActionsControllerEIT.selectedService[serviceKey].step || 0);
        setEAuthComplete(ActionsControllerEIT.selectedService[serviceKey].serviceObject.eAuth || false);
        setEAuthSuccess(ActionsControllerEIT.selectedService[serviceKey].serviceObject.eAuthSuccess || false);
        setEAuthUser(ActionsControllerEIT.selectedService[serviceKey].serviceObject.eAuthUserData || '');
        setServiceObject({ ...ActionsControllerEIT.selectedService[serviceKey].serviceObject });
       
    };

    const setServiceReset = (serviceKey: string) => {
        disableNextButton(false);
        setResult(null);
        setService(serviceKey);
    };
    const changeNetworkOperator = (value: boolean) => {
        ActionsControllerEIT.selectedService[serviceKey].serviceObject.networkOperatorDeclared = value;
        setServiceObject({ ...ActionsControllerEIT.selectedService[serviceKey].serviceObject });
    };

    const changeVectorDataSelected = (value: boolean) => {
        ActionsControllerEIT.selectedService[serviceKey].serviceObject.vectorDataSelected = value;
        setServiceObject({ ...ActionsControllerEIT.selectedService[serviceKey].serviceObject });
    };

    const changeInfrastructureTypes = (key: string, value: boolean) => {
        if (!(ActionsControllerEIT.selectedService[serviceKey].serviceObject as any).infrastructureTypes)
        (ActionsControllerEIT.selectedService[serviceKey].serviceObject as any).infrastructureTypes = {};
        (ActionsControllerEIT.selectedService[serviceKey].serviceObject as any).infrastructureTypes[key] = value;
        setServiceObject({ ...ActionsControllerEIT.selectedService[serviceKey].serviceObject });
    };
    const setEAuthDefault = () => {
        setEAuthComplete(false);
        setEAuthSuccess(false);
        setEAuthUser('');
        ActionsControllerEIT.selectedService[serviceKey].serviceObject.eAuth = false;
        ActionsControllerEIT.selectedService[serviceKey].serviceObject.eAuthSuccess = false;
        ActionsControllerEIT.selectedService[serviceKey].serviceObject.eAuthUserData = '';
        setServiceObject({ ...ActionsControllerEIT.selectedService[serviceKey].serviceObject });
    };
    const onClickEAuth = () => {
        const selectedServiceConfig = props.serviceConfig[serviceKey];
        const eAuthLoginUrl = selectedServiceConfig.eAuthLoginUrl || '';
        const eAuthGetUserUrl = selectedServiceConfig.eAuthGetUserUrl || '';
        if(!eAuthLoginUrl || !eAuthGetUserUrl) {
            console.error("eAuth URLs not configured");
            return;
        }
        const popup = window.open(
            eAuthLoginUrl,
            "authPopup",
            "width=600,height=700"
        );
        if (!popup || popup.closed || typeof popup.closed === "undefined") {
            console.log("Popup was blocked");
            setEAuthComplete(true);
            setEAuthSuccess(false);
            setEAuthUser('');
            ActionsControllerEIT.selectedService[serviceKey].serviceObject.eAuth = true;
            ActionsControllerEIT.selectedService[serviceKey].serviceObject.eAuthSuccess = false;
            ActionsControllerEIT.selectedService[serviceKey].serviceObject.eAuthUserData = '';
            setServiceObject({ ...ActionsControllerEIT.selectedService[serviceKey].serviceObject });
            return; 
        } 
        setLoadingEAuth(true);
        const listener = (event: MessageEvent) => {
            if (event.data.type === "auth-success") {
                axios.get(eAuthGetUserUrl).then(response=>{
                    setEAuthComplete(true);
                    setEAuthSuccess(response.data.isSuccess);
                    setEAuthUser(response.data.user?.name || '');
                    ActionsControllerEIT.selectedService[serviceKey].serviceObject.eAuth = true;
                    ActionsControllerEIT.selectedService[serviceKey].serviceObject.eAuthSuccess = response.data.isSuccess;
                    ActionsControllerEIT.selectedService[serviceKey].serviceObject.eAuthUserData = response.data.user?.name || '';
                    setServiceObject({ ...ActionsControllerEIT.selectedService[serviceKey].serviceObject });
                    setLoadingEAuth(false);
                    
                }).catch(error=>{
                    setEAuthComplete(true);
                    setEAuthSuccess(false);
                    setEAuthUser('');
                    ActionsControllerEIT.selectedService[serviceKey].serviceObject.eAuth = true;
                    ActionsControllerEIT.selectedService[serviceKey].serviceObject.eAuthSuccess = false;
                    ActionsControllerEIT.selectedService[serviceKey].serviceObject.eAuthUserData = '';
                    setServiceObject({ ...ActionsControllerEIT.selectedService[serviceKey].serviceObject });
                    setLoadingEAuth(false);
                })
                window.removeEventListener("message", listener);
                popup?.close();
            }
        };
        window.addEventListener("message", listener);
        //FOR TEST
        const timer = setInterval(() => {
        if (popup && popup.closed) {
            clearInterval(timer);
            axios.get(eAuthGetUserUrl).then(response=>{
                    setEAuthComplete(true);
                    setEAuthSuccess(response.data.isSuccess);
                    setEAuthUser(response.data.user?.name || '');
                    ActionsControllerEIT.selectedService[serviceKey].serviceObject.eAuth = true;
                    ActionsControllerEIT.selectedService[serviceKey].serviceObject.eAuthSuccess = response.data.isSuccess;
                    ActionsControllerEIT.selectedService[serviceKey].serviceObject.eAuthUserData = response.data.user?.name || '';
                    setServiceObject({ ...ActionsControllerEIT.selectedService[serviceKey].serviceObject });
                    setLoadingEAuth(false);
                }).catch(error=>{
                    setEAuthComplete(true);
                    setEAuthSuccess(false);
                    setEAuthUser('');
                    ActionsControllerEIT.selectedService[serviceKey].serviceObject.eAuth = true;
                    ActionsControllerEIT.selectedService[serviceKey].serviceObject.eAuthSuccess = false;
                    ActionsControllerEIT.selectedService[serviceKey].serviceObject.eAuthUserData = '';
                    setServiceObject({ ...ActionsControllerEIT.selectedService[serviceKey].serviceObject });
                    setLoadingEAuth(false);
                })
                window.removeEventListener("message", listener);
        }
        }, 500);
    };

    const createStepsActivitiesService = (serviceKey: string) => {
        return {
            0: {
                label: props.serviceConfig[serviceKey].infoStep.label,
                component: (
                    <InfoStep
                        config={props.serviceConfig[serviceKey].infoStep as any}
                        serviceKey={serviceKey}
                        serviceObject={serviceObject}
                    />
                ),
            },
            1: {
                label: props.serviceConfig[serviceKey].areaOfInterest.label,
                component: (
                    <AreaOfInterest
                        areaOfInterest={props.serviceConfig[serviceKey].areaOfInterest}
                        serviceObject={serviceObject}
                        setVectorDataSelected={changeVectorDataSelected}
                        serviceKey={serviceKey}
                    />
                ),
            },
        } as IStepProps;
    };

    const createStepsService1 = (serviceKey: string) => {
        return {
            0: {
                label: props.serviceConfig[serviceKey].infoStep.stepLabel,
                component: (
                    <InfoStep
                        config={props.serviceConfig[serviceKey].infoStep as any}
                        serviceKey={serviceKey}
                        serviceObject={serviceObject}
                    />
                ),
            },
            1: {
                label: props.serviceConfig[serviceKey].userStep.stepLabel,
                component: (
                    <UserStep
                        serviceKey={serviceKey}
                        config={props.serviceConfig[serviceKey].userStep}
                        onClickEAuth={onClickEAuth}
                        eAuthComplete={eAuthComplete}
                        eAuthSuccess={eAuthSuccess}
                        eAuthUser={eAuthUser}
                    />
                ),
                required: props.serviceConfig[serviceKey].userStep.required,
            },
            2: {
                label: props.serviceConfig[serviceKey].authenticationStep.stepLabel,
                component: (
                    <AuthenticationStep
                        config={props.serviceConfig[serviceKey].authenticationStep}
                        networkOperator={serviceObject.networkOperatorDeclared}
                        setNetworkOperator={changeNetworkOperator}
                    />
                ),
                required: props.serviceConfig[serviceKey].authenticationStep.required,
            },
            3: {
                label: props.serviceConfig[serviceKey].areaOfInterest.stepLabel,
                component: (
                    <AreaOfInterest
                        areaOfInterest={props.serviceConfig[serviceKey].areaOfInterest}
                        serviceObject={serviceObject}
                        setVectorDataSelected={changeVectorDataSelected}
                        setInfrastructureTypesChanged={changeInfrastructureTypes}
                        serviceKey={serviceKey}
                    />
                ),
                required: props.serviceConfig[serviceKey].areaOfInterest.required,
            },
            4: {
                label: props.serviceConfig[serviceKey].previewStep.stepLabel,
                component: (
                    <PreviewPanel
                        config={props.serviceConfig[serviceKey].previewStep}
                        requestSend={(data: IServicesParamsInterface, base64: string) => requestSend(data as any, base64 as any)}
                        value={''}
                        loading={loading}
                        serviceKey={serviceKey}
                        setService={setServiceReset}
                        result={ActionsControllerEIT.selectedService[serviceKey].result}
                        downloadDocument={downloadDocument}
                        resultConfig={props.serviceConfig[serviceKey].resultStep}
                        configAuth={props.serviceConfig[serviceKey].authenticationStep}
                        serviceObject={serviceObject}
                        eAuthCheckStatusUrl={props.serviceConfig[serviceKey].eAuthCheckStatusUrl}
                        setEAuthDefault={setEAuthDefault}
                        onClickEAuth={onClickEAuth}
                        eAuthComplete={eAuthComplete}
                        eAuthSuccess={eAuthSuccess}
                        eAuthUser={eAuthUser}
                    />
                ),
            },
        } as IStepProps;
    };

    const createStepsService2 = (serviceKey: string) => {
        return {
            0: {
                label: props.serviceConfig[serviceKey].infoStep.stepLabel,
                component: (
                    <InfoStep
                        config={props.serviceConfig[serviceKey].infoStep as any}
                        serviceKey={serviceKey}
                        serviceObject={serviceObject}
                    />
                ),
            },
            1: {
                label: props.serviceConfig[serviceKey].userStep.stepLabel,
                component: (
                    <UserStep
                        serviceKey={serviceKey}
                        config={props.serviceConfig[serviceKey].userStep}
                        onClickEAuth={onClickEAuth}
                        eAuthComplete={eAuthComplete}
                        eAuthSuccess={eAuthSuccess}
                        eAuthUser={eAuthUser}
                    />
                ),
                required: props.serviceConfig[serviceKey].userStep.required,
            },
            2: {
                label: props.serviceConfig[serviceKey].authenticationStep.stepLabel,
                component: (
                    <AuthenticationStep
                        config={props.serviceConfig[serviceKey].authenticationStep}
                        networkOperator={serviceObject.networkOperatorDeclared}
                        setNetworkOperator={changeNetworkOperator}
                    />
                ),
                required: props.serviceConfig[serviceKey].authenticationStep.required,
            },
            3: {
                label: props.serviceConfig[serviceKey].areaOfInterest.stepLabel,
                component: (
                    <AreaOfInterest
                        areaOfInterest={props.serviceConfig[serviceKey].areaOfInterest}
                        serviceObject={serviceObject}
                        setVectorDataSelected={changeVectorDataSelected}
                        serviceKey={serviceKey}
                    />
                ),
                required: props.serviceConfig[serviceKey].areaOfInterest.required,
            },
            4: {
                label: props.serviceConfig[serviceKey].previewStep.stepLabel,
                component: (
                    <PreviewPanel
                        config={props.serviceConfig[serviceKey].previewStep}
                        requestSend={(data: IServicesParamsInterface, base64: string) => requestSend(data as any, base64 as any)}
                        downloadDocument={downloadDocument}
                        value={''}
                        loading={loading}
                        serviceKey={serviceKey}
                        setService={setServiceReset}
                        result={ActionsControllerEIT.selectedService[serviceKey].result}
                        resultConfig={props.serviceConfig[serviceKey].resultStep}
                        configAuth={props.serviceConfig[serviceKey].authenticationStep}
                        serviceObject={serviceObject}
                        eAuthCheckStatusUrl={props.serviceConfig[serviceKey].eAuthCheckStatusUrl}
                        setEAuthDefault={setEAuthDefault}
                        onClickEAuth={onClickEAuth}
                        eAuthComplete={eAuthComplete}
                        eAuthSuccess={eAuthSuccess}
                        eAuthUser={eAuthUser}
                    />
                ),
            },
        } as IStepProps;
    };

    const createStepsService51 = (serviceKey: string) => {
        return {
            0: {
                label: props.serviceConfig[serviceKey].infoStep.label,
                component: (
                    <InfoStep
                        config={props.serviceConfig[serviceKey].infoStep as any}
                        serviceKey={serviceKey}
                        serviceObject={serviceObject}
                    />
                ),
            },
        } as IStepProps;
    };

    const createStepsService52 = (serviceKey: string) => {
        return {
            0: {
                label: props.serviceConfig[serviceKey].infoStep.label,
                component: (
                    <InfoStep
                        config={props.serviceConfig[serviceKey].infoStep as any}
                        serviceKey={serviceKey}
                        serviceObject={serviceObject}
                    />
                ),
            },
            1: {
                label: props.serviceConfig[serviceKey].userStep.stepLabel,
                component: 
                <UserStep 
                    serviceKey={serviceKey}
                    config={props.serviceConfig[serviceKey].userStep}
                    onClickEAuth={onClickEAuth}
                    eAuthComplete={eAuthComplete}
                    eAuthSuccess={eAuthSuccess}
                    eAuthUser={eAuthUser}
                />,
                required: props.serviceConfig[serviceKey].userStep.required,
            },
          
            2: {
                label: props.serviceConfig[serviceKey].applicationInfoStep.stepLabel,
                component: (
                    <ApplicationInfoStep
                        config={props.serviceConfig[serviceKey].applicationInfoStep}
                        serviceKey={serviceKey}
                        disableNextButton={disableNextButton}
                        onClickEAuth={onClickEAuth}
                        eAuthComplete={eAuthComplete}
                        eAuthSuccess={eAuthSuccess}
                        eAuthUser={eAuthUser}
                    />
                ),
            },
            3: {
                label: props.serviceConfig[serviceKey].applicationInfoStep.stepLabel,
                component: (
                    <ApplicationInfoStep
                        config={props.serviceConfig[serviceKey].applicationInfoStep}
                        serviceKey={serviceKey}
                        disableNextButton={disableNextButton}
                        requestSend={requestSend as any}
                        preview={true}
                        result={ActionsControllerEIT.selectedService[serviceKey].result}
                        setEAuthDefault={setEAuthDefault}
                        onClickEAuth={onClickEAuth}
                        eAuthComplete={eAuthComplete}
                        eAuthSuccess={eAuthSuccess}
                        eAuthUser={eAuthUser}
                    />
                ),
            },
            4: {
                label: props.serviceConfig[serviceKey].resultStep.stepLabel,
                component: (
                    <ResultStep
                        result={ActionsControllerEIT.selectedService[serviceKey].result}
                        setService={setServiceReset}
                        serviceKey={serviceKey}
                        serviceResultConfig={props.serviceConfig[serviceKey].resultStep as any}
                    />
                ),
            },
        } as IStepProps;
    };

    const createStepsService53 = (serviceKey: string) => {
        return {
            0: {
                label: props.serviceConfig[serviceKey].infoStep.label,
                component: (
                    <InfoStep
                        config={props.serviceConfig[serviceKey].infoStep as any}
                        serviceKey={serviceKey}
                        serviceObject={serviceObject}
                    />
                ),
            },
            1: {
                label: props.serviceConfig[serviceKey].userStep.stepLabel,
                component: 
                <UserStep 
                    serviceKey={serviceKey}
                    config={props.serviceConfig[serviceKey].userStep} 
                    onClickEAuth={onClickEAuth}
                    eAuthComplete={eAuthComplete} />,
                required: props.serviceConfig[serviceKey].userStep.required,
            },
            2: {
                label: props.serviceConfig[serviceKey].applicationInfoStep.stepLabel,
                component: (
                    <ApplicationInfoStep
                        config={props.serviceConfig[serviceKey].applicationInfoStep}
                        serviceKey={serviceKey}
                        disableNextButton={disableNextButton}
                        
                        onClickEAuth={onClickEAuth}
                        eAuthComplete={eAuthComplete}
                        eAuthSuccess={eAuthSuccess}
                        eAuthUser={eAuthUser}
                    />
                ),
            },
            3: {
                label: props.serviceConfig[serviceKey].importCSVStep.stepLabel,
                component: (
                    <ImportCSV
                        config={props.serviceConfig[serviceKey].importCSVStep}
                        serviceKey={serviceKey}
                        uploadDocumentUrl={props.serviceConfig[serviceKey].uploadAttachmentUrl || ''}
                        requestSend={requestSend}
                        result={result}
                        disableNextButton={disableNextButton}
                    />
                ),
            },
            4: {
                label: props.serviceConfig[serviceKey].resultStep.stepLabel,
                component: (
                    <ResultStep
                        result={ActionsControllerEIT.selectedService[serviceKey].result}
                        serviceKey={serviceKey}
                        setService={setServiceReset}
                        serviceResultConfig={props.serviceConfig[serviceKey].resultStep as any}
                    />
                ),
            },
        } as IStepProps;
    };

    const requestSend = async (params: IService2Params | IService51Params, xml: File, files?: File[]) => {
        var submitServiceUrl = props.serviceConfig[serviceKey].submitServiceUrl;
        var statusUrl = props.serviceConfig[serviceKey].statusUrl || '';
        var uploadAttachmentUrl = props.serviceConfig[serviceKey].uploadAttachmentUrl;
        setLoading(true);
        ActionsControllerEIT.selectedService[serviceKey].result = null;
        setResult(null);
        let attachedFiles = [] as Array<{ attachmentId: string }>;
        if (files && files.length > 0) {
            attachMultipleDocuments(uploadAttachmentUrl as any, files, `${serviceKey}general`)
                .then((response) => {
                    const attachmentIds = response.map((x:any) => x.attachmentId);
                    attachedFiles = attachmentIds;
                    const formData = new FormData();
                    formData.append('File', xml);
                    attachXml(uploadAttachmentUrl as any, formData, `${serviceKey}xml`)
                        .then((response: any) => {
                            const attachmentId = response.attachmentId;
                            const payload = {
                                serviceParameters: { ...params },
                                signedXMLId: attachmentId,
                            };
                            if (attachedFiles.length > 0) {
                                (payload as any).serviceParameters.attachedFiles = attachedFiles;
                            } else {
                                (payload as any).serviceParameters.attachedFiles = [];
                            }
                            if (serviceKey == 'service52') {
                                (payload as any).serviceParameters.recipientData = (payload as any).serviceParameters.recipient;
                                (payload as any).serviceParameters.recipient = (payload as any).serviceParameters.recipient.id;
                            }
                            if (serviceKey == 'service53') {
                                (payload as any).serviceParameters.municipalitiesDesc = (payload as any).serviceParameters.municipalities.map((v: any) => v.label).join(', ');
                                (payload as any).serviceParameters.municipalities = (payload as any).serviceParameters.municipalities.map((v: any) => v.id);
                            }
                            submitService(submitServiceUrl, statusUrl, payload)
                                .then((response) => {
                                    setLoading(false);
                                    ActionsControllerEIT.selectedService[serviceKey].result = response;
                                    setResult(response);
                                })
                                .catch((error) => {
                                    setLoading(false);
                                    console.error('Error sending request:', error);
                                    ActionsController.sbMessages.showMessage('serviceError');
                                });
                        })
                        .catch((error) => {
                            setLoading(false);
                            console.error('Error sending request:', error);
                            ActionsController.sbMessages.showMessage('serviceError');
                        });
                })
                .catch((error) => {
                    setLoading(false);
                    console.error('Error sending request:', error);
                    ActionsController.sbMessages.showMessage('serviceError');
                });
        } else {
            const formData = new FormData();
            formData.append('File', xml);
            attachXml(uploadAttachmentUrl as any, formData, `${serviceKey}xml`)
                .then((response: any) => {
                    const attachmentId = response.attachmentId;
                    const payload = {
                        serviceParameters: { ...params },
                        signedXMLId: attachmentId,
                    };
                    if (attachedFiles.length > 0) {
                        (payload as any).serviceParameters.attachedFiles = attachedFiles;
                    } else if (serviceKey == 'service52') {
                        (payload as any).serviceParameters.attachedFiles = [];
                    }
                     if (serviceKey == 'service52') {
                        (payload as any).serviceParameters.recipientInfo = {...(payload as any).serviceParameters.recipient}
                        (payload as any).serviceParameters.recipient = (payload as any).serviceParameters.recipient.id;
                    }
                    if (serviceKey == 'service53') {
                        (payload as any).serviceParameters.municipalitiesDesc = (payload as any).serviceParameters.municipalities?.map((v: any) => v.label).join(', ');
                        (payload as any).serviceParameters.municipalities = (payload as any ).serviceParameters.municipalities?.map((v: any) => v.id);
                    }
                    submitService(submitServiceUrl, statusUrl, payload)
                        .then((response) => {
                            setLoading(false);
                            ActionsControllerEIT.selectedService[serviceKey].result = response;
                            setResult(response);
                        })
                        .catch((error) => {
                            setLoading(false);
                            console.error('Error sending request:', error);
                            ActionsController.sbMessages.showMessage('serviceError');
                        });
                })
                .catch((error) => {
                    setLoading(false);
                    console.error('Error sending request:', error);
                    ActionsController.sbMessages.showMessage('serviceError');
                });
        }
    };

    const downloadDocument = (serviceId: string, documentId: string, documentName: string) => {
        var statusUrl = props.serviceConfig[serviceKey].statusUrl;
        var url = `${statusUrl}/${serviceId}/documents/${documentId}`;
        axios
            .get(url, {
                responseType: 'blob',
                headers: { 'Access-Control-Allow-Origin': '*', 'Content-Type': 'application/json' },
            })
            .then((response) => {
                if (response.data) {
                    fileDownload(response.data, documentName);
                }
            })
            .catch((error) => {
                console.log('Error downloading document:', error);
            });
    };

    const handleNext = () => {
        if (activeStep < Object.keys(steps).length - 1) {
            const newActiveStep = activeStep + 1;
            ActionsControllerEIT.selectedService[serviceKey].step = newActiveStep;
            setActiveStep(newActiveStep);
        }
    };

    const isNextDisabled = (step: number) => {
        var result = false;
        if (steps[step].required) {
            Object.keys(steps[step].required).forEach((x) => {
                if (steps[step].required?.[x] && !(serviceObject as any)[x]) {
                    
                    if(x ==='isAuthenticated' && steps[step].required?.[x]) {
                        result = !isAuthenticated;
                    } else if (hasRole('EIT_Admin') && (x === 'eAuth' || x === 'eAuthSuccess' || x === 'eAuthUserData' || x === 'networkOperatorDeclared')) {
                        result = false;
                    } else {
                        result = true;
                    }
                } else {
                    if (x === 'spatialRange' && props.serviceConfig[serviceKey].areaOfInterest.maxRange) {
                        const selectedAoi = serviceObject.spatialRangeArea;
                        if(selectedAoi && selectedAoi > props.serviceConfig[serviceKey].areaOfInterest.maxRange) {
                            result = true;
                        }
                    }
                }
            });
        }
        return result;
    };
    const handleBack = () => {
        ActionsControllerEIT.selectedService[serviceKey].step = activeStep - 1;
        setActiveStep((prevActiveStep) => prevActiveStep - 1);
        disableNextButton(false);
    };

    const IsLastStep = () => {
        return activeStep === Object.keys(steps).length - 1;
    };

    const handleClose = () => {
        
        ActionsControllerEIT.instance?.resetService(serviceKey)
        setServiceReset(serviceKey);
        ActionsController.trigger({
            activity: 'buttonClicked',
            buttonPath: `panels/services/closeButton`,
        });
    };

   
    return steps && Object.keys(steps).length > 0 ? (
        <Box className={'content-panel'}>
            <Grid style={{ marginBottom: '15px' }}>
                <Typography className={'panel-title'}>{props.serviceConfig[serviceKey].title}</Typography>
            </Grid>
            <Stepper activeStep={activeStep} >
                {Object.keys(steps).map((key, index) => {
                    const step = steps[key];
                    return (
                        <Step key={index}>
                            <StepButton color="inherit">{activeStep == index ? step.label : null}</StepButton>
                        </Step>
                    );
                })}
            </Stepper>
            <div
                style={{
                    display: 'flex',
                    flexDirection: 'column',
                    width: '100%',
                    maxHeight: '100%',
                    minHeight: 'calc(100% - 65px)',
                }}
            >
                <React.Fragment>
                    <Box
                        sx={{
                            display: 'flex',
                            flexDirection: 'row',
                            flex: 1,
                            maxWidth: '890px',
                            justifyContent: 'center',
                            position: 'relative',
                        }}
                    >
                        {steps[activeStep] && steps[activeStep].component? steps[activeStep].component: null}
                        {loading ? <Loader size="60px" title={props.serviceConfig[serviceKey].loadingLabel} /> : null}
                        {loadingEAuth ? <Loader size="60px" /> : null}
                    </Box>
                    <Box className={'nav-container'}>
                        { isAuthenticated && !hasPermissions(props.serviceConfig[serviceKey].permissions) ? (
                            <Typography className="text-highlight">
                                {props.serviceConfig[serviceKey].permissionsMessage}
                            </Typography>
                        ) : null
                        }
                    </Box>
                    <Box className={'nav-container'}>
                        <CustomTooltip title={props.serviceConfig[serviceKey].backButton.label}>
                            <IconButton
                                className={'navigation-button'}
                                disabled={loading || activeStep === 0}
                                onClick={handleBack}
                                sx={{ mr: 1 }}
                            >
                                <img
                                    src={UrlHelper.getUrlPath(
                                        props.serviceConfig[serviceKey].backButton.iconUrl as IUrlInfo,
                                        window.configUrl,
                                    )}
                                ></img>
                            </IconButton>
                        </CustomTooltip>
                        {IsLastStep() ? (
                            <CustomTooltip title={props.serviceConfig[serviceKey].closeButton.label || ''}>
                                <IconButton
                                    className={'navigation-button'}
                                    disabled={loading}
                                    onClick={handleClose}
                                    sx={{ mr: 1 }}
                                    title={props.serviceConfig[serviceKey].closeButton.label}
                                >
                                    <img
                                        src={UrlHelper.getUrlPath(
                                            props.serviceConfig[serviceKey].closeButton.iconUrl as IUrlInfo,
                                            window.configUrl,
                                        )}
                                    ></img>
                                </IconButton>
                            </CustomTooltip>
                        ) : (
                            <CustomTooltip title={props.serviceConfig[serviceKey].forwardButton.label}>
                                <IconButton
                                    className={'navigation-button'}
                                    disabled={loading || isNextDisabled(activeStep) || nextButtonDisabled || (isAuthenticated && !hasPermissions(props.serviceConfig[serviceKey].permissions))}
                                    onClick={handleNext}
                                    sx={{ mr: 1 }}
                                >
                                    <img
                                        src={UrlHelper.getUrlPath(
                                            props.serviceConfig[serviceKey].forwardButton.iconUrl as IUrlInfo,
                                            window.configUrl,
                                        )}
                                    ></img>
                                </IconButton>
                            </CustomTooltip>
                        )}
                    </Box>
                </React.Fragment>
            </div>
        </Box>
    ) : (
        <div></div>
    );
};

export default ServicesPanel;
