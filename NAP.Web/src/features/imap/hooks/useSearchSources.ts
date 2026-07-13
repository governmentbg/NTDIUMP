"use client";


import { useEffect, useState } from "react";
import { fetchEsriConfig } from "@/shared/hooks";
import { withBasePath } from "@/shared/utils";

type UseSearchSourcesProps = {
    view: __esri.MapView | null;
    t: any;
    locale: string;
};

const formatTemplateText = (results: any, layer: __esri.FeatureLayer, field: string) => {
    if (results?.length) {
        const locationDomain = layer?.getFieldDomain(field) as any;
        results.map((r: any) => {
            const text: string = r.text;
            const domainPart = text?.split("___")![0] || "";
            if (domainPart != "0") {
                const textPart = text?.split("___")![1] || "";
                const name = (locationDomain?.codedValues || []).find((cv: any) => cv.code == domainPart)?.name || "";
                r.text = `${name ? name : ""}${textPart}`;
            }
            return r;
        })
    }
    return results
};

const getSettlementPopupContent = (locale: string) => {
    if (locale === "bg") {
        return '<div style="padding:2rem;">{prefixtype}<strong>{name}</strong>, общ.<strong>{munname}</strong>, обл.<strong>{regionname}</strong></div>';
    }
    return '<div style="padding:2rem;"><strong>{name}</strong>, <strong>{munname}</strong> Municipality, <strong>{regionname}</strong> Region</div>';
};

const handleStopsSearch = async (params: any, locale?: string) => {
    if (!params.suggestTerm) return;
    try {
        const res = await fetch(withBasePath(`/api/popups/search/stops`), {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                text: params.suggestTerm,
                count: params.maxSuggestions,
                geometry: params?.geometry ?? {},
                locale: locale || "bg"
            })
        });
        const data = await res.json();
        return data;
    } catch (error) {
        console.error(error)
        return {};
    }
};

export function useSearchSources({
    view,
    t,
    locale,
}: UseSearchSourcesProps) {

    const [sources, setSources] = useState<__esri.Collection<__esri.SearchSource | any>>();

    useEffect(() => {
        if (!view) return;

        let cancelled = false;

        (async () => {
            const esriConfig = await fetchEsriConfig();

            const FeatureLayer = (await import("@arcgis/core/layers/FeatureLayer")).default;
            const LayerSearchSource = (await import("@arcgis/core/widgets/Search/LayerSearchSource")).default;
            const SearchSource = (await import("@arcgis/core/widgets/Search/SearchSource")).default;
            const Collection = (await import("@arcgis/core/core/Collection")).default;
            const Point = (await import("@arcgis/core/geometry/Point")).default;
            const Graphic = (await import("@arcgis/core/Graphic")).default;

            const settlementLayer = new FeatureLayer({
                url: esriConfig.settlementsServiceUrl,
                popupEnabled: true,
                title: "Settlement",
                popupTemplate: {
                    title: t("search.settlement"),
                    content: getSettlementPopupContent(locale),
                }
            });

            const stopLayer = new FeatureLayer({
                url: esriConfig.stopsServiceUrl,
                title: "Stop",
            });

            const railwayLayer = new FeatureLayer({
                url: esriConfig.railwayServiceUrl,
                title: "Station",
            });

            const lineLayer = new FeatureLayer({
                url: esriConfig.linesServiceUrl,
                title: "Line",
            });

            const poiPointLayer = new FeatureLayer({
                url: esriConfig.poiPointServiceUrl,
                title: "POI_Point",
            });

            const settlementSource = new LayerSearchSource({
                name: t("search.placesName"),
                layer: settlementLayer,
                searchFields: ["name"],
                displayField: "name",
                suggestionTemplate: "{name}, общ.{munname}, обл.{regionname}",
                outFields: ["prefixtype", "name", "munname", "regionname"],
                placeholder: t("search.placesPlaceholder"),
                exactMatch: false,
                zoomScale: 20000,
                prefix: "%",
                getSuggestions: async (params: any) => {
                    const def = new LayerSearchSource({
                        layer: settlementLayer,
                        searchFields: ["name"],
                        displayField: "name",
                        suggestionTemplate: "{prefixtype}___{name}, общ.{munname}, обл.{regionname}",
                        outFields: ["prefixtype", "name", "munname", "regionname"],
                        exactMatch: false,
                        prefix: "%",
                    });

                    if (def && def.getSuggestions) {
                        const results: __esri.SuggestResult[] = (await def.getSuggestions(params)) || [];
                        return formatTemplateText(results, settlementLayer, "prefixtype");
                    }
                },
            });

            const stopSource = new SearchSource({
                placeholder: t("search.stopsPlaceholder"),
                //@ts-expect-error - type error
                name: t("search.stopsName"),
                suggestionTemplate: "{stop_name} ({stop_code})",
                zoomScale: 2000,
                minSuggestCharacters: 1,
                maxSuggestions: 10,
                maxResults: 10,
                getSuggestions: async (params: any) => {
                    const mapCenter = new Point({
                        latitude: view.center.latitude,
                        longitude: view.center.longitude
                    });
                    params.geometry = { ...mapCenter.toJSON(), geometryType: "esriGeometryPoint" };
                    params.view = view;
                    const results = await handleStopsSearch(params, locale);
                    const features = results?.features;
                    if (!features) return [];
                    return features.map((feature: __esri.Graphic) => {
                        const feat = new Graphic({
                            geometry: Point.fromJSON(feature.geometry),
                            attributes: feature.attributes,
                            popupTemplate: feature.popupTemplate,
                            symbol: feature.symbol
                        });
                        (feat as any).sourceLayer = stopLayer;
                        return {
                            key: feat.attributes.objectid,
                            text: feat.attributes.stop_code ? `${feat.attributes.stop_name} (${feat.attributes.stop_code})` : `${feat.attributes.stop_name}` ,
                            sourceIndex: params.sourceIndex,
                            feature: feat
                        };
                    });


                },
                getResults: async (params: any) => {
                    const feat = params.suggestResult?.feature;
                    if (!feat) return [];
                    return [
                        {
                            feature: feat,
                            name: params.suggestResult.text,
                            key: params.suggestResult.key,
                            sourceIndex: params.suggestResult.sourceIndex,
                            extent: null,
                            target: feat
                        }
                    ];
                }
            });

            const lineSource = new LayerSearchSource({
                name: t("search.routesName"),
                layer: lineLayer,
                searchFields: ["route_short_name"],
                displayField: "route_short_name",
                suggestionTemplate: "{route_long_name} ({route_short_name})",
                outFields: ["route_long_name", "route_short_name", "route_id"],
                placeholder: t("search.routesPlaceholder"),
                exactMatch: false,
                zoomScale: 40000,
                minSuggestCharacters: 1,
                maxSuggestions: 10,
            });

            const trainStationSource = new LayerSearchSource({
                name: t("search.trainStationsName"),
                layer: railwayLayer,
                searchFields: ["name"],
                displayField: "name",
                suggestionTemplate: "{name}",
                outFields: ["name"],
                placeholder: t("search.trainStationsPlaceholder"),
                exactMatch: false,
                zoomScale: 2000,
                prefix: "%",
            });

            const busStationSource = new LayerSearchSource({
                name: t("search.busStationsName"),
                layer: poiPointLayer,
                searchFields: ["name"],
                displayField: "name",
                suggestionTemplate: "{name}",
                outFields: ["name"],
                placeholder: t("search.busStationsPlaceholder"),
                exactMatch: false,
                zoomScale: 2000,
                prefix: "%",
                filter: { where: "objecttype = 'BusStation'" },
                minSuggestCharacters:2
            });

            const _sources = new Collection<__esri.LayerSearchSource>([
                stopSource,
                lineSource,
                busStationSource,
                trainStationSource,
                settlementSource,
            ]);

            if (!cancelled) setSources(_sources);
        })();

        return () => { cancelled = true; };

    }, [view, t, locale]);

    return { sources };
}
