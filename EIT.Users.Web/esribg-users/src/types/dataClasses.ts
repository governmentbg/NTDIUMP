export type DataClassesApiResponse = {
    data: Array<DataClass>;
    meta: {
        totalRowCount: number;
    };
};

export interface DataClass {
    id: string;
    description: string;
    summary: string;
}