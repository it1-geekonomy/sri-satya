import type { ReactNode } from "react";
import { CMS_MODULES, type CmsModuleKey } from "../../_constants/cms-modules";
import {
  getCmsBreadcrumbs,
  type CmsBreadcrumbSegment,
} from "../../_lib/cms-breadcrumbs";
import type { CmsRecord } from "../../_lib/cms-api";
import { AdminCmsBreadcrumb } from "./AdminCmsBreadcrumb";

type CmsPageHeaderProps = {
  moduleKey: CmsModuleKey;
  segment: CmsBreadcrumbSegment;
  recordId?: string;
  recordLabel?: string;
  record?: CmsRecord;
  actions?: ReactNode;
};

export function CmsPageHeader({
  moduleKey,
  segment,
  recordId,
  recordLabel,
  record,
  actions,
}: CmsPageHeaderProps) {
  const config = CMS_MODULES[moduleKey];
  const items = getCmsBreadcrumbs(
    config,
    segment,
    recordId,
    recordLabel,
    record,
  );

  return (
    <div className="flex flex-col gap-3 border-b border-[#e5e5e2] pb-4 lg:flex-row lg:items-center lg:justify-between lg:gap-6 lg:pb-5">
      <div className="w-full min-w-0 lg:max-w-[min(100%,42rem)] lg:flex-1">
        <AdminCmsBreadcrumb items={items} />
      </div>
      {actions ? (
        <div className="flex w-full shrink-0 flex-wrap items-center justify-center gap-2 lg:w-auto lg:justify-end lg:gap-2.5">
          {actions}
        </div>
      ) : null}
    </div>
  );
}