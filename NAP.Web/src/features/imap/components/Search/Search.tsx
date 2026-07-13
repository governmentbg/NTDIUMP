"use client";


import dynamic from "next/dynamic";
import { CSSProperties, useEffect, useRef, useState } from "react";
import { useTranslations, useLocale } from "next-intl";

const ArcgisSearch = dynamic(
    () =>
        import("@arcgis/map-components-react").then(
            (mod) => mod.ArcgisSearch
        ),
    { ssr: false }
);

const CalciteAction = dynamic(
    () =>
        import("@esri/calcite-components-react").then(
            (mod) => mod.CalciteAction
        ),
    { ssr: false }
);

const CalciteLoader = dynamic(
    () =>
        import("@esri/calcite-components-react").then(
            (mod) => mod.CalciteLoader
        ),
    { ssr: false }
);

import { LAYERS_TITLES, useMapContext, useSearchSources } from "@/features/imap";
import { ViewUiPortal } from "../ViewUiPortal";

const buttonStyle: CSSProperties = {
    height: "34px",
    width: "34px"
};

const mobileButtonStyle: CSSProperties = {
    height: "48px",
    width: "48px"
};

const getDefaultSymbol = (geometryType: string): any=> {
    switch (geometryType) {
        case "point":
        case "multipoint":
            return {
                color: "#FFCA28",
                style: "circle",
                size: 10,
                outline: {
                    color: "#015B94",
                    width: 2
                },
                type: "simple-marker"
            };
        case "polyline":
            return {
                color: "#015B94",
                style: "short-dash",
                width: 4,
                type: "simple-line"
            };
        case "polygon":
            return {
                color: "#FFCA28",
                style: "solid",
                outline: {
                    color: "#015B94",
                    width: 2
                },
                type: "simple-fill"
            };
        default:
            return null;
    }
};

export function Search() {
    const { view, isMobile, isReady } = useMapContext();
    const locale = useLocale();
    const t = useTranslations("esrimap");
    const [expanded, setExpanded] = useState(!isMobile);
    const { sources } = useSearchSources({ view, t, locale });
    const [loading, setLoading] = useState(false);
    const [showOverlay, setShowOverlay] = useState(false);
    const searchRef = useRef<any>(null);

    useEffect(() => {
        if (!view) return;
        if (!searchRef.current) return;
        if (!isReady) return;
        const el = searchRef.current as any;
        el.view = view;
        if (!expanded) return;
        const ac = el.querySelector("calcite-autocomplete") as HTMLElement | null;
        if (!ac) return;
        ac.setAttribute("scale", isMobile ? "l" : "m");
    }, [view, expanded, isMobile, isReady]);

    useEffect(() => {
        if (!searchRef.current) return;
        if (!isReady) return;
        setExpanded(!isMobile);
    }, [isMobile, isReady])

    const handleSelect = async (e: CustomEvent<any>) => {
        const feature = e.detail?.result?.feature;
        if (!feature || !view) return;
        setShowOverlay(false);
        const sourceZoomScale = e.detail?.source?.zoomScale || 2000;
        const grLayer = view.map?.allLayers.find(l => l.type === "graphics") as __esri.GraphicsLayer;
        if (grLayer) {
            grLayer.removeAll();
        }
        view.map!.layers.toArray().forEach((l: any) => {
            if (feature.sourceLayer?.url?.includes(l?.url)) {
                const layer = l.findSublayerById(feature.sourceLayer?.layerId);
                if (l?.title === LAYERS_TITLES.Transport && !l?.visible) {
                    l.visible = true;
                }
                if (l?.title === LAYERS_TITLES.Roadside && !l?.visible) {
                    l.visible = true;
                }
                feature.popupTemplate = layer?.popupTemplate;
            }
        });
        view.openPopup({ features: [feature] });
        const highlight = feature.clone();
        if (grLayer) {
            highlight.symbol = getDefaultSymbol(highlight.geometry?.type as string);
            grLayer.add(highlight);
        }
        view.goTo({ target: highlight, scale: sourceZoomScale, }).catch(() => { });
    };

    const handleClick = () => {
        const exp = expanded;
        setExpanded(!exp);
    };

    return (
        <ViewUiPortal view={view} position={"top-left" as __esri.UIAddPosition} id="search-widget-container" >
            <CalciteAction
                scale={!isMobile ? "s" : "m"}
                icon={expanded ? "chevrons-right" : "search"}
                title={expanded ? t("search.collapseTooltip") : t("search.expandTooltip")}
                style={!isMobile ? buttonStyle : mobileButtonStyle}
                onClick={handleClick}
            >
            </CalciteAction>
            {sources && isReady && (
                <div className="search-wrapper" style={{ display: expanded ? "block" : "none" }}>
                    <ArcgisSearch
                        includeDefaultSourcesDisabled={true}
                        sources={sources}
                        onArcgisSelectResult={handleSelect}
                        searchAllDisabled={true}
                        locationDisabled={true}
                        messageOverrides={{ noResults: "" }}
                        onArcgisSuggestStart={() => {
                            const el = searchRef.current;
                            if (!el) return;
                            const term = String(el.searchTerm ?? "").trim();
                            const minChars = 1;
                            if (isMobile) {
                                setShowOverlay(term.length ? true : false);
                            } else {
                                setLoading(term.length >= minChars);
                            }
                        }}
                        onArcgisSearchStart={() => {
                            const el = searchRef.current;
                            if (!el) return;
                            const term = String(el.searchTerm ?? "").trim();
                            const minChars = 1;
                            if (isMobile) {
                                setShowOverlay(term.length ? true : false);
                            } else {
                                setLoading(term.length >= minChars);
                            }
                        }}
                        onArcgisSuggestComplete={() => setLoading(false)}
                        onArcgisSearchComplete={() => setLoading(false)}
                        onArcgisSearchClear={() => setShowOverlay(false)}
                        resultGraphicDisabled={true}
                        ref={searchRef}
                        //@ts-expect-error - type error
                        icon={false}
                    />
                    <div className="search-loading" style={{ display: loading && !isMobile ? "flex" : "none" }}>
                        <CalciteLoader label="searchLoader" scale="s" inline={true}></CalciteLoader>
                    </div>
                    <div className="search-overlay" style={{ display: expanded && isMobile && showOverlay ? "block" : "none" }} ></div>
                </div>
            )}
        </ViewUiPortal>
    );
}