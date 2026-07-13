import { Box, Typography } from '@mui/material';
import React, { useEffect, useState } from 'react';

import InfoCard from './Cards/InfoCard';
import axios from 'axios';
import { appConfig } from '../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/Base/configs/appConfig';
import UrlHelper from '../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/Base/helpers/UrlHelper';
import Pagination from '@mui/material/Pagination';
import {
    getServerPagingDataPerPage,
    getServerPagingDataWithCount,
} from '../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/Base/components/AttributeTable/esri-table';
import HtmlView from '../News/HtmlView';
import InfoCardSmall from './Cards/InfoCardSmall';
import ContactsCard from './Cards/ContactsCard';
import OrganizationsCard from './Cards/OrganizationsCard';
import InfrastructureCard from './Cards/InfrastructureCard';
import ServicesCard from './Cards/ServicesCard';
import NewsCard from './Cards/NewsCard';
import { isMobile } from 'react-device-detect';
import ActionsController from '../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/ActionsController/ActionsController';
import {
    SourceActivityEnumNEW,
} from '../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/Base/interfaces/reducers/IAppConfig';
import EventsManager from '../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/ActionsController/EventsManager';
interface Props {
    display: boolean;
    home: any;
    newsTab: any;
    resolvedDisputesTab: any;
    setSelectedPanel?: (event: React.ChangeEvent<unknown>, panelKey: string) => void;
}

interface INewsItem {
    titlebg: string;
    bodybg: string;
    titleen: string;
    bodyen: string;
    createdon: number;
}

interface IStatItem {
    objectid: number;
    theme: string;
    title: string;
    total_count: number;
    total_length: number;
}

export interface IStatData {
    organizations: IStatItem;
    operators: IStatItem;
    municipalities: IStatItem;
    jointUsage: IStatItem;
    plannedActivity: IStatItem;
    regulators: IStatItem;
    others: IStatItem;
    commnet: IStatItem;
    comm: IStatItem;
    electric: IStatItem;
    railroad: IStatItem;
    services1: IStatItem;
    services2: IStatItem;
    services3: IStatItem;
    services4: IStatItem;
    services51: IStatItem;
    services52: IStatItem;
    services53: IStatItem;
}

const defaultStatItem = {
    objectid: 0,
    theme: '',
    title: '',
    total_count: 0,
    total_length: 0,
} as IStatItem;

const defaultStatData = {
    organizations: defaultStatItem,
    operators: defaultStatItem,
    municipalities: defaultStatItem,
    jointUsage: defaultStatItem,
    plannedActivity: defaultStatItem,
    regulators: defaultStatItem,
    others: defaultStatItem,
    commnet: defaultStatItem,
    comm: defaultStatItem,
    electric: defaultStatItem,
    railroad: defaultStatItem,
    services1: defaultStatItem,
    services2: defaultStatItem,
    services3: defaultStatItem,
    services4: defaultStatItem,
    services51: defaultStatItem,
    services52: defaultStatItem,
    services53: defaultStatItem,
};
const HomePanel = (props: Props) => {
    const [statisticData, setStatisticData] = useState<IStatData>(defaultStatData);
    const [page, setPage] = React.useState(1);
    const [totalPages, setTotalPages] = React.useState(0);
    const [pageSize, setPageSize] = React.useState(isMobile?1:10);
    const [news, setNews] = useState([] as INewsItem[]);
    const [contentVisible, setContentVisible] = useState(false);
    const heroRef = React.useRef<HTMLDivElement>(null);
    const contentRef = React.useRef<HTMLDivElement>(null);
    const [isEn,setIsEn] = useState<boolean>(false);
    
    useEffect(() => {
        var lang = window.getCookie("eit-lang");
        if(lang && lang=='en') {
            setIsEn(true);
        }
        const hero = heroRef.current;
        if (!hero) return;
        const content = contentRef.current;
        if (!content) return;
        animateTitle();
        if(isMobile){
            return;
        }
        const handleWheelDown = (e: WheelEvent) => {
            if (e.deltaY > 0) {
                setContentVisible(true);
            }
        };
        const handleWheelUp = (e: WheelEvent) => {
            if (e.deltaY < 0) {
                setContentVisible(false);
            }
        };
        hero.addEventListener('wheel', handleWheelDown);
        // content.addEventListener('wheel', handleWheelUp);
        return () => {
            hero.removeEventListener('wheel', handleWheelDown);
            // content.removeEventListener('wheel', handleWheelUp);
        };
    }, []);

    useEffect(() => {
        const summaryLinkKey = Object.keys(appConfig.data.links).find((key: string) => key === 'Summary_Url');
        if (summaryLinkKey) {
            const link = appConfig.data.links[summaryLinkKey];
            if (link && link.url) {
                getStatistics(appConfig.data.links['Summary_Url'].url);
            }
        }
        if (props.newsTab && props.newsTab.countUrl && props.newsTab.pageUrl) {
            const query = {
                query: {},
                paging: {
                    limit: pageSize,
                    offset: 0,
                    orderBy: [],
                },
            };
            getServerPagingDataWithCount(props.newsTab.pageUrl, props.newsTab.countUrl, query)
                .then((res: any) => {
                    if (res) {
                        const _features = (res?.data?.features || []).map((f: any) => f.attributes);
                        const _count = res?.count || 0;
                        const total = Math.ceil(_count / pageSize) || 1;
                        setNews(_features);
                        setTotalPages(total);
                    }
                })
                .catch((error) => {
                    console.error('Error fetching news:', error);
                });
        }
    }, []);

    const handlePageChange = (event: React.ChangeEvent<unknown>, value: number) => {
        setPage(value);
        if (props.newsTab && props.newsTab.pageUrl && value >= 1) {
            const query = {
                query: {},
                paging: {
                    limit: pageSize,
                    offset: isMobile? 1 * (value - 1) : 10 * (value - 1),
                    orderBy: [],
                },
            };
            getServerPagingDataPerPage(props.newsTab.pageUrl, query)
                .then((res: any) => {
                    const _features = (res?.features || []).map((f: any) => f.attributes);
                    setNews(_features);
                })
                .catch((error) => {
                    console.error('Error fetching news:', error);
                });
        }
    };

    const getStatistics = (url: string) => {
        axios
            .get(url)
            .then((res: any) => {
                const _stat = res.data as IStatData;
                if (_stat) {
                    setStatisticData(_stat);
                }
            })
            .catch((error) => {
                console.error('Error fetching statistics:', error);
            });
    };
    const animateTitle = () => {
        const heading = document.querySelector('#heading');
        setTimeout(() => {
            triggerAnimationSequence(heading);
        }, 1000);
    };

    const triggerAnimationSequence = (element: any) => {
        const lettersArray = element.innerHTML.trim().split('');
        let delay = 0;

        element.innerHTML = '';
        lettersArray.forEach((letter: string) => {
            let span = document.createElement('SPAN');
            let attr = document.createAttribute('data-animate');
            span.setAttributeNode(attr);
            span.innerHTML = letter;
            span.style.transitionDelay = `${delay}ms`;
            element.appendChild(span);

            void span.offsetWidth;
            span.classList.add('animated');
            delay += 70;
        });
        element.removeAttribute('data-animate');
    };

    const onCardClick = (buttonKey: string) => {
        ActionsController.trigger({ 
            activity: SourceActivityEnumNEW.BUTTON_CLICK,
            buttonPath: `panels/homeTab/infoCard${isMobile ? 'Mobile' : ''}/${buttonKey}`
        }, [] );
    };

    return (
        <Box
            sx={
                props.display
                    ?{ width: '100%', height: 'calc(100vh - 158px)', overflow: 'hidden', position: 'relative'}
                    : { display: 'none' }
            }
        >
            {/* Hero */}
            <Box
                ref={heroRef}
                className="hero-container"
                sx={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    width: '100%',
                    height: '100%',
                    overflow: 'hidden',
                    backgroundColor: '#07467C',
                }}
            >
                <Box
                    component="video"
                    style={{
                        width: 'auto',
                        height: '100%',
                        objectFit: 'contain',
                        float: 'right',
                    }}
                    src={isMobile?UrlHelper.getUrlPath(props.home.heroVideoUrlMobile, window.configUrl):UrlHelper.getUrlPath(props.home.heroVideoUrl, window.configUrl)}
                    autoPlay
                    loop
                    muted
                    playsInline
                    sx={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
                <Box
                    sx={{
                        position: 'absolute',
                        transform: 'translate(-50%, -50%)',
                        color: '#fff',
                    }}
                    className={isMobile?'hero-content-mobile':'hero-content'}
                >
                    <Typography data-animate id="heading" className={'hero-title'} >{props.home.heroTitle}</Typography>
                </Box>
                <Box className="arrow-container" onClick={() => setContentVisible(true)}>
                    <img src={UrlHelper.getUrlPath(props.home.heroArrowUrl, window.configUrl)} />
                    {/* <Box className="arrow-down" /> */}
                </Box>
            </Box>

            {/* Content panel */}
            <Box
                ref={contentRef}
                sx={{
                    position: 'absolute',
                    top: contentVisible ? 0 : '100vh', 
                    left: 0,
                    width: '100%',
                    height: '100vh',
                    backgroundColor: '#fafafa',
                    overflowY: 'auto',
                    transition: 'top 0.7s ease',
                    zIndex: 5,
                }}
            >
                <Box
                    style={
                        props.display
                            ? {
                                  display: 'flex',
                                  flexDirection: 'column',
                                  flex: 'auto 1',
                                  width: '100%',
                                  marginLeft: '2px',
                                  overflow: 'hidden',
                                  overflowY: 'auto',
                                  height: 'calc(100% - 166px)',
                              }
                            : { display: 'none' }
                    }
                >
                    <Box style={{ display: 'flex', flexDirection: 'column', flex: 'auto 1' }}>
                        <Box
                            sx={ isMobile? {  
                                display: 'flex',
                                flexDirection: 'column-reverse',
                                justifyContent: 'center',
                                alignItems: 'center',
                                paddingTop: '16px',
                                paddingBottom: '8px'
                            }:{
                                display: 'flex',
                                justifyContent: 'center',
                                flexWrap:  { xs: 'wrap-reverse', sm: 'nowrap' },
                                alignItems: 'start',
                                paddingTop: '42px',
                                paddingBottom: '8px',
                            }}
                        >
                            <Box style={ isMobile? {gap: '16px', display: 'flex', flexDirection: 'column', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'center'   }:{ gap: '16px', display: 'flex', flexWrap: 'wrap', justifyContent: 'center' }}>
                                <Box
                                    style={isMobile? {gap: '16px',
                                        display: 'flex',
                                        flexDirection: 'column',
                                        flexWrap: 'wrap',
                                        justifyContent: 'center',
                                        alignItems: 'center',
                                    }:
                                    {
                                        gap: '16px',
                                        display: 'flex',
                                        flexWrap: 'wrap',
                                        justifyContent: 'center',
                                        maxWidth: '576px',
                                    }}
                                >
                                    <InfoCard
                                        iconUrl={props.home.registers['1'].iconUrl}
                                        title={props.home.registers['1'].title}
                                        subtitle={props.home.registers['1'].subtitle}
                                        count={statisticData?.plannedActivity?.total_count}
                                        onClick={() => {
                                            onCardClick('1')
                                            if (props.setSelectedPanel) {
                                                props.setSelectedPanel({} as any, '2');
                                            }
                                        }}
                                    />
                                    <InfoCard
                                        iconUrl={props.home.registers['2'].iconUrl}
                                        title={props.home.registers['2'].title}
                                        subtitle={props.home.registers['2'].subtitle}
                                        count={statisticData?.jointUsage?.total_count}
                                        onClick={() => {
                                            onCardClick('2') 
                                            if (props.setSelectedPanel) {
                                                props.setSelectedPanel({} as any, '2');
                                            }
                                        }}
                                    />
                                    <InfoCardSmall
                                        iconUrl={props.home.registers['3'].iconUrl}
                                        title={props.home.registers['3'].title}
                                        subtitle={props.home.registers['3'].subtitle}
                                        onClick={() => {
                                            window.open(UrlHelper.getUrlPath(props.newsTab.lawUrl, window.configUrl), '_blank');
                                        }}
                                    />
                                    <InfoCardSmall
                                        iconUrl={props.home.registers['4'].iconUrl}
                                        title={props.home.registers['4'].title}
                                        subtitle={props.home.registers['4'].subtitle}
                                        onClick={() => {
                                            EventsManager.emit('openServicesMenu');
                                        }}
                                    />
                                    <InfoCardSmall
                                        iconUrl={props.home.registers['5'].iconUrl}
                                        title={props.home.registers['5'].title}
                                        subtitle={props.home.registers['5'].subtitle}
                                        onClick={() => {
                                            onCardClick('5')
                                            if (props.setSelectedPanel) {
                                                props.setSelectedPanel({} as any, '2');
                                            }
                                        }}
                                    />
                                    <InfoCardSmall
                                        iconUrl={props.home.registers['6'].iconUrl}
                                        title={props.home.registers['6'].title}
                                        subtitle={props.home.registers['6'].subtitle}
                                        onClick={() => {
                                            onCardClick('6') 
                                            if (props.setSelectedPanel) {
                                                props.setSelectedPanel({} as any, '2');
                                            }
                                        }}
                                    />
                                </Box>
                                <Box
                                    style={isMobile? {
                                        gap: '16px',
                                        display: 'flex',
                                        flexWrap: 'wrap',
                                        justifyContent: 'center',
                                        flexDirection: 'column',
                                        alignItems: 'center',
                                    }:{
                                        gap: '16px',
                                        display: 'flex',
                                        flexWrap: 'wrap',
                                        justifyContent: 'center',
                                        flexDirection: 'column',
                                    }}
                                >
                                    <OrganizationsCard statisticsData={statisticData} labels={props.home.labelsHome} />
                                    <InfrastructureCard
                                        title={props.home.infrastructureCardTitle}
                                        objectLabel={props.home.infrastructureCardObjecLabel}
                                        objectsLabel={props.home.infrastructureCardObjecsLabel}
                                        lengthLabel={props.home.infrastructureCardLengthLabel}
                                        statisticsData={statisticData}
                                        labels={props.home.labelsHome} 
                                    />
                                </Box>
                                <Box
                                    style={{
                                        gap: '16px',
                                        display: 'flex',
                                        flexWrap: 'wrap',
                                        justifyContent: 'center',
                                        flexDirection: 'column',
                                    }}
                                >
                                    <ServicesCard
                                        statisticsData={statisticData}
                                        resolvedDisputesTab={props.resolvedDisputesTab}
                                        labels={props.home.labelsHome} 
                                    />
                                    <ContactsCard infoCard={props.home.infoCardConfig} />
                                </Box>
                            </Box>
                            <Box
                                style={isMobile? {
                                    maxWidth: '398px',
                                    display: 'flex',
                                    flexDirection: 'column',
                                    alignContent: 'center',
                                }: {
                                    maxWidth: '398px',
                                    display: 'flex',
                                    flexDirection: 'column',
                                    alignContent: 'start',
                                    paddingLeft: '58px',
                                }}
                            >
                                <Box className={'news-header'} style={isMobile?{marginLeft: "0px"} : {}}>
                                    <Typography className={'news-header-title'}>{props.home.newsLabel}</Typography>
                                </Box>
                                <Box className={'news-container'} style={isMobile?{marginLeft: "0px"} : {}}>
                                    {news && news.length > 0
                                        ? news.map((item: INewsItem, index: number) => (
                                              <NewsCard
                                                  key={index}
                                                  title={isEn?item.titleen:item.titlebg}
                                                  date={new Date(item.createdon)
                                                      .toLocaleDateString('en-GB')
                                                      .replace(/\//g, '.')}
                                                  body={<HtmlView html={isEn?item.bodyen:item.bodybg} />}
                                              />
                                          ))
                                        : null}
                                </Box>
                                <Pagination
                                    style={{
                                        width: '100%',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        padding: '5px',
                                    }}
                                    count={totalPages}
                                    page={page}
                                    onChange={handlePageChange}
                                />
                            </Box>
                        </Box>
                    </Box>
                    {isMobile ?<Box className={'footer-container'} style={{ flexDirection: 'column', alignItems: 'center' }}>
                         <Box
                            style={{
                                flex: 1,
                                display: 'flex',
                                flexDirection: 'column',
                                justifyContent: 'center',
                                alignItems: 'center',
                            }}
                        >
                            <Typography className={'footer-text'}>{props.home.description}</Typography>
                            <Typography className={'footer-text'}>
                                {props.home.linkLabel}
                                <a className={'footer-link'} href={`mailto:${props.home.linkValue}`}>
                                    {props.home.linkValue}
                                </a>
                            </Typography>
                        </Box>
                        <Box style={{ display: 'flex', justifyContent: 'space-between', width: '100%'}}>
                        <img
                            alt=""
                            src={UrlHelper.getUrlPath(props.home.rightIconUrl, window.configUrl)}
                            style={{ maxHeight: '100px',  padding: '0 20px', flex: 0 }}
                        />
                        <img
                            alt=""
                            src={UrlHelper.getUrlPath(props.home.leftIconUrl, window.configUrl)}
                            style={{ maxHeight: '100px',  padding: '0 20px', flex: 0 }}
                        />
                        </Box>
                        
                    </Box>  :
                    <Box className={'footer-container'}>
                        <img
                            alt=""
                            src={UrlHelper.getUrlPath(props.home.leftIconUrl, window.configUrl)}
                            style={{ maxHeight: '100px', padding: '0 20px', flex: 0 }}
                        />

                        <Box
                            style={{
                                flex: 1,
                                paddingLeft: 10,
                                display: 'flex',
                                flexDirection: 'column',
                                justifyContent: 'center',
                                alignItems: 'center',
                            }}
                        >
                            <Typography className={'footer-text'}>{props.home.description}</Typography>
                            <Typography className={'footer-text'}>
                                {props.home.linkLabel}
                                <a className={'footer-link'} href={`mailto:${props.home.linkValue}`}>
                                    {props.home.linkValue}
                                </a>
                            </Typography>
                        </Box>
                        <img
                            alt=""
                            src={UrlHelper.getUrlPath(props.home.rightIconUrl, window.configUrl)}
                            style={{ maxHeight: '100px', padding: '0 20px', flex: 0 }}
                        />
                    </Box>}
                </Box>
            </Box>
        </Box>
    );
};

export default HomePanel;
