export const CONTACT_CONTENT = {
  sectionLabel: "Contact Sri Satya Constructions",
  label: "Get in touch",
  heading: "Let’s build something great together.",
  description:
    "Tell us about your project, and our team will get back to you with the right guidance and support.",
  form: {
    heading: "Get in touch",
    description: "Have a project in mind? We’re ready to listen.",
    privacy: "By submitting, you agree to our Privacy Policy.",
    submit: "Send enquiry",
    submitting: "Sending...",
    success: "Thank you! Your enquiry has been sent.",
    error: "Something went wrong. Please try again.",
  },
} as const;

export const CONTACT_API_ENDPOINT = "/api/contact";

export const CONTACT_DETAILS = [
  { label: "Call us", value: "+91 98435 55666", href: "tel:+919843555666" },
  { label: "Email us", value: "contact@srisatya.in", href: "mailto:contact@srisatya.in" },
] as const;

export const CONTACT_SOCIAL_LINKS = [
  { name: "Instagram", href: "#", icon:  "https://pub-88ceae84120e4b1b949fe39c82f1cb5f.r2.dev/website/1797664677029-gpumc-group-54.webp" },
  {
    name: "LinkedIn",
    href: "https://www.linkedin.com/company/sri-satya-constructions-ssc/home/",
    icon: "https://pub-88ceae84120e4b1b949fe39c82f1cb5f.r2.dev/website/1797664715812-q8fz2-group-53.webp",
  },
  { name: "Facebook", href: "#", icon:  "https://pub-88ceae84120e4b1b949fe39c82f1cb5f.r2.dev/website/1797664742531-gpej1-group-52.webp"},
] as const;

export const CONTACT_FORM_FIELDS = [
  {
    id: "fullName",
    label: "Full name",
    placeholder: "Your full name",
    type: "text",
    autoComplete: "name",
    required: true,
  },
  {
    id: "email",
    label: "Email address",
    placeholder: "you@company.com",
    type: "email",
    autoComplete: "email",
    required: true,
  },
  {
    id: "phone",
    label: "Phone number",
    placeholder: "Your phone number",
    type: "tel",
    autoComplete: "tel",
    required: false,
  },
  {
    id: "message",
    label: "Your message",
    placeholder: "Tell us about your project",
    type: "textarea",
    autoComplete: "off",
    required: true,
  },
] as const;

export type ContactFieldId = (typeof CONTACT_FORM_FIELDS)[number]["id"];

export const CONTACT_VALIDATION = {
  emailRegex: /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/,
  phoneAllowedRegex: /^[+()\-\s\d]+$/,
  name: { min: 2, max: 80 },
  phone: { minDigits: 7, maxDigits: 15 },
  message: { min: 10, max: 2000 },
} as const;

export const CONTACT_ERROR_COLOR = "#D92D20";

export const CONTACT_TABS = [
  { id: "contact", label: "Contact Us" },
  { id: "careers", label: "Careers" },
] as const;

export const CAREERS_CONTENT = {
  heading: "Apply for a Position",
  description:
    "Share your details and experience. We’ll contact you if your profile suits our opportunities.",
  positionLabel: "Position applying for",
  positionPlaceholder: "Select a position",
  positions: [
    "Site Engineer",
    "Project Manager",
    "Civil Engineer",
    "Architect",
    "Quantity Surveyor",
    "Other",
  ],
  otherOption: "Other",
  customPositionLabel: "Your position",
  customPositionPlaceholder: "Type your position",
  showPositionsLabel: "Show positions",
  resumeLabel: "Attach Resume *",
  resumeIcon: "https://pub-88ceae84120e4b1b949fe39c82f1cb5f.r2.dev/website/1797664893551-zbqpz-57-resume.webp",
  resumeHint: "Upload your resume (PDF, DOC) - Max 5 MB",
  resumeAccept: ".pdf,.doc,.docx",
  submit: "Submit application",
  success: "Thank you! Your application has been received.",
  resumeRemoveLabel: "Remove resume",
  errors: {
    position: "Please select a position.",
    customPosition: "Please enter your position.",
    resume: "Please attach your resume.",
    resumeType: "Only PDF, DOC or DOCX files are allowed.",
  },
} as const;

export const CAREERS_FORM_FIELDS = [
  {
    id: "fullName",
    label: "Full name",
    placeholder: "Your full name",
    type: "text",
    autoComplete: "name",
    required: true,
  },
  {
    id: "email",
    label: "Email address",
    placeholder: "you@company.com",
    type: "email",
    autoComplete: "email",
    required: true,
  },
  {
    id: "phone",
    label: "Phone number",
    placeholder: "Your phone number",
    type: "tel",
    autoComplete: "tel",
    required: false,
  },
  {
    id: "about",
    label: "Tell us about yourself",
    placeholder: "Briefly introduce yourself and highlight your skills and experience.",
    type: "textarea",
    autoComplete: "off",
    required: false,
  },
] as const;
export const CONTACT_SUCCESS_COLOR = "#15803D";