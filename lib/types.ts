export interface DataCiteDOI {
  id: string;
  type: string;
  attributes: {
    doi: string;
    url?: string;
    state?: "draft" | "registered" | "findable";
    publicationYear?: string;
    titles?: Array<{ title: string }>;
    creators?: Array<{
      name: string;
      givenName?: string;
      familyName?: string;
    }>;
    [key: string]: unknown;
  };
}

export interface DataCiteResponse {
  data: DataCiteDOI | DataCiteDOI[];
  meta?: {
    total?: number;
    totalPages?: number;
  };
  links?: {
    self?: string;
    first?: string;
    last?: string;
    prev?: string;
    next?: string;
  };
}

export interface DOIListItem {
  id: string;
  url: string;
  precisaAtualizar: boolean;
  state?: "draft" | "registered" | "findable";
  doi?: string;
  title?: string;
}

export interface UpdateDOIPayload {
  data: {
    id: string;
    type: "dois";
    attributes: {
      url: string;
      [key: string]: unknown;
    };
  };
}
