export type CmsModuleKey =
  | "home-banners"
  | "home-stats"
  | "projects"
  | "services"
  | "blogs"
  | "clients"
  | "certifications"
  | "teams"
  | "legal-documents"
  | "leads-contact"
  | "users";

export type CmsFieldType =
  | "text"
  | "textarea"
  | "richtext"
  | "scopeList"
  | "number"
  | "email"
  | "password"
  | "date"
  | "select"
  | "file"
  | "multifile"
  | "sections";

export type CmsFieldOption = {
  readonly label: string;
  readonly value: string;
};

export type CmsFieldConfig = {
  readonly name: string;
  readonly label: string;
  readonly type: CmsFieldType;
  readonly requiredOnCreate?: boolean;
  readonly requiredOnEdit?: boolean;
  readonly placeholder?: string;
  readonly helperText?: string;
  readonly defaultValue?: string;
  readonly options?: readonly CmsFieldOption[];
  /** Optional API endpoint to dynamically load select options (e.g. "/project-categories"). */
  readonly optionsEndpoint?: string;
  /** Field name on the fetched record that holds the current image URL for preview. */
  readonly previewKey?: string;
  readonly min?: number;
  readonly minLength?: number;
  readonly maxLength?: number;
  readonly step?: string;
};

export type CmsColumnConfig = {
  readonly key: string;
  readonly label: string;
  readonly kind?: "text" | "image" | "status" | "date";
};

export type CmsModuleConfig = {
  readonly key: CmsModuleKey;
  readonly title: string;
  readonly singularTitle: string;
  readonly endpoint: string;
  readonly basePath: string;
  readonly isMultipart: boolean;
  readonly supportsTrash: boolean;
  readonly supportsStatusFilter: boolean;
  readonly supportsSearch: boolean;
  /** Whether to show the "+ Create" button on the list page (default true). */
  readonly allowCreate?: boolean;
  /** Optional maximum number of active items allowed in this module. */
  readonly maxItems?: number;
  /** Optional endpoint to manage categories inline on the module's list page. */
  readonly categoryEndpoint?: string;
  /** When set, slug is auto-generated from this field (default: title or name). */
  readonly slugAutoFromField?: string;
  readonly columns: readonly CmsColumnConfig[];
  readonly fields: readonly CmsFieldConfig[];
};

const STATUS_OPTIONS: readonly CmsFieldOption[] = [
  { label: "Draft", value: "draft" },
  { label: "Published", value: "published" },
  { label: "Archived", value: "archived" },
];

const SEO_META_FIELDS: readonly CmsFieldConfig[] = [
  {
    name: "metaTitle",
    label: "Meta Title",
    type: "text",
    maxLength: 255,
    placeholder: "Page Meta Title | Sri Satya Constructions",
    helperText: "Optional SEO title for search results. Up to 255 characters.",
  },
  {
    name: "metaDescription",
    label: "Meta Description",
    type: "textarea",
    placeholder: "Concise SEO meta description for search engines.",
    helperText: "Optional SEO description for search results.",
  },
];

export const CMS_MODULES: Record<CmsModuleKey, CmsModuleConfig> = {
  "home-banners": {
    key: "home-banners",
    title: "Home Banners",
    singularTitle: "Home Banner",
    endpoint: "/home-banners",
    basePath: "/admin/home-banners",
    isMultipart: true,
    supportsTrash: true,
    supportsStatusFilter: true,
    supportsSearch: false,
    columns: [
      { key: "bannerImageUrl", label: "Banner", kind: "image" },
      { key: "displayOrder", label: "Order", kind: "text" },
      { key: "status", label: "Status", kind: "status" },
      { key: "createdAt", label: "Created On", kind: "date" },
    ],
    fields: [
      {
        name: "file",
        label: "Banner Image",
        type: "file",
        requiredOnCreate: true,
        previewKey: "bannerImageUrl",
        helperText:
          "Recommended 1920 × 880 px. WebP, AVIF, JPEG, or PNG",
      },
      {
        name: "displayOrder",
        label: "Display Order",
        type: "number",
        defaultValue: "1",
        min: 1,
      },
      {
        name: "status",
        label: "Status",
        type: "select",
        defaultValue: "draft",
        options: STATUS_OPTIONS,
      },
    ],
  },
  "home-stats": {
    key: "home-stats",
    title: "Home Stats",
    singularTitle: "Home Stat",
    endpoint: "/home-stats",
    basePath: "/admin/home-stats",
    isMultipart: false,
    supportsTrash: true,
    supportsStatusFilter: true,
    supportsSearch: true,
    maxItems: 5,
    columns: [
      { key: "statValue", label: "Value", kind: "text" },
      { key: "label", label: "Label", kind: "text" },
      { key: "displayOrder", label: "Order", kind: "text" },
      { key: "status", label: "Status", kind: "status" },
    ],
    fields: [
      {
        name: "statValue",
        label: "Stat Value",
        type: "text",
        requiredOnCreate: true,
        requiredOnEdit: true,
        placeholder: "05+",
      },
      {
        name: "label",
        label: "Label",
        type: "text",
        requiredOnCreate: true,
        requiredOnEdit: true,
        placeholder: "Years of Experience",
      },
      {
        name: "displayOrder",
        label: "Display Order",
        type: "number",
        defaultValue: "1",
        min: 1,
      },
      {
        name: "status",
        label: "Status",
        type: "select",
        defaultValue: "draft",
        options: STATUS_OPTIONS,
      },
    ],
  },
  projects: {
    key: "projects",
    title: "Projects",
    singularTitle: "Project",
    endpoint: "/projects",
    basePath: "/admin/projects",
    isMultipart: true,
    supportsTrash: true,
    supportsStatusFilter: true,
    supportsSearch: true,
    categoryEndpoint: "/project-categories",
    columns: [
      { key: "cardImageUrl", label: "Card", kind: "image" },
      { key: "title", label: "Title", kind: "text" },
      { key: "category", label: "Category", kind: "text" },
      { key: "clientName", label: "Client", kind: "text" },
      { key: "status", label: "Status", kind: "status" },
    ],
    fields: [
      {
        name: "title",
        label: "Project Title",
        type: "text",
        requiredOnCreate: true,
        requiredOnEdit: true,
        placeholder: "National Highway Corridor Upgrade",
      },
      {
        name: "slug",
        label: "Slug",
        type: "text",
        placeholder: "national-highway-corridor-upgrade",
        helperText: "Auto-generated from title if left blank.",
      },
      {
        name: "category",
        label: "Project Category",
        type: "select",
        requiredOnCreate: true,
        requiredOnEdit: true,
        optionsEndpoint: "/project-categories",
        placeholder: "Select a project category",
        helperText: "Project categories only — not used for blogs.",
      },
      {
        name: "clientName",
        label: "Client Name",
        type: "text",
        placeholder: "Foxconn",
      },
      {
        name: "location",
        label: "Location",
        type: "text",
        placeholder: "Udupi, Karnataka",
      },
      {
        name: "sector",
        label: "Sector",
        type: "text",
        placeholder: "Public Infrastructure",
      },
      {
        name: "completionStatus",
        label: "Completion Status",
        type: "text",
        placeholder: "Completed",
      },
      {
        name: "serviceScope",
        label: "Service Scope",
        type: "text",
        placeholder: "EPC / Civil Infrastructure",
      },
      {
        name: "status",
        label: "Status",
        type: "select",
        defaultValue: "draft",
        options: STATUS_OPTIONS,
      },
      {
        name: "shortDescription",
        label: "Short Description",
        type: "textarea",
        placeholder: "Brief summary of the project...",
      },
      {
        name: "cardImage",
        label: "Card Image",
        type: "file",
        requiredOnCreate: true,
        requiredOnEdit: true,
        previewKey: "cardImageUrl",
        helperText:
          "Recommended 1642 × 822 px. WebP, AVIF, JPEG, or PNG",
      },
      {
        name: "bannerImage",
        label: "Banner Image",
        type: "file",
        previewKey: "bannerImageUrl",
        helperText:
          "Recommended 1920 × 646 px. WebP, AVIF, JPEG, or PNG",
      },
      {
        name: "sections",
        label: "Project Sections (Details Table / Key Highlights / Extra Text)",
        type: "sections",
        helperText:
          "Add structured sections shown below Project Overview (e.g. Project Details, Scope of Work, Key Highlights, Architectural Design).",
      },
      {
        name: "galleryImages",
        label: "Gallery Images",
        type: "multifile",
        previewKey: "galleryImages",
        helperText:
          "Recommended 1400 × 900 px. WebP, AVIF, JPEG, or PNG",
      },
      ...SEO_META_FIELDS,
    ],
  },
  services: {
    key: "services",
    title: "Services",
    singularTitle: "Service",
    endpoint: "/services",
    basePath: "/admin/services",
    isMultipart: true,
    supportsTrash: true,
    supportsStatusFilter: true,
    supportsSearch: true,
    slugAutoFromField: "serviceName",
    columns: [
      { key: "serviceImageUrl", label: "Image", kind: "image" },
      { key: "serviceName", label: "Service Name", kind: "text" },
      { key: "title", label: "Page Title", kind: "text" },
      { key: "slug", label: "Slug", kind: "text" },
      { key: "displayOrder", label: "Order", kind: "text" },
      { key: "status", label: "Status", kind: "status" },
    ],
    fields: [
      {
        name: "serviceName",
        label: "Service Name",
        type: "text",
        requiredOnCreate: true,
        requiredOnEdit: true,
        placeholder: "Industrial Construction",
        helperText: "Short name for menus and listings (distinct from the page title).",
      },
      {
        name: "title",
        label: "Page Title",
        type: "text",
        requiredOnCreate: true,
        requiredOnEdit: true,
        placeholder: "Industrial & Factory Construction",
        helperText: "Headline shown on the public service page.",
      },
      {
        name: "slug",
        label: "Slug",
        type: "text",
        placeholder: "industrial-construction",
        helperText: "Auto-generated from service name if omitted.",
      },
      {
        name: "shortDescription",
        label: "Short Description",
        type: "textarea",
        placeholder: "Summary for cards and listings...",
      },
      {
        name: "file",
        label: "Service Image",
        type: "file",
        previewKey: "serviceImageUrl",
        helperText:
          "Recommended 1680 × 590 px. WebP, AVIF, JPEG, or PNG",
      },
      {
        name: "content",
        label: "Content",
        type: "richtext",
        placeholder: "Main service page body...",
      },
      {
        name: "scopeItems",
        label: "Scope Items",
        type: "scopeList",
        helperText:
          "Optional checklist shown on the service page. Add one or more points with a title and description.",
      },
      {
        name: "displayOrder",
        label: "Display Order",
        type: "number",
        defaultValue: "1",
        min: 1,
      },
      {
        name: "status",
        label: "Status",
        type: "select",
        defaultValue: "draft",
        options: STATUS_OPTIONS,
      },
      ...SEO_META_FIELDS,
    ],
  },
  blogs: {
    key: "blogs",
    title: "Blogs",
    singularTitle: "Blog Post",
    endpoint: "/blogs",
    basePath: "/admin/blogs",
    isMultipart: true,
    supportsTrash: true,
    supportsStatusFilter: true,
    supportsSearch: true,
    categoryEndpoint: "/blog-categories",
    columns: [
      { key: "cardImageUrl", label: "Card", kind: "image" },
      { key: "title", label: "Title", kind: "text" },
      { key: "category", label: "Category", kind: "text" },
      { key: "blogDate", label: "Date", kind: "date" },
      { key: "status", label: "Status", kind: "status" },
    ],
    fields: [
      {
        name: "title",
        label: "Title",
        type: "text",
        requiredOnCreate: true,
        requiredOnEdit: true,
        placeholder: "Building with Confidence",
      },
      {
        name: "slug",
        label: "Slug",
        type: "text",
        placeholder: "building-with-confidence",
        helperText: "Auto-generated from title if omitted.",
      },
      {
        name: "category",
        label: "Blog Category",
        type: "select",
        requiredOnCreate: true,
        requiredOnEdit: true,
        optionsEndpoint: "/blog-categories",
        placeholder: "Select a blog category",
        helperText: "Blog categories only — not used for projects.",
      },
      {
        name: "blogDate",
        label: "Blog Date",
        type: "date",
        requiredOnCreate: true,
        requiredOnEdit: true,
      },
      {
        name: "status",
        label: "Status",
        type: "select",
        defaultValue: "draft",
        options: STATUS_OPTIONS,
      },
      {
        name: "shortDescription",
        label: "Short Description",
        type: "textarea",
        placeholder: "Brief summary for blog cards...",
      },
      {
        name: "cardImage",
        label: "Card Image",
        type: "file",
        requiredOnCreate: true,
        requiredOnEdit: true,
        previewKey: "cardImageUrl",
        helperText:
          "Recommended 1000 × 770 px. WebP, AVIF, JPEG, or PNG",
      },
      {
        name: "bannerImage",
        label: "Banner Image",
        type: "file",
        previewKey: "bannerImageUrl",
        helperText:
          "Recommended 1920 × 646 px. WebP, AVIF, JPEG, or PNG",
      },
      {
        name: "contentBeforeImage",
        label: "Content Before Image",
        type: "richtext",
        placeholder: "Article body before the content image...",
      },
      {
        name: "contentImage",
        label: "Content Image",
        type: "file",
        previewKey: "contentImageUrl",
        helperText:
          "Recommended 1600 px wide. WebP, AVIF, JPEG, or PNG",
      },
      {
        name: "contentAfterImage",
        label: "Content After Image",
        type: "richtext",
        placeholder: "Article body after the content image...",
      },
      ...SEO_META_FIELDS,
    ],
  },
  clients: {
    key: "clients",
    title: "Clients",
    singularTitle: "Client",
    endpoint: "/clients",
    basePath: "/admin/clients",
    isMultipart: true,
    supportsTrash: true,
    supportsStatusFilter: true,
    supportsSearch: true,
    columns: [
      { key: "logoUrl", label: "Logo", kind: "image" },
      { key: "name", label: "Client Name", kind: "text" },
      { key: "status", label: "Status", kind: "status" },
      { key: "createdAt", label: "Created On", kind: "date" },
    ],
    fields: [
      {
        name: "name",
        label: "Client Name",
        type: "text",
        requiredOnCreate: true,
        requiredOnEdit: true,
        placeholder: "Foxconn",
      },
      {
        name: "status",
        label: "Status",
        type: "select",
        defaultValue: "draft",
        requiredOnCreate: true,
        options: STATUS_OPTIONS,
      },
      {
        name: "logo",
        label: "Client Logo",
        type: "file",
        requiredOnCreate: true,
        previewKey: "logoUrl",
        helperText:
          "Recommended 400 × 200 px. WebP, AVIF, JPEG, or PNG",
      },
    ],
  },
  certifications: {
    key: "certifications",
    title: "Certifications",
    singularTitle: "Certification",
    endpoint: "/certifications",
    basePath: "/admin/certifications",
    isMultipart: true,
    supportsTrash: true,
    supportsStatusFilter: true,
    supportsSearch: false,
    columns: [
      { key: "certificateImageUrl", label: "Certificate", kind: "image" },
      { key: "displayOrder", label: "Order", kind: "text" },
      { key: "status", label: "Status", kind: "status" },
      { key: "createdAt", label: "Created On", kind: "date" },
    ],
    fields: [
      {
        name: "file",
        label: "Certificate Image",
        type: "file",
        requiredOnCreate: true,
        previewKey: "certificateImageUrl",
        helperText:
          "Recommended 528 × 734 px. WebP, AVIF, JPEG, or PNG",
      },
      {
        name: "displayOrder",
        label: "Display Order",
        type: "number",
        defaultValue: "1",
        min: 1,
      },
      {
        name: "status",
        label: "Status",
        type: "select",
        defaultValue: "draft",
        options: STATUS_OPTIONS,
      },
    ],
  },
  teams: {
    key: "teams",
    title: "Teams",
    singularTitle: "Team Member",
    endpoint: "/teams",
    basePath: "/admin/teams",
    isMultipart: true,
    supportsTrash: true,
    supportsStatusFilter: true,
    supportsSearch: true,
    columns: [
      { key: "teamImageUrl", label: "Photo", kind: "image" },
      { key: "fullName", label: "Full Name", kind: "text" },
      { key: "designation", label: "Designation", kind: "text" },
      { key: "displayOrder", label: "Order", kind: "text" },
      { key: "status", label: "Status", kind: "status" },
    ],
    fields: [
      {
        name: "fullName",
        label: "Full Name",
        type: "text",
        requiredOnCreate: true,
        requiredOnEdit: true,
        placeholder: "Dr. A. Kumar",
      },
      {
        name: "designation",
        label: "Designation",
        type: "text",
        requiredOnCreate: true,
        requiredOnEdit: true,
        placeholder: "Founder & Chairman",
      },
      {
        name: "displayOrder",
        label: "Display Order",
        type: "number",
        defaultValue: "1",
        min: 1,
      },
      {
        name: "status",
        label: "Status",
        type: "select",
        defaultValue: "draft",
        options: STATUS_OPTIONS,
      },
      {
        name: "file",
        label: "Profile Photo",
        type: "file",
        requiredOnCreate: true,
        previewKey: "teamImageUrl",
        helperText:
          "Recommended 794 × 900 px. WebP, AVIF, JPEG, or PNG",
      },
    ],
  },
  "legal-documents": {
    key: "legal-documents",
    title: "Privacy & Terms",
    singularTitle: "Policy Document",
    endpoint: "/legal-documents",
    basePath: "/admin/legal-documents",
    isMultipart: false,
    supportsTrash: true,
    supportsStatusFilter: true,
    supportsSearch: true,
    columns: [
      { key: "title", label: "Title", kind: "text" },
      { key: "type", label: "Type", kind: "text" },
      { key: "status", label: "Status", kind: "status" },
      { key: "updatedAt", label: "Last Updated", kind: "date" },
    ],
    fields: [
      {
        name: "type",
        label: "Document Type",
        type: "select",
        requiredOnCreate: true,
        requiredOnEdit: true,
        defaultValue: "privacy_policy",
        options: [
          { label: "Privacy Policy", value: "privacy_policy" },
          { label: "Terms of Use", value: "terms_and_conditions" },
        ],
      },
      {
        name: "title",
        label: "Title",
        type: "text",
        requiredOnCreate: true,
        requiredOnEdit: true,
        placeholder: "Privacy Policy",
      },
      {
        name: "content",
        label: "Content",
        type: "richtext",
        requiredOnCreate: true,
        requiredOnEdit: true,
        placeholder: "Full legal document content...",
      },
      {
        name: "status",
        label: "Status",
        type: "select",
        defaultValue: "draft",
        options: STATUS_OPTIONS,
      },
    ],
  },
  "leads-contact": {
    key: "leads-contact",
    title: "Leads & Contact",
    singularTitle: "Lead Contact",
    endpoint: "/leads-contact",
    basePath: "/admin/leads-contact",
    isMultipart: false,
    supportsTrash: true,
    supportsStatusFilter: false,
    supportsSearch: true,
    allowCreate: false,
    columns: [
      { key: "inquiryType", label: "Type", kind: "text" },
      { key: "fullName", label: "Full Name", kind: "text" },
      { key: "email", label: "Email", kind: "text" },
      { key: "phone", label: "Phone", kind: "text" },
      { key: "createdAt", label: "Submitted", kind: "date" },
    ],
    fields: [
      {
        name: "inquiryType",
        label: "Inquiry Type",
        type: "select",
        requiredOnEdit: true,
        defaultValue: "enquiry",
        options: [
          { label: "Contact Us Enquiry", value: "enquiry" },
          { label: "Careers / Job Application", value: "job" },
        ],
      },
      {
        name: "fullName",
        label: "Full Name",
        type: "text",
        requiredOnCreate: true,
        requiredOnEdit: true,
        placeholder: "John Doe",
      },
      {
        name: "email",
        label: "Email Address",
        type: "email",
        requiredOnCreate: true,
        requiredOnEdit: true,
        placeholder: "john.doe@example.com",
      },
      {
        name: "phone",
        label: "Phone",
        type: "text",
        placeholder: "+91 98435 55666",
      },
      {
        name: "position",
        label: "Position Applying For",
        type: "text",
        placeholder: "Site Engineer (job applications only)",
        helperText: "Filled for Careers / job applications.",
      },
      {
        name: "message",
        label: "Message / About Yourself",
        type: "textarea",
        requiredOnCreate: true,
        requiredOnEdit: true,
        placeholder: "Enquiry details or applicant intro...",
      },
      {
        name: "resumeUrl",
        label: "Resume URL",
        type: "text",
        placeholder: "https://...",
        helperText: "Uploaded resume link for job applications (read-only from public form).",
      },
    ],
  },
  users: {
    key: "users",
    title: "Users",
    singularTitle: "User",
    endpoint: "/users",
    basePath: "/admin/users",
    isMultipart: false,
    supportsTrash: false,
    supportsStatusFilter: false,
    supportsSearch: false,
    columns: [
      { key: "fullName", label: "Full Name", kind: "text" },
      { key: "email", label: "Email", kind: "text" },
      { key: "role", label: "Role", kind: "text" },
      { key: "createdAt", label: "Created On", kind: "date" },
    ],
    fields: [
      {
        name: "fullName",
        label: "Full Name",
        type: "text",
        requiredOnCreate: true,
        requiredOnEdit: true,
        placeholder: "Admin User",
      },
      {
        name: "email",
        label: "Email Address",
        type: "email",
        requiredOnCreate: true,
        requiredOnEdit: true,
        placeholder: "admin@srisatya.org",
      },
      {
        name: "role",
        label: "Role",
        type: "select",
        defaultValue: "ADMIN",
        options: [{ label: "ADMIN", value: "ADMIN" }],
      },
      {
        name: "password",
        label: "Password",
        type: "password",
        requiredOnCreate: true,
        minLength: 8,
        placeholder: "Minimum 8 characters",
        helperText: "Leave blank when editing to keep the current password.",
      },
    ],
  },
};
