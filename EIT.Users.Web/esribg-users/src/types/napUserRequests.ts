export type NAPUserRequestsApiResponse = {
  data: Array<NAPUserRequest>;
  meta: {
    totalRowCount: number;
  };
};

export interface NAPUserRequest {
  id: string;
  email: string;
  requestTime: Date;
  requestDateStr: string;
  username: string;
  personname: string;
  personid: string;
  organizationName: string;
  jobtitle: string;
  registerasadmin: number | null;
  externalflag: number;
  externalrequeststatus: number;
  externalorgname: string;
  externalorgidentification: string;
  externalorgemail: string;
  externalorgcontactdata: string;
  externalorgaddress: string;
  organizationTypeName: string;
  predictedRoles: { name: string; description: string }[];
}