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
import { UpdateUrlDialog } from "@/components/update-url-dialog";
import { Edit2, ExternalLink, Loader2, RefreshCw } from "lucide-react";
import { DOIListItem } from "@/lib/types";
import { Skeleton } from "@/components/ui/skeleton";

interface DOIListProps {
  dois: DOIListItem[];
  loading?: boolean;
  onRefresh?: () => void;
}

export function DOIList({ dois, loading, onRefresh }: DOIListProps) {
  const [editingDOI, setEditingDOI] = useState<DOIListItem | null>(null);
  const [updatingIds, setUpdatingIds] = useState<Set<string>>(new Set());

  const handleUpdateSuccess = () => {
    setEditingDOI(null);
    onRefresh?.();
  };

  const handleAutoUpdate = async (doi: DOIListItem) => {
    setUpdatingIds((prev) => new Set(prev).add(doi.id));

    try {
      const response = await fetch(
        `/api/dois/${encodeURIComponent(doi.id)}/auto-update`,
        {
          method: "PUT",
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detalhes || data.error || "Erro ao atualizar");
      }

      onRefresh?.();
    } catch (error: any) {
      alert(`Erro ao atualizar: ${error.message}`);
    } finally {
      setUpdatingIds((prev) => {
        const next = new Set(prev);
        next.delete(doi.id);
        return next;
      });
    }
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
                      <Edit2 className="h-4 w-4 mr-1" />
                      Editar
                    </Button>
                    {doi.precisaAtualizar && (
                      <Button
                        variant="default"
                        size="sm"
                        onClick={() => handleAutoUpdate(doi)}
                        disabled={updatingIds.has(doi.id)}
                      >
                        {updatingIds.has(doi.id) ? (
                          <Loader2 className="h-4 w-4 mr-1 animate-spin" />
                        ) : (
                          <RefreshCw className="h-4 w-4 mr-1" />
                        )}
                        Atualizar
                      </Button>
                    )}
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {editingDOI && (
        <UpdateUrlDialog
          open={!!editingDOI}
          onOpenChange={(open) => !open && setEditingDOI(null)}
          doiId={editingDOI.id}
          currentUrl={editingDOI.url}
          onSuccess={handleUpdateSuccess}
        />
      )}
    </>
  );
}

