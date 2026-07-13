export type ApplicationSettingsApiResponse = {
  data: Array<ApplicationSetting>;
  meta: {
    totalRowCount: number;
  };
};

export interface ApplicationSetting {
  id: string;
  name: string;
  description: string;
}