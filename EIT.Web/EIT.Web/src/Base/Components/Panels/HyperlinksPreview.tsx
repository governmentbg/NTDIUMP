import { Accordion, AccordionDetails, AccordionSummary, Grid, Typography, IconButton, Link, Box } from '@mui/material';
import React, { useEffect } from 'react';
import EventsManager from '../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/ActionsController/EventsManager';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import UrlHelper from '../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/Base/helpers/UrlHelper';
import ActionsController from '../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/ActionsController/ActionsController';
import { IButtonInfo, IUrlInfo } from '../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/Base/interfaces/reducers/IAppConfig';
import CloseIcon from '@mui/icons-material/Close';
import { isMobile } from 'react-device-detect';
interface HyperLink {
    name: string;
    hyperlinkurl: string;
    typeId: number;
    description: string;
}

const renderHyperlink = (props: HyperLink) => {
    return (
        <Box style={{ display: 'flex', flexDirection: 'column', height: '100%', margin: '5px', padding: '10px' }}>
            <Typography className={'text'} style={{ paddingBottom: '5px' }}>{props.description}</Typography>
            <Link className={'link'} href={props.hyperlinkurl} target="_blank"
                        rel="noreferrer">
                {props.name}
            </Link>
        </Box>
    );
};

interface HyperLinkSection {
    title: string;
    hyperLinks: Array<HyperLink>;
    index: number;
    emptyData?: string;
}
const HyperlinksSection = (props: HyperLinkSection) => {
    return (
        <Accordion key={props.title} style={{ padding: '0px', margin: '0px' }} defaultExpanded={false}>
            <AccordionSummary
                expandIcon={<ExpandMoreIcon />}
                aria-controls={`panel${props.index}-type`}
                id={`hyperlink-type-${props.index}`}
            >
                <Typography className={'text-highlight'} >{props.title}</Typography>
            </AccordionSummary>
            <AccordionDetails style={{ display: 'flex', flexDirection: 'column', padding: '0px', margin: '5px' }}>
                {props.hyperLinks.length ? (
                    props.hyperLinks.map((hyperLink) => {
                        return renderHyperlink(hyperLink);
                    })
                ) : (
                    <Typography
                        className={'text'}
                        style={{ marginBottom: '20px', marginLeft: '25px'  }}
                    >
                        {props.emptyData}
                    </Typography>
                )}
            </AccordionDetails>
        </Accordion>
    );
};

interface OwnProps {
    hyperlinkPreviewConfig: {
        hyperLinkSectionTitles: Array<string>;
        title: string;
        close: IButtonInfo;
        emptyData?: string;
    };
}

const HyperlinksPreview = (props: OwnProps) => {
    const [hyperlinks, setHyperlinks] = React.useState<Array<HyperLink>>([]);

    useEffect(() => {
        EventsManager.on('loadHyperlinks', (data: any) => {
            setHyperlinks(data[0][0].features[0].attributes.hyperlinks);
        });
    }, []);

    const handleCloseButton = () => {
        ActionsController.trigger({
            activity: 'buttonClicked',
            buttonPath: `panels/hyperlinkPreview/closeButton`,
        });
    };
    return (
        <Box className={'content-panel'} style={{ height: '100%', display: 'flex', flexDirection: 'column', padding: '0', maxWidth: '100%',  margin: '0', maxHeight: '100%' }}>
            <Grid style={{ backgroundColor: '#015b94', width:' 100%', display: 'flex', alignItems:'center', height: '48px' }} className={'system-info-header'}>
                <Typography component={'p'} textAlign={'center'} style={{ color: 'white' }} >
                    {props.hyperlinkPreviewConfig.title}
                </Typography>
                  <IconButton style={{ position: 'absolute', top: '5px', right: '5px'}} onClick={handleCloseButton}>
                        <CloseIcon style={{ color: 'white' }}/>
                    </IconButton>
            </Grid>
            <Grid style={{height: "calc(((100vh - 224px) / 2) - 50px)", display: 'flex', flexDirection: 'column', margin: '5px', overflow: 'auto' }}>
                {props.hyperlinkPreviewConfig.hyperLinkSectionTitles.map((sectionTitle, index) => {
                    let filteredHyperlinks = hyperlinks.filter((hyperlink) => hyperlink.typeId === index+1);
                    return (
                        <HyperlinksSection
                            title={sectionTitle}
                            hyperLinks={filteredHyperlinks}
                            index={index}
                            emptyData={props.hyperlinkPreviewConfig.emptyData}
                        />
                    );
                })}
            </Grid>
        </Box>
    );
};

export default HyperlinksPreview;
