export type LogsApiResponse = {
  data: Array<Log>;
  meta: {
    totalRowCount: number;
  };
};

export interface EventId {
  id: number;
  name: string;
}

export interface Log {
  id: string;
  timestamp: Date;
  user_name: string;
  user_id: string;
  app: string;
  ip_address: string;
  func: string;
  level: string;
  user_agent: string;
  event_type: string;
  parameters: object;
  parametersStr: string;
  module: string;
  durationStr: string;
}