"use client";

import { useState, useEffect } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { DOIList } from "@/components/doi-list";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { RefreshCw, Loader2, Link2, Info, CheckCircle2 } from "lucide-react";
import { DOIListItem } from "@/lib/types";

type UpdateResult = {
  status: "success" | "info" | "error";
  message: string;
  newUrl?: string;
  oldUrl?: string;
  response?: any;
};

const getStateLabel = (state?: string) => {
  switch (state) {
    case "findable":
      return "Publicado";
    case "registered":
      return "Registrado";
    case "draft":
      return "Rascunho";
    default:
      return "Desconhecido";
  }
};

export default function Home() {
  const [dois, setDOIs] = useState<DOIListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const pageSize = 10;
  const [selectedDOI, setSelectedDOI] = useState<DOIListItem | null>(null);
  const [newUrl, setNewUrl] = useState("");
  const [updateLoading, setUpdateLoading] = useState(false);
  const [updateError, setUpdateError] = useState<string | null>(null);
  const [updateResults, setUpdateResults] = useState<Record<string, UpdateResult>>({});
  const [lastResponse, setLastResponse] = useState<any | null>(null);
  const [confirmSend, setConfirmSend] = useState(false);
  const [confirmModalOpen, setConfirmModalOpen] = useState(false);

  const fetchDOIs = async () => {
    setLoading(true);
    setError(null);
    setPage(1);

    try {
      const response = await fetch("/api/dois");
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detalhes || data.error || "Erro ao buscar DOIs");
      }

      setDOIs(data.dois || []);
      if (!selectedDOI && data.dois?.length) {
        setSelectedDOI(data.dois[0]);
        setNewUrl(data.dois[0].url || "");
      }
    } catch (err: any) {
      setError(err.message || "Erro ao carregar DOIs");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDOIs();
  }, []);

  const handleSelectDOI = (doi: DOIListItem) => {
    setSelectedDOI(doi);
    setNewUrl(doi.url || "");
    setUpdateError(null);
    setLastResponse(updateResults[doi.id]?.response || null);
    setConfirmSend(false);
    setConfirmModalOpen(false);
  };

  const handleUpdate = async () => {
    if (!selectedDOI) return;
    if (!confirmSend) {
      setConfirmSend(true);
      setConfirmModalOpen(true);
      return;
    }
    setUpdateLoading(true);
    setUpdateError(null);
    setLastResponse(null);
    setConfirmSend(false);
    setConfirmModalOpen(false);

    try {
      const response = await fetch(
        `/api/dois/${encodeURIComponent(selectedDOI.id)}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ url: newUrl }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detalhes || data.error || "Erro ao atualizar URL");
      }

      const successMessage =
        data.message ||
        (data.oldUrl && data.newUrl
          ? `URL atualizada: ${data.oldUrl} -> ${data.newUrl}`
          : "URL atualizada com sucesso.");
      const status: UpdateResult["status"] =
        data.message && String(data.message).toLowerCase().includes("nada para")
          ? "info"
          : "success";

      const result: UpdateResult = {
        status,
        message: successMessage,
        newUrl: data.newUrl || newUrl,
        oldUrl: data.oldUrl,
        response: data,
      };

      setUpdateResults((prev) => ({
        ...prev,
        [selectedDOI.id]: result,
      }));
      setLastResponse(data);
      const updatedUrl = data.newUrl || newUrl;
      setNewUrl(updatedUrl);
      setDOIs((prev) =>
        prev.map((item) =>
          item.id === selectedDOI.id
            ? { ...item, url: updatedUrl, precisaAtualizar: false }
            : item
        )
      );
      setSelectedDOI((prev) =>
        prev ? { ...prev, url: updatedUrl, precisaAtualizar: false } : prev
      );
    } catch (err: any) {
      const message = err.message || "Erro ao atualizar URL";
      setUpdateResults((prev) => ({
        ...prev,
        [selectedDOI.id]: {
          status: "error",
          message,
        },
      }));
      setUpdateError(message);
    } finally {
      setUpdateLoading(false);
    }
  };

  const filteredDOIs = dois;

  const totalPages = Math.max(1, Math.ceil(filteredDOIs.length / pageSize));
  const currentPage = Math.min(page, totalPages);
  const startIndex = (currentPage - 1) * pageSize;
  const endIndex = startIndex + pageSize;
  const currentPageDOIs = filteredDOIs.slice(startIndex, endIndex);

  useEffect(() => {
    if (!selectedDOI && currentPageDOIs.length) {
      setSelectedDOI(currentPageDOIs[0]);
      setNewUrl(currentPageDOIs[0].url || "");
      setLastResponse(updateResults[currentPageDOIs[0].id]?.response || null);
    } else if (
      selectedDOI &&
      !filteredDOIs.find((item) => item.id === selectedDOI.id) &&
      currentPageDOIs.length
    ) {
      setSelectedDOI(currentPageDOIs[0]);
      setNewUrl(currentPageDOIs[0].url || "");
      setLastResponse(updateResults[currentPageDOIs[0].id]?.response || null);
    }
  }, [currentPageDOIs, selectedDOI, filteredDOIs, updateResults]);

  const needsUpdateCount = dois.filter((doi) => doi.precisaAtualizar).length;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-slate-100 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950">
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

            <div className="grid grid-cols-1 lg:grid-cols-[1.05fr_1.25fr] xl:grid-cols-[1fr_1.2fr] gap-4 lg:gap-6">
              <div className="min-w-0 lg:max-h-[70vh] lg:overflow-y-auto pr-2">
                <div className="rounded-md border bg-card">
                  <DOIList
                    dois={currentPageDOIs}
                    loading={loading}
                    onSelect={handleSelectDOI}
                    selectedId={selectedDOI?.id}
                    updateResults={updateResults}
                    startIndex={startIndex}
                  />
                  <div className="flex items-center justify-between gap-2 border-t px-3 py-3 text-sm text-muted-foreground">
                    <span>
                      Mostrando {filteredDOIs.length === 0 ? 0 : startIndex + 1}-
                      {Math.min(endIndex, filteredDOIs.length)} de {filteredDOIs.length}
                    </span>
                    <div className="flex items-center gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setPage((p) => Math.max(1, p - 1))}
                        disabled={currentPage <= 1 || loading}
                      >
                        Anterior
                      </Button>
                      <span className="text-xs text-muted-foreground">
                        Página {currentPage} / {totalPages}
                      </span>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                        disabled={currentPage >= totalPages || loading}
                      >
                        Próxima
                      </Button>
                    </div>
                  </div>
                </div>
              </div>

              <div className="lg:sticky lg:top-4 h-full">
                <Card className="h-full">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Link2 className="h-5 w-5" />
                      Atualizar URL
                    </CardTitle>
                    <CardDescription>
                      Selecione um DOI na lista para editar a URL e enviar o PUT.
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {!selectedDOI ? (
                      <div className="text-sm text-muted-foreground">
                        Nenhum DOI selecionado. Clique em um item na lista.
                      </div>
                    ) : (
                      <>
                        <div className="space-y-2">
                          <p className="text-sm text-muted-foreground">DOI selecionado</p>
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-mono text-sm">{selectedDOI.id}</span>
                            <Badge variant="secondary">{getStateLabel(selectedDOI.state)}</Badge>
                            {selectedDOI.precisaAtualizar && (
                              <Badge variant="destructive">Precisa atualizar</Badge>
                            )}
                            {updateResults[selectedDOI.id]?.status === "success" && (
                              <Badge variant="default" className="flex items-center gap-1">
                                <CheckCircle2 className="h-3 w-3" />
                                Atualizado
                              </Badge>
                            )}
                          </div>
                        </div>

                        <div className="space-y-2">
                          <p className="text-sm font-medium">URL atual</p>
                          <a
                            href={selectedDOI.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-sm text-blue-600 hover:underline break-all dark:text-blue-400"
                          >
                            {selectedDOI.url || "Sem URL"}
                          </a>
                        </div>

                        <div className="space-y-2">
                          <label htmlFor="newUrl" className="text-sm font-medium">
                            Nova URL
                          </label>
                          <Input
                            id="newUrl"
                            type="url"
                            value={newUrl}
                            onChange={(e) => {
                              setNewUrl(e.target.value);
                              setConfirmSend(false);
                            }}
                            placeholder="https://example.org"
                            disabled={updateLoading}
                          />
                          {updateError && (
                            <p className="text-sm text-destructive">{updateError}</p>
                          )}
                        </div>

                        <div className="flex items-center gap-2">
                          <Button onClick={handleUpdate} disabled={updateLoading}>
                            {updateLoading && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                            {confirmSend ? "Confirmar e enviar" : "Salvar e enviar PUT"}
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => {
                              setNewUrl(selectedDOI.url || "");
                              setUpdateError(null);
                              setConfirmSend(false);
                              setConfirmModalOpen(false);
                            }}
                            disabled={updateLoading}
                          >
                            Restaurar URL atual
                          </Button>
                        </div>
                        {confirmSend && !updateLoading && (
                          <p className="text-xs text-muted-foreground">
                            Clique novamente em “Confirmar e enviar” para mandar o PUT.
                          </p>
                        )}

                        {updateResults[selectedDOI.id] && (
                          <div
                            className={`rounded-md border p-3 text-sm ${
                              updateResults[selectedDOI.id].status === "success"
                                ? "border-emerald-500/50 bg-emerald-50 dark:bg-emerald-950/20"
                                : updateResults[selectedDOI.id].status === "info"
                                ? "border-blue-500/40 bg-blue-50 dark:bg-blue-950/20"
                                : "border-destructive/50 bg-destructive/10"
                            }`}
                          >
                            <div className="flex items-start gap-2">
                              {updateResults[selectedDOI.id].status === "success" ? (
                                <CheckCircle2 className="h-4 w-4 mt-0.5 text-emerald-600" />
                              ) : (
                                <Info className="h-4 w-4 mt-0.5 text-muted-foreground" />
                              )}
                              <div>
                                <p className="font-medium">
                                  {updateResults[selectedDOI.id].status === "success"
                                    ? "Atualizado"
                                    : updateResults[selectedDOI.id].status === "info"
                                    ? "Sem mudança"
                                    : "Erro"}
                                </p>
                                <p className="text-muted-foreground">
                                  {updateResults[selectedDOI.id].message}
                                </p>
                                {updateResults[selectedDOI.id].oldUrl && updateResults[selectedDOI.id].newUrl && (
                                  <p className="mt-1 text-xs text-muted-foreground">
                                    {updateResults[selectedDOI.id].oldUrl} → {updateResults[selectedDOI.id].newUrl}
                                  </p>
                                )}
                              </div>
                            </div>
                          </div>
                        )}

                        <div className="space-y-2">
                          <p className="text-sm font-medium">Dados da resposta</p>
                          <div className="rounded-md border bg-muted/40 p-3 text-xs">
                            <pre className="whitespace-pre-wrap break-all">
                              {lastResponse
                                ? JSON.stringify(lastResponse, null, 2)
                                : "Nenhuma chamada ainda para este DOI."}
                            </pre>
                          </div>
                        </div>
                      </>
                    )}
                  </CardContent>
                </Card>
              </div>
            </div>
          </CardContent>
        </Card>

        <Dialog open={confirmModalOpen} onOpenChange={setConfirmModalOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Confirmar envio</DialogTitle>
              <DialogDescription>
                Deseja enviar o PUT para atualizar a URL deste DOI?
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-2 text-sm">
              <p className="font-medium">DOI</p>
              <p className="font-mono text-sm break-all">{selectedDOI?.id || "Nenhum DOI selecionado"}</p>
              <p className="font-medium mt-3">Nova URL</p>
              <p className="text-muted-foreground break-all">{newUrl || "Sem URL"}</p>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setConfirmModalOpen(false)}>
                Cancelar
              </Button>
              <Button onClick={handleUpdate} disabled={updateLoading}>
                {updateLoading && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                Confirmar e enviar
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <footer className="bg-black text-white/90 mt-8">
        <div className="container mx-auto px-4 py-4 text-center text-xs space-x-1">
          <span>Desenvolvido por</span>
          <a
            href="https://www.marcosanjos.site/"
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium text-white underline-offset-2 hover:underline"
          >
            Marcos Anjos
          </a>
          <span>• Apoio</span>
          <a
            href="https://www.pedometria.org/"
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium text-white underline-offset-2 hover:underline"
          >
            Laboratório de Pedometria
          </a>
        </div>
      </footer>
    </div>
  );
}
