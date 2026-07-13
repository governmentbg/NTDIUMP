export interface CompanyData {
    name: string;
    email: string;
    site?: string;
    competencies?: string;
}

export interface FormState {
    idCode: string;
    companyName: string;
    companyAddress: string;
    email: string;
    phone: string;
}

export interface ErrorsState {
    idCode?: string;
    [key: string]: string | undefined;
}