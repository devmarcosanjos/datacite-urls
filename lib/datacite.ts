import axios, { AxiosInstance } from "axios";

const DATACITE_API_URL = process.env.NEXT_PUBLIC_DATACITE_API_URL || "https://api.datacite.org";
const DATACITE_TEST_API_URL = "https://api.test.datacite.org";

export function getDataCiteClient(
  username?: string,
  password?: string,
  useTest = false
): AxiosInstance {
  const baseURL = useTest ? DATACITE_TEST_API_URL : DATACITE_API_URL;
  
  const config: any = {
    baseURL,
    headers: {
      "Content-Type": "application/vnd.api+json",
    },
  };

  if (username && password) {
    config.auth = {
      username,
      password,
    };
  }

  return axios.create(config);
}

export async function fetchDOIs(
  clientId: string,
  pageSize = 1000
): Promise<{ dois: Array<{ id: string; url: string; precisaAtualizar: boolean; state?: string }> }> {
  const client = getDataCiteClient();
  
  try {
    const response = await client.get("/dois", {
      params: {
        "client-id": clientId,
        "page[size]": pageSize,
      },
    });

    const dois = response.data.data.map((item: any) => {
      const id = item.id;
      const url = item.attributes?.url || "";
      const urlDomain = process.env.URL_DOMAIN || "";
      const precisaAtualizar = urlDomain ? url.includes(urlDomain) : false;

      return {
        id,
        url,
        precisaAtualizar,
        state: item.attributes?.state,
        doi: item.attributes?.doi,
      };
    });

    return { dois };
  } catch (error: any) {
    throw new Error(
      `Erro ao buscar DOIs: ${error.response?.data?.errors?.[0]?.title || error.message}`
    );
  }
}

export async function updateDOIURL(
  doiId: string,
  newUrl: string,
  username: string,
  password: string,
  useTest = false
): Promise<any> {
  const client = getDataCiteClient(username, password, useTest);

  const payload = {
    data: {
      id: doiId,
      type: "dois",
      attributes: {
        url: newUrl,
      },
    },
  };

  try {
    const response = await client.put(`/dois/${encodeURIComponent(doiId)}`, payload);
    return response.data;
  } catch (error: any) {
    throw new Error(
      `Erro ao atualizar DOI: ${error.response?.data?.errors?.[0]?.title || error.message}`
    );
  }
}

export async function getDOI(
  doiId: string,
  useTest = false
): Promise<any> {
  const client = getDataCiteClient(undefined, undefined, useTest);
  
  try {
    const response = await client.get(`/dois/${encodeURIComponent(doiId)}`);
    return response.data;
  } catch (error: any) {
    throw new Error(
      `Erro ao buscar DOI: ${error.response?.data?.errors?.[0]?.title || error.message}`
    );
  }
}

