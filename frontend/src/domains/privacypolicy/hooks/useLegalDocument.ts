"use client";

import { useEffect, useState } from "react";
import { fetchLegalDocument, type CmsLegalDocument, type LegalKind } from "@/lib/api/legalDocuments";

type LegalDocumentState = {

    status: "loading" | "ready";
  document: CmsLegalDocument | null;
};

export function useLegalDocument(kind: LegalKind): LegalDocumentState {
  const [state, setState] = useState<LegalDocumentState>({ status: "loading", document: null });

  useEffect(() => {
    const controller = new AbortController();

    fetchLegalDocument(kind, controller.signal)
      .then((document) => setState({ status: "ready", document }))
      .catch((error: Error) => {
        if (error.name === "AbortError") return;
        console.warn("[legal] could not load document:", error.message);
        setState({ status: "ready", document: null });
      });

    return () => controller.abort();
  }, [kind]);

  return state;
}