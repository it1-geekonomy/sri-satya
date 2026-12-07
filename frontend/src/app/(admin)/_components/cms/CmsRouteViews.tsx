"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { getStoredToken } from "../../_lib/auth";
import { cmsGetById, type CmsRecord } from "../../_lib/cms-api";
import { CMS_MODULES, type CmsModuleKey } from "../../_constants/cms-modules";
import { CmsDetailView } from "./CmsDetailView";
import { CmsForm } from "./CmsForm";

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
      <p className="py-10 font-45-light text-sm text-[#626260]">
        Loading {config.singularTitle.toLowerCase()}...
      </p>
    );
  }

  if (error || !record) {
    return (
      <div className="space-y-4">
        <div
          role="alert"
          className="border-l-2 border-[#6b1720] bg-[#fef8f5] px-4 py-3 font-45-light text-sm text-[#6b1720]"
        >
          {error ?? "Record not found."}
        </div>
        <Link
          href={config.basePath}
          className="inline-flex h-10 items-center border border-[#d6d6d2] px-4 font-55-roman text-xs text-[#202020] uppercase"
        >
          Back to {config.title}
        </Link>
      </div>
    );
  }

  return <CmsForm config={config} mode="edit" initialRecord={record} />;
}
