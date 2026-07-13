export interface OrgRecord {
    id?: string | null;
    mtcId?: string | null;
    name: string;
    competencies: string;
    email?: string;
    site?: string;
    phone?: string;
    address?: string;
    idCode: string;
    organizationStatus?: string;
    organizationStatusDesc?: string;
    organizationLevel?: string;
    organizationLevelDesc?: string;
    organizationType?: string;
    organizationTypeDesc?: string;

    municipalities: string[];
    dataClasses: string[];

    is_eit_listed?: boolean,
    is_datex_listed: boolean,
    supports_datex_realtime: boolean,
    is_gtfs_listed: boolean,
    supports_gtfs_realtime: boolean
}