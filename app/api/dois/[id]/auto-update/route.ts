import { NextRequest, NextResponse } from "next/server";
import { getDOI, updateDOIURL } from "@/lib/datacite";

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const repositoryId = process.env.DATACITE_CLIENT_ID;
    const username = repositoryId || process.env.DATACITE_USER;
    const password = process.env.DATACITE_PASS;
    const urlDomain = process.env.URL_DOMAIN || "";
    const newUrlDomain = process.env.NEW_URL_DOMAIN || "";

    if (!username || !password) {
      return NextResponse.json(
        { error: "Credenciais DataCite não configuradas (use DATACITE_CLIENT_ID e DATACITE_PASS)" },
        { status: 400 }
      );
    }

    if (!urlDomain || !newUrlDomain) {
      return NextResponse.json(
        { error: "URL_DOMAIN e NEW_URL_DOMAIN devem estar configurados" },
        { status: 400 }
      );
    }

    // Buscar DOI atual
    const currentDOI = await getDOI(id);
    const currentUrl = currentDOI.data.attributes.url || "";

    if (!currentUrl.includes(urlDomain)) {
      return NextResponse.json({
        ok: true,
        message: "DOI não usa o domínio antigo, nada para atualizar",
        doi: id,
        oldUrl: currentUrl,
        newUrl: currentUrl,
      });
    }

    // Trocar apenas o domínio
    const newUrl = currentUrl.replace(urlDomain, newUrlDomain);

    const result = await updateDOIURL(id, newUrl, username, password);

    return NextResponse.json({
      ok: true,
      doi: id,
      oldUrl: currentUrl,
      newUrl,
      dataciteResponse: result,
    });
  } catch (error: any) {
    console.error("Erro ao atualizar DOI:", error);
    return NextResponse.json(
      {
        error: "Erro ao atualizar DOI",
        detalhes: error.message || "Erro desconhecido",
      },
      { status: 500 }
    );
  }
}
