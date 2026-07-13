export type UserSessionsApiResponse = {
  data: Array<UserSession>;
  meta: {
    totalRowCount: number;
  };
};

export interface UserSession {
  sessionId: string;
  subject: string;
  username: string;
  fullName: string;
  createdAt: Date;
  createdAtStr: string;
  lastActivityUtc: Date;
  expiresAtUtc: Date;
  revokedAtUtc: Date;
  reason: string;
  clientCount: number;
}