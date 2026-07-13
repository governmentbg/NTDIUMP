export type RolesApiResponse = {
  data: Array<Role>;
  meta: {
    totalRowCount: number;
  };
};

export interface Role {
  id: string;
  name: string;
  description: string;
}