import * as React from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import UrlHelper from '../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/Base/helpers/UrlHelper';
import { IUrlInfo } from '../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/Base/interfaces/reducers/IAppConfig';
import axios from 'axios'
import parse from 'html-react-parser'
export interface InfoProps {
    config: IInfoConfig;
    serviceObject: any;
    serviceKey: any;
}
interface IInfoConfig {
    label: string;
    infoHtmlUrl: IUrlInfo;
    iisdaUrl?: string;
    iisdaCode?: string;
    iisdaTitle?: string;
    eitTitle?: string;
    serviceIISDAInfoLabels?: any;
    serviceIISDABooleanChoice?: any;
    serviceIISDAIsRegimeChoice?: any;
    serviceIISDALegalElement?: any;
}

export default function InfoStep(props: InfoProps) {
    const [htmlContent, setHtmlContent] = React.useState("");
    const [iisdaContent, setIISDAContent] = React.useState([] as Array<any>);
 
    React.useEffect(() => {
        getContent();
        getIISDATable();
    }, [props.serviceObject]);
    const getContent = ()=> {
        if(props.config.infoHtmlUrl){
            const fullUrl = UrlHelper.getUrlPath(props.config.infoHtmlUrl, window.configUrl)
            axios.get(fullUrl).then(result=>{
                setHtmlContent(result.data)
            })
        }
       
    }

    const getIISDATable = () => {
        getIISDAData().then(data=>{
            if(data && data[0]) {
                const dataArray = getIISDAArray([...data[0]])
                setIISDAContent(dataArray)
            } else {
                setIISDAContent([])
            }
        })
    }

    const getIISDAData = () => {
        return new Promise((resolve,reject)=>{
            if(props.config.iisdaUrl && props.config.iisdaCode)
                axios.get(`${props.config.iisdaUrl}?serviceNumber=${props.config.iisdaCode}`).then(response=>{
                    resolve(response.data)
                }).catch(error=>{
                    console.log(error)
                    reject(error)
                })
            else
                resolve(null)
        })
    }
    const getIISDAArray = (iisdaContent: any): Array<any> =>{
        if (!iisdaContent.servicenumber){
            return [];
        }
        let legalBasisDescription: string = '';
        if (iisdaContent.legalbasis){
            iisdaContent.legalbasis.forEach((lbElement: any) =>{
                if (legalBasisDescription){
                    legalBasisDescription += '\n';
                }
                legalBasisDescription +=  lbElement.regulatoryactname || '';
                if (lbElement.structureddata){
                    lbElement.structureddata.reverse().forEach((element: any) => {
                        if (legalBasisDescription){
                            legalBasisDescription += '\n';
                        }
                        // във връзка с
                        if (element.text) {
                            legalBasisDescription += element.text + ' ';
                        }
                        // член, параграф, алинея, буква и точка 
                        if (element.article) {
                            legalBasisDescription += ' ' + props.config.serviceIISDALegalElement.Article + element.article;
                        }
                        if (element.paragraph) {
                            legalBasisDescription += ' ' + props.config.serviceIISDALegalElement.Paragraph + ' ' + element.paragraph;
                        }
                        if (element.subparagraph) {
                            legalBasisDescription += ' ' + props.config.serviceIISDALegalElement.SubParagraph + ' ' + element.subparagraph;
                        }
                        if (element.letter) {
                            legalBasisDescription += ' ' + props.config.serviceIISDALegalElement.Letter + ' ' + element.letter;
                        }
                        if (element.point) {
                            legalBasisDescription += ' ' + props.config.serviceIISDALegalElement.Point + ' ' + element.point;
                        }
                    });
                }
            });
        }
        //console.log(legalBasisDescription);
        let items: Array<any> = [
            {
                key: props.config.serviceIISDAInfoLabels['BatchID'] || 'BatchID',
                value: iisdaContent.batchid
            },
            {
                key: props.config.serviceIISDAInfoLabels['ServiceNumber'] || 'ServiceNumber',
                value: iisdaContent.servicenumber
            },
            {
                key: props.config.serviceIISDAInfoLabels['Name'] || 'Name',
                value: iisdaContent.name
            },
            {
                key: props.config.serviceIISDAInfoLabels['LegalBasis'] || 'LegalBasis',
                value: legalBasisDescription
            },
            {
                key: props.config.serviceIISDAInfoLabels['IsFromEU'] || 'IsFromEU',
                value: props.config.serviceIISDABooleanChoice[iisdaContent.isfromeu.toString()]
            },
            {
                key: props.config.serviceIISDAInfoLabels['SectionName'] || 'SectionName',
                value: iisdaContent.sectionname
            },
            {
                key: props.config.serviceIISDAInfoLabels['Description'] || 'Description',
                value: iisdaContent.description
            },
            {
                key: props.config.serviceIISDAInfoLabels['IsInternalAdminService'] || 'IsInternalAdminService',
                value: props.config.serviceIISDABooleanChoice[iisdaContent.isinternaladminservice.toString()]
            },
            {
                key: props.config.serviceIISDAInfoLabels['IsRegime'] || 'IsRegime',
                value: props.config.serviceIISDAIsRegimeChoice[iisdaContent.isregime.toString()]
            },
            {
                key: props.config.serviceIISDAInfoLabels['RegimeName'] || 'RegimeName',
                value: iisdaContent.regimename
            },
            {
                key: props.config.serviceIISDAInfoLabels['BusinessActivityName'] || 'BusinessActivityName',
                value: iisdaContent.businessactivityname
            },
        ];
        if (!iisdaContent.isregime) {
            items.splice(9, 1);
        }
        if (!iisdaContent.batchidspecified) {
            items.splice(0, 1);
        }
        else {
            // Always remove BatchID
            items.splice(0, 1);
        }
        // Always remove ServiceNumber
        items.splice(0, 1);
        return items;
    }

    const renderIISDA = (iisdaContent: Array<any>)=>{
        return (<div className="service-info-container">
            
            <table className="service-info-table">
                <tbody>
                { iisdaContent.map((item: any, i:number) =>
                    <tr key={i}>
                        <td><p className="service-info-label">{item.key}</p></td>
                        <td ><p className="service-info-label">{item.value}</p></td>
                    </tr>
                )}
                </tbody>
            </table>
        </div>);

    }

    return (
        <Box style={{ paddingTop: "20px", paddingBottom: "16px" }}>
            {props.config.iisdaUrl && props.config.iisdaCode && iisdaContent.length > 0 && <Typography className={'text-highlight'}>{props.config.iisdaTitle}</Typography>}
            {props.config.iisdaUrl && props.config.iisdaCode && iisdaContent.length > 0 && renderIISDA(iisdaContent)}
            {props.config.eitTitle && <Typography className={'text-highlight'}>{props.config.eitTitle}</Typography>}
            {parse(htmlContent)}
        </Box>
    );
}
