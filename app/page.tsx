"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { DOIList } from "@/components/doi-list";
import { RefreshCw, Filter, Loader2 } from "lucide-react";
import { DOIListItem } from "@/lib/types";

type FilterType = "all" | "needs-update";

export default function Home() {
  const [dois, setDOIs] = useState<DOIListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<FilterType>("all");

  const fetchDOIs = async () => {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch("/api/dois");
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detalhes || data.error || "Erro ao buscar DOIs");
      }

      setDOIs(data.dois || []);
    } catch (err: any) {
      setError(err.message || "Erro ao carregar DOIs");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDOIs();
  }, []);

  const filteredDOIs = dois.filter((doi) => {
    if (filter === "needs-update") {
      return doi.precisaAtualizar;
    }
    return true;
  });

  const needsUpdateCount = dois.filter((doi) => doi.precisaAtualizar).length;

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto py-8 px-4">
        <div className="mb-8">
          <h1 className="text-4xl font-bold tracking-tight mb-2">
            Gerenciador de DOIs DataCite
          </h1>
          <p className="text-muted-foreground">
            Gerencie e atualize URLs dos DOIs do seu repositório
          </p>
        </div>

        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>DOIs do Repositório</CardTitle>
                <CardDescription>
                  {loading
                    ? "Carregando..."
                    : `${dois.length} DOI${dois.length !== 1 ? "s" : ""} encontrado${dois.length !== 1 ? "s" : ""}`}
                  {needsUpdateCount > 0 && (
                    <span className="ml-2 text-destructive">
                      • {needsUpdateCount} precisa{needsUpdateCount !== 1 ? "m" : ""} atualização
                    </span>
                  )}
                </CardDescription>
              </div>
              <div className="flex items-center gap-2">
                <div className="flex items-center gap-1 border rounded-md">
                  <Button
                    variant={filter === "all" ? "default" : "ghost"}
                    size="sm"
                    onClick={() => setFilter("all")}
                    className="rounded-r-none"
                  >
                    <Filter className="h-4 w-4 mr-1" />
                    Todos
                  </Button>
                  <Button
                    variant={filter === "needs-update" ? "default" : "ghost"}
                    size="sm"
                    onClick={() => setFilter("needs-update")}
                    className="rounded-l-none"
                  >
                    Precisa Atualizar
                    {needsUpdateCount > 0 && (
                      <span className="ml-1 bg-background/20 px-1.5 py-0.5 rounded text-xs">
                        {needsUpdateCount}
                      </span>
                    )}
                  </Button>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={fetchDOIs}
                  disabled={loading}
                >
                  {loading ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <RefreshCw className="h-4 w-4" />
                  )}
                  <span className="ml-2">Atualizar</span>
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            {error && (
              <div className="mb-4 rounded-md bg-destructive/10 p-4 text-sm text-destructive">
                <p className="font-medium">Erro ao carregar DOIs</p>
                <p className="mt-1">{error}</p>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={fetchDOIs}
                  className="mt-3"
                >
                  Tentar novamente
                </Button>
              </div>
            )}

            <DOIList
              dois={filteredDOIs}
              loading={loading}
              onRefresh={fetchDOIs}
            />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
