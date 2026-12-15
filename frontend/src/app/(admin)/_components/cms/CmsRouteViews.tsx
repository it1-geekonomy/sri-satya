"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { getStoredToken } from "../../_lib/auth";
import { cmsGetById, type CmsRecord } from "../../_lib/cms-api";
import { CMS_MODULES, type CmsModuleKey } from "../../_constants/cms-modules";
import { CmsDetailView } from "./CmsDetailView";
import { CmsForm } from "./CmsForm";
import { CmsPageHeader } from "./CmsPageHeader";

export function CmsCreateView({ moduleKey }: { moduleKey: CmsModuleKey }) {
  return <CmsForm config={CMS_MODULES[moduleKey]} mode="create" />;
}

export function CmsDetailViewPage({ moduleKey }: { moduleKey: CmsModuleKey }) {
  const params = useParams<{ id: string }>();
  return <CmsDetailView moduleKey={moduleKey} id={params.id} />;
}

export function CmsEditViewPage({ moduleKey }: { moduleKey: CmsModuleKey }) {
  const params = useParams<{ id: string }>();
  const config = CMS_MODULES[moduleKey];
  const [record, setRecord] = useState<CmsRecord | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    const token = getStoredToken();
    if (!token) return;

    cmsGetById(config.endpoint, params.id, token)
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
  }, [config.endpoint, params.id]);

  if (loading) {
    return (
      <div className="flex flex-col gap-6">
        <CmsPageHeader
          moduleKey={moduleKey}
          segment="edit"
          recordId={params.id}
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
          recordId={params.id}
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

  return <CmsForm config={config} mode="edit" initialRecord={record} />;
}
