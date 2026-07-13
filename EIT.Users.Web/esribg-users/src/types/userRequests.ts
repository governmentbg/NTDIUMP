export type UserRequestsApiResponse = {
  data: Array<UserRequest>;
  meta: {
    totalRowCount: number;
  };
};

export interface UserRequest {
  id: string;
  email: string;
  requestTime: Date;
  requestDateStr: string;
  username: string;
  personname: string;
  personid: string;
  organizationName: string;
  jobtitle: string;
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