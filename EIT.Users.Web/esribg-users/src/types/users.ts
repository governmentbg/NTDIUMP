export type UsersApiResponse = {
  data: Array<User>;
  meta: {
    totalRowCount: number;
  };
};

export interface User {
  id: string;
  username: string;
  personname: string;
  organizationName: string;
  organizationTypeName: string;
  jobtitle: string;
  email: string;
  status: number;
  color: string;
  contactData: string;
  additionalInfo: string;
  lastFailedLogin: Date;
  lockedUntil: Date;
  isTempLocked: boolean;
  roles: Role[];
  permissions: Permission[];
  revokedPermissions: Permission[];
}

export interface Role {
  id: string;
  name: string;
  description?: string;
  permissions: Permission[];
}

export interface Permission {
  id: string;
  name: string;
  description?: string;
  source?: "role" | "individual" | "revoked";
}