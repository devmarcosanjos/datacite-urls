"use client";

import { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Loader2 } from "lucide-react";

interface UpdateUrlDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  doiId: string;
  currentUrl: string;
  onSuccess?: (result: {
    newUrl: string;
    oldUrl?: string;
    dataciteResponse?: any;
    message?: string;
  }) => void;
}

export function UpdateUrlDialog({
  open,
  onOpenChange,
  doiId,
  currentUrl,
  onSuccess,
}: UpdateUrlDialogProps) {
  const [url, setUrl] = useState(currentUrl);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Atualizar URL quando currentUrl mudar ou dialog abrir
  useEffect(() => {
    if (open) {
      setUrl(currentUrl);
      setError(null);
    }
  }, [open, currentUrl]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const response = await fetch(`/api/dois/${encodeURIComponent(doiId)}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ url }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detalhes || data.error || "Erro ao atualizar URL");
      }

      onSuccess?.({
        newUrl: url,
        oldUrl: data?.oldUrl,
        dataciteResponse: data?.dataciteResponse,
        message: data?.message,
      });
      onOpenChange(false);
    } catch (err: any) {
      setError(err.message || "Erro ao atualizar URL");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Atualizar URL do DOI</DialogTitle>
          <DialogDescription>
            Atualize a URL para o DOI: <strong>{doiId}</strong>
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit}>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <label htmlFor="url" className="text-sm font-medium">
                Nova URL
              </label>
              <Input
                id="url"
                type="url"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="https://example.org"
                required
                disabled={loading}
              />
            </div>
            {error && (
              <div className="rounded-md bg-destructive/10 p-3 text-sm text-destructive">
                {error}
              </div>
            )}
          </div>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={loading}
            >
              Cancelar
            </Button>
            <Button type="submit" disabled={loading}>
              {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Atualizar
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
