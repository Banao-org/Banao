export type RequestId =
  | "customer-portal"
  | "ai-chatbot"
  | "booking-app"
  | "sales-dashboard"
  | "erp-connection"
  | "company-website";

export interface BuildRequestItem {
  id: RequestId;
  label: string;
  fileName: string;
  service:
    | "Web Development"
    | "App Development"
    | "AI & Automation"
    | "Data & Analytics"
    | "Integrations & Consulting";
}

export const BUILD_LOG_LINES = [
  "› understanding workflow... ✓",
  "› designing screens... ✓",
  "› connecting data... ✓",
  "› deploying... ✓",
];

export const BUILD_REQUESTS: BuildRequestItem[] = [
  {
    id: "customer-portal",
    label: "customer portal",
    fileName: "customer-portal.app",
    service: "Web Development",
  },
  {
    id: "ai-chatbot",
    label: "AI chatbot",
    fileName: "ai-chatbot.chat",
    service: "AI & Automation",
  },
  {
    id: "booking-app",
    label: "booking app",
    fileName: "booking-app.apk",
    service: "App Development",
  },
  {
    id: "sales-dashboard",
    label: "sales dashboard",
    fileName: "sales-dashboard.app",
    service: "Data & Analytics",
  },
  {
    id: "erp-connection",
    label: "ERP connection",
    fileName: "erp-system.flow",
    service: "Integrations & Consulting",
  },
  {
    id: "company-website",
    label: "company website",
    fileName: "company-website.web",
    service: "Web Development",
  },
];
