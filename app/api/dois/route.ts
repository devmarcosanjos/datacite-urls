import { NextRequest, NextResponse } from "next/server";
import { fetchDOIs } from "@/lib/datacite";

export async function GET(request: NextRequest) {
  try {
    const clientId = process.env.DATACITE_CLIENT_ID;

    if (!clientId) {
      return NextResponse.json(
        { error: "DATACITE_CLIENT_ID não configurado" },
        { status: 500 }
      );
    }

    const dois = await fetchDOIs(clientId);

    return NextResponse.json(dois);
  } catch (error: any) {
    console.error("Erro ao buscar DOIs:", error);
    return NextResponse.json(
      {
        error: "Erro ao buscar DOIs",
        detalhes: error.message || "Erro desconhecido",
      },
      { status: 500 }
    );
  }
}

