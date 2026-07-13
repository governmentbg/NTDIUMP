export type ElasticsearchApiResponse = {
  data: Array<Elasticsearch>;
  meta: {
    totalRowCount: number;
  };
};

export interface Elasticsearch {
  id: number;
}

export type ElasticsearchIndexesApiResponse = {
  data: Array<ElasticsearchIndex>;
  meta: {
    totalRowCount: number;
  };
};

export interface ElasticsearchIndex {
  name: string;
}

export type ElasticsearchLogsApiResponse = {
  data: Array<ElasticsearchLog>;
  meta: {
    totalRowCount: number;
  };
};

export interface ElasticsearchLog {
  name: string;
}
