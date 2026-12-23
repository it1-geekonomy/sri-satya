"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { getStoredToken } from "../../_lib/auth";
import { cmsGetById, type CmsRecord } from "../../_lib/cms-api";
import { CMS_MODULES, type CmsModuleKey } from "../../_constants/cms-modules";
import { CmsDetailView } from "./CmsDetailView";
import { CmsForm } from "./CmsForm";
import { CmsPageHeader } from "./CmsPageHeader";

export function CmsCreateView({ moduleKey }: { moduleKey: CmsModuleKey }) {
  // Cache Components keeps this page mounted after navigation, so a later
  // Create click would otherwise reopen the previous draft.
  const { bfcacheId } = useRouter();
  return <CmsForm key={bfcacheId} config={CMS_MODULES[moduleKey]} mode="create" />;
}

function resolveRecordId(id: string | string[] | undefined): string {
  if (Array.isArray(id)) return id[0] ?? "";
  return typeof id === "string" ? id : "";
}

export function CmsDetailViewPage({
  moduleKey,
  id,
}: {
  moduleKey: CmsModuleKey;
  id?: string;
}) {
  const params = useParams<{ id: string }>();
  return <CmsDetailView moduleKey={moduleKey} id={id || resolveRecordId(params.id)} />;
}

export function CmsEditViewPage({
  moduleKey,
  id,
}: {
  moduleKey: CmsModuleKey;
  id?: string;
}) {
  const params = useParams<{ id: string }>();
  const recordId = id || resolveRecordId(params.id);
  const config = CMS_MODULES[moduleKey];
  const [record, setRecord] = useState<CmsRecord | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setRecord(null);
    setError(null);

    if (!recordId) {
      return;
    }

    const token = getStoredToken();
    if (!token) {
      setLoading(false);
      setError("Record not found.");
      return;
    }

    cmsGetById(config.endpoint, recordId, token)
      .then((data) => {
        if (cancelled) return;
        setRecord(data);
        setError(null);
      })
      .catch((err) => {
        if (cancelled) return;
        setError(err instanceof Error ? err.message : "Failed to load record.");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [config.endpoint, recordId]);

  if (loading) {
    return (
      <div className="flex flex-col gap-6">
        <CmsPageHeader
          moduleKey={moduleKey}
          segment="edit"
          recordId={recordId}
        />
        <p className="font-45-light text-sm text-[#626260]">
          Loading {config.singularTitle.toLowerCase()}...
        </p>
      </div>
    );
  }

  if (error || !record) {
    return (
      <div className="flex flex-col gap-6">
        <CmsPageHeader
          moduleKey={moduleKey}
          segment="edit"
          recordId={recordId}
        />
        <div
          role="alert"
          className="border-l-2 border-[#6b1720] bg-[#fef8f5] px-4 py-3 font-45-light text-sm text-[#6b1720]"
        >
          {error ?? "Record not found."}
        </div>
      </div>
    );
  }

  return (
    <CmsForm
      key={`${record.id}:${String(record.updatedAt ?? "")}`}
      config={config}
      mode="edit"
      initialRecord={record}
    />
  );
}
