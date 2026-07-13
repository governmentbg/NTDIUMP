export type IndexPatternSettingsApiResponse = {
  data: Array<IndexPattern>;
  meta: {
    totalRowCount: number;
  };
};

export interface IndexPattern {
  id: number;
  pattern: string;
  name: string;
}