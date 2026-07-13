export type FunctionalitiesApiResponse = {
  data: Array<FunctionalitySetting>;
  meta: {
    totalRowCount: number;
  };
};

export interface FunctionalitySetting {
  moduleId?: string;
  id: string;
  name: string;
  description: string;
}

export interface EventType {
  functionalityId?: string | null;
  applicationId?: string | null;
  moduleId?: string | null;
  id: string;
  name: string;
}
