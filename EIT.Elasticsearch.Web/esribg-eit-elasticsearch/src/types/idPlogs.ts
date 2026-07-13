export type IdPLogsApiResponse = {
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
  event_type: string;
  user_name: string;
  timestamp: Date;
  ip_address: string;
  user_agent: string;
  error: string;
  error_description: string;
  success: string;
}