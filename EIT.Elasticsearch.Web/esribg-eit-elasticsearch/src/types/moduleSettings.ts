export type ModuleSettingsApiResponse = {
  data: Array<ModuleSetting>;
  meta: {
    totalRowCount: number;
  };
};

export interface ModuleSetting {
  applicationId: string;
  id: string;
  name: string;
  description: string;
}