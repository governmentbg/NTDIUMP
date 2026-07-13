export type PermissionApiResponse = {
  data: Array<Permission>;
  meta: {
    totalRowCount: number;
  };
};

export interface Permission {
  id: string;
  code: string;
  name: string;
  description: string;
}