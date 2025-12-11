import { NextRequest, NextResponse } from "next/server";
import { getDOI, updateDOIURL } from "@/lib/datacite";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const doi = await getDOI(id);

    return NextResponse.json(doi);
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : "Erro desconhecido";
    console.error("Erro ao buscar DOI:", error);
    return NextResponse.json(
      {
        error: "Erro ao buscar DOI",
        detalhes: errorMessage,
      },
      { status: 500 }
    );
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const repositoryId = process.env.DATACITE_CLIENT_ID;
    const username = repositoryId || process.env.DATACITE_USER;
    const password = process.env.DATACITE_PASS;
    const useTest = process.env.DATACITE_USE_TEST === "true";

    // Log de debug
    console.log(`[API] Atualizando DOI: ${id}`);
    console.log(`[API] Credenciais encontradas: ${username ? 'Sim' : 'Não'} / ${password ? 'Sim' : 'Não'}`);
    console.log(`[API] Username length: ${username?.length || 0}, Password length: ${password?.length || 0}`);
    console.log(`[API] Username starts with: ${username?.substring(0, 10) || 'N/A'}... (origem: ${repositoryId ? 'DATACITE_CLIENT_ID' : 'DATACITE_USER'})`);
    console.log(`[API] Usar ambiente de teste: ${useTest}`);

    if (!username || !password) {
      console.error("[API] ERRO: Credenciais DataCite não configuradas no .env.local");
      return NextResponse.json(
        { 
          error: "Credenciais DataCite não configuradas",
          detalhes: "Verifique se DATACITE_CLIENT_ID (ou DATACITE_USER) e DATACITE_PASS estão definidos no arquivo .env.local"
        },
        { status: 400 }
      );
    }

    const body = await request.json();
    const { url: newUrl } = body;

    if (!newUrl) {
      return NextResponse.json(
        { error: "URL é obrigatória" },
        { status: 400 }
      );
    }

    // Validar URL
    try {
      new URL(newUrl);
    } catch {
      return NextResponse.json(
        { error: "URL inválida" },
        { status: 400 }
      );
    }

    // Tentar buscar DOI atual para obter URL antiga (opcional)
    // Segundo a documentação, PUT pode criar ou atualizar, então não é obrigatório buscar antes
    let currentUrl = "";
    try {
      const currentDOI = await getDOI(id, useTest);
      currentUrl = currentDOI.data.attributes.url || "";
      console.log(`[API] URL atual encontrada: ${currentUrl}`);
    } catch {
      console.log(`[API] Não foi possível buscar DOI atual (pode não existir ainda ou estar em outro ambiente): ${id}`);
      // Continua mesmo sem a URL antiga - o PUT pode criar ou atualizar
    }

    // Usar a URL fornecida pelo usuário diretamente (edição manual)
    const result = await updateDOIURL(id, newUrl, username, password, useTest);

    return NextResponse.json({
      ok: true,
      doi: id,
      oldUrl: currentUrl,
      newUrl: newUrl,
      dataciteResponse: result,
    });
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : "Erro desconhecido";
    console.error("Erro ao atualizar DOI:", error);
    return NextResponse.json(
      {
        error: "Erro ao atualizar DOI",
        detalhes: errorMessage,
      },
      { status: 500 }
    );
  }
}
