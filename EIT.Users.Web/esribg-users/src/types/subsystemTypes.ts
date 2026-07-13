export type SubsystemTypesApiResponse = {
  data: Array<SubsystemType>;
  meta: {
    totalRowCount: number;
  };
};

export interface SubsystemEntityRole {
  id: string;
  roleId: string;
  roleName: string;
  description: string;
  subsystemEntityId: string;
}

export interface SubsystemType {
  id: string;
  code: string;
  name: string;
  description: string;
  subsystemEntityRoles: SubsystemEntityRole[];
}