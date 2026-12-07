export type CmsModuleKey =
  | "home-banners"
  | "home-stats"
  | "projects"
  | "blogs"
  | "clients"
  | "certifications"
  | "teams"
  | "leads-contact"
  | "users";

export type CmsFieldType =
  | "text"
  | "textarea"
  | "number"
  | "email"
  | "password"
  | "date"
  | "select"
  | "file"
  | "multifile";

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
  /** Field name on the fetched record that holds the current image URL for preview. */
  readonly previewKey?: string;
  readonly min?: number;
  readonly minLength?: number;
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
  readonly columns: readonly CmsColumnConfig[];
  readonly fields: readonly CmsFieldConfig[];
};

const STATUS_OPTIONS: readonly CmsFieldOption[] = [
  { label: "Draft", value: "draft" },
  { label: "Published", value: "published" },
  { label: "Archived", value: "archived" },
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
      { key: "createdAt", label: "Created", kind: "date" },
    ],
    fields: [
      {
        name: "file",
        label: "Banner Image",
        type: "file",
        requiredOnCreate: true,
        previewKey: "bannerImageUrl",
        helperText: "WebP, AVIF, JPEG, or PNG (max 5MB).",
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
    columns: [
      { key: "cardImageUrl", label: "Image", kind: "image" },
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
        label: "Category",
        type: "text",
        requiredOnCreate: true,
        requiredOnEdit: true,
        placeholder: "Industrial Construction",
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
        placeholder: "Devanahalli, Bengaluru",
      },
      {
        name: "serviceScope",
        label: "Service Scope",
        type: "text",
        placeholder: "EPC / Civil Infrastructure",
      },
      {
        name: "projectCostCrore",
        label: "Project Cost (Crore)",
        type: "number",
        min: 0,
        step: "0.01",
        placeholder: "245.5",
      },
      {
        name: "displayOrder",
        label: "Display Order",
        type: "number",
        min: 1,
        placeholder: "1",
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
        name: "content",
        label: "Detailed Content",
        type: "textarea",
        placeholder: "Detailed project overview and engineering milestones...",
      },
      {
        name: "cardImage",
        label: "Card Image",
        type: "file",
        requiredOnCreate: true,
        previewKey: "cardImageUrl",
      },
      {
        name: "bannerImage",
        label: "Banner Image",
        type: "file",
        previewKey: "bannerImageUrl",
      },
      {
        name: "galleryImages",
        label: "Gallery Images",
        type: "multifile",
        previewKey: "galleryImages",
        helperText: "Select up to 20 gallery images.",
      },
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
    columns: [
      { key: "cardImageUrl", label: "Image", kind: "image" },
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
        label: "Category",
        type: "text",
        requiredOnCreate: true,
        requiredOnEdit: true,
        placeholder: "Construction",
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
        name: "content",
        label: "Content",
        type: "textarea",
        placeholder: "Full article body...",
      },
      {
        name: "cardImage",
        label: "Card Image",
        type: "file",
        previewKey: "cardImageUrl",
      },
      {
        name: "bannerImage",
        label: "Banner Image",
        type: "file",
        previewKey: "bannerImageUrl",
      },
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
      { key: "createdAt", label: "Created", kind: "date" },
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
      { key: "imageUrl", label: "Certificate", kind: "image" },
      { key: "displayOrder", label: "Order", kind: "text" },
      { key: "status", label: "Status", kind: "status" },
      { key: "createdAt", label: "Created", kind: "date" },
    ],
    fields: [
      {
        name: "file",
        label: "Certificate Image",
        type: "file",
        requiredOnCreate: true,
        previewKey: "imageUrl",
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
      { key: "photoUrl", label: "Photo", kind: "image" },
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
        previewKey: "photoUrl",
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
    columns: [
      { key: "fullName", label: "Full Name", kind: "text" },
      { key: "email", label: "Email", kind: "text" },
      { key: "phone", label: "Phone", kind: "text" },
      { key: "createdAt", label: "Submitted", kind: "date" },
    ],
    fields: [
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
        name: "message",
        label: "Message",
        type: "textarea",
        requiredOnCreate: true,
        requiredOnEdit: true,
        placeholder: "Enquiry details...",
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
      { key: "createdAt", label: "Created", kind: "date" },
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
