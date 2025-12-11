"use client";

import { useState } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ExternalLink, Pencil } from "lucide-react";
import { DOIListItem } from "@/lib/types";
import { Skeleton } from "@/components/ui/skeleton";
import { UpdateUrlDialog } from "@/components/update-url-dialog";

interface DOIListProps {
  dois: DOIListItem[];
  loading?: boolean;
  onRefresh?: () => void;
}

export function DOIList({ dois, loading, onRefresh }: DOIListProps) {
  const [editingDOI, setEditingDOI] = useState<DOIListItem | null>(null);
  const [toast, setToast] = useState<{ message: string; type: "success" | "error" | "info" } | null>(null);
  const [updateResults, setUpdateResults] = useState<
    Record<string, { status: "success" | "info" | "error"; message: string }>
  >({});

  const showToast = (
    message: string,
    type: "success" | "error" | "info" = "success"
  ) => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  const handleManualUpdateSuccess = (
    doi: DOIListItem,
    result?: { oldUrl?: string; newUrl?: string; message?: string }
  ) => {
    const successMessage =
      result?.message ||
      (result?.oldUrl && result?.newUrl
        ? `URL atualizada: ${result.oldUrl} -> ${result.newUrl}`
        : "URL atualizada com sucesso.");

    setUpdateResults((prev) => ({
      ...prev,
      [doi.id]: { status: "success", message: successMessage },
    }));

    showToast(successMessage, "success");
    setEditingDOI(null);
    onRefresh?.();
  };

  const getStateBadgeVariant = (state?: string) => {
    switch (state) {
      case "findable":
        return "default";
      case "registered":
        return "secondary";
      case "draft":
        return "outline";
      default:
        return "outline";
    }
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

  if (loading) {
    return (
      <div className="space-y-4">
        {[...Array(5)].map((_, i) => (
          <div key={i} className="flex items-center space-x-4">
            <Skeleton className="h-12 w-full" />
          </div>
        ))}
      </div>
    );
  }

  if (dois.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground">Nenhum DOI encontrado</p>
      </div>
    );
  }

  return (
    <>
      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>DOI</TableHead>
              <TableHead>URL</TableHead>
              <TableHead>Estado</TableHead>
              <TableHead className="text-right">Ações</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {dois.map((doi) => (
              <TableRow key={doi.id}>
                <TableCell className="font-mono text-sm">{doi.id}</TableCell>
                <TableCell>
                  <div className="flex items-center gap-2 max-w-md">
                    <a
                      href={doi.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-sm text-blue-600 hover:underline truncate dark:text-blue-400"
                      title={doi.url}
                    >
                      {doi.url || "Sem URL"}
                    </a>
                    {doi.url && (
                      <a
                        href={doi.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-muted-foreground hover:text-foreground"
                      >
                        <ExternalLink className="h-4 w-4" />
                      </a>
                    )}
                  </div>
                </TableCell>
                <TableCell>
                  <Badge variant={getStateBadgeVariant(doi.state)}>
                    {getStateLabel(doi.state)}
                  </Badge>
                  {doi.precisaAtualizar && (
                    <Badge variant="destructive" className="ml-2">
                      Precisa atualizar
                    </Badge>
                  )}
                </TableCell>
                <TableCell className="text-right">
                  <div className="flex items-center justify-end gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setEditingDOI(doi)}
                    >
                      <Pencil className="h-4 w-4 mr-1" />
                      Atualizar URL
                    </Button>
                  </div>
                  {updateResults[doi.id] && (
                    <p
                      className={`mt-2 text-xs ${
                        updateResults[doi.id].status === "success"
                          ? "text-emerald-600 dark:text-emerald-400"
                          : updateResults[doi.id].status === "info"
                          ? "text-blue-600 dark:text-blue-400"
                          : "text-destructive"
                      }`}
                    >
                      {updateResults[doi.id].message}
                    </p>
                  )}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {toast && (
        <div
          className={`fixed bottom-4 right-4 rounded-md px-4 py-3 shadow-lg text-sm ${
            toast.type === "success"
              ? "bg-emerald-600 text-white"
            : toast.type === "info"
              ? "bg-blue-600 text-white"
              : "bg-destructive text-white"
          }`}
        >
          {toast.message}
        </div>
      )}

      {editingDOI && (
        <UpdateUrlDialog
          open={!!editingDOI}
          doiId={editingDOI.id}
          currentUrl={editingDOI.url}
          onOpenChange={(open) => {
            if (!open) setEditingDOI(null);
          }}
          onSuccess={(result) => handleManualUpdateSuccess(editingDOI, result)}
        />
      )}
    </>
  );
}
