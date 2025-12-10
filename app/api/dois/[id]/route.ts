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
    const username = process.env.DATACITE_USER;
    const password = process.env.DATACITE_PASS;

    if (!username || !password) {
      return NextResponse.json(
        { error: "Credenciais DataCite não configuradas" },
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

    // Buscar DOI atual para obter URL antiga
    const currentDOI = await getDOI(id);
    const currentUrl = currentDOI.data.attributes.url || "";

    // Usar a URL fornecida pelo usuário diretamente (edição manual)
    const result = await updateDOIURL(id, newUrl, username, password);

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

