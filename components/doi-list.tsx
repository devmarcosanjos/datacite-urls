"use client";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { ExternalLink, CheckCircle2, AlertCircle } from "lucide-react";
import { DOIListItem } from "@/lib/types";
import { Skeleton } from "@/components/ui/skeleton";

interface DOIListProps {
  dois: DOIListItem[];
  loading?: boolean;
  onSelect?: (doi: DOIListItem) => void;
  selectedId?: string;
  updateResults?: Record<
    string,
    {
      status: "success" | "info" | "error";
      message: string;
      newUrl?: string;
      oldUrl?: string;
    }
  >;
  startIndex?: number;
}

export function DOIList({
  dois,
  loading,
  onSelect,
  selectedId,
  startIndex = 0,
}: DOIListProps) {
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
              <TableHead className="w-12 text-center">#</TableHead>
              <TableHead>DOI</TableHead>
              <TableHead>Nome do trabalho</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {dois.map((doi, index) => {
              const rowSelected = selectedId === doi.id;
              const statusColor =
                "border-l-4 border-transparent";

              return (
                <TableRow
                  key={doi.id}
                  className={`cursor-pointer transition-colors hover:bg-muted/50 ${
                    rowSelected ? "bg-primary/5 ring-2 ring-primary/40" : ""
                  } ${statusColor}`}
                  onClick={() => onSelect?.(doi)}
                  data-state={rowSelected ? "selected" : undefined}
                >
                  <TableCell className="text-center text-sm text-muted-foreground w-12">
                    {startIndex + index + 1}
                  </TableCell>
                  <TableCell className="font-mono text-sm break-words">
                    <div className="flex items-center gap-2">
                      <span className="underline-offset-2 hover:underline">{doi.id}</span>
                    </div>
                  </TableCell>
                  <TableCell className="max-w-[240px] sm:max-w-full">
                    <span className="line-clamp-2 text-sm text-muted-foreground">
                      {doi.title || "Sem título"}
                    </span>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>
    </>
  );
}
