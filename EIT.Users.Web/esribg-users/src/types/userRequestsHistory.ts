export type UserRequestsHistoryApiResponse = {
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
  requeststatus: number;
  decisionDate: Date;
  externalflag: number;
  externalorgname: string;
  externalorgidentification: string;
  externalorgemail: string;
  externalorgcontactdata: string;
  externalorgaddress: string;
}