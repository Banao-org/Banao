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
  { id: "customer-portal", label: "customer portal", service: "Web Development" },
  { id: "ai-chatbot", label: "AI chatbot", service: "AI & Automation" },
  { id: "booking-app", label: "booking app", service: "App Development" },
  { id: "sales-dashboard", label: "sales dashboard", service: "Data & Analytics" },
  { id: "erp-connection", label: "ERP connection", service: "Integrations & Consulting" },
  { id: "company-website", label: "company website", service: "Web Development" },
];
