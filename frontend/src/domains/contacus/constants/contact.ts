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
  { name: "Instagram", href: "#", icon: "/contact/I.png" },
  {
    name: "LinkedIn",
    href: "https://www.linkedin.com/company/sri-satya-constructions-ssc/home/",
    icon: "/contact/L.png",
  },
  { name: "Facebook", href: "#", icon: "/contact/F.png" },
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