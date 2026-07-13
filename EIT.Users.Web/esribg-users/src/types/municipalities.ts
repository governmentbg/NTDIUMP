export type MunicipalitiesApiResponse = {
    data: Array<Municipality>;
    meta: {
        totalRowCount: number;
    };
};

export interface Municipality {
    id: string;
    name: string;
    regionName: string;
}