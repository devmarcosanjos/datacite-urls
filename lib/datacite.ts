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
): Promise<{ dois: Array<{ id: string; url: string; precisaAtualizar: boolean; state?: string; doi?: string; title?: string }> }> {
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
      const title = item.attributes?.titles?.[0]?.title || "";

      return {
        id,
        url,
        precisaAtualizar,
        state: item.attributes?.state,
        doi: item.attributes?.doi,
        title,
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
  const baseURL = useTest ? DATACITE_TEST_API_URL : DATACITE_API_URL;
  const endpoint = `${baseURL}/dois/${encodeURIComponent(doiId)}`;

  // Log de debug (sem mostrar credenciais)
  console.log(`[DataCite] Atualizando DOI: ${doiId}`);
  console.log(`[DataCite] Endpoint: ${endpoint}`);
  console.log(`[DataCite] Credenciais configuradas: ${username ? 'Sim' : 'Não'}`);
  console.log(`[DataCite] Ambiente: ${useTest ? 'TEST' : 'PRODUCTION'}`);

  // Payload exatamente como no curl que funciona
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
    console.log(`[DataCite] Sucesso ao atualizar DOI: ${doiId}`);
    return response.data;
  } catch (error: any) {
    const statusCode = error.response?.status;
    const statusText = error.response?.statusText;
    const errorData = error.response?.data;
    
    console.error(`[DataCite] Erro ao atualizar DOI: ${doiId}`);
    console.error(`[DataCite] Status: ${statusCode} ${statusText}`);
    console.error(`[DataCite] Resposta:`, JSON.stringify(errorData, null, 2));
    
    // Mensagem de erro mais detalhada
    const errorMessage = errorData?.errors?.[0]?.title || 
                        errorData?.errors?.[0]?.detail ||
                        error.message;
    
    throw new Error(
      `Erro ao atualizar DOI (${statusCode || 'N/A'}): ${errorMessage}`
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
