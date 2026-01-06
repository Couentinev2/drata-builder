export type KBItem = {
    id: string;
    title: string;
    url?: string;
    tags: string[];
    body: string;
  };
  
  export const KB: KBItem[] = [
    {
      id: "what-is-drata",
      title: "Drata overview",
      url: "https://drata.com/",
      tags: ["drata", "platform", "overview", "trust"],
      body:
        "Drata is a security and compliance automation platform that helps companies build trust by automating evidence collection, monitoring controls, and supporting audit readiness across frameworks like SOC 2 and ISO 27001.",
    },
    {
      id: "soc2",
      title: "SOC 2 automation (high-level)",
      url: "https://drata.com/",
      tags: ["soc 2", "audit", "controls", "evidence"],
      body:
        "SOC 2 focuses on Trust Services Criteria. Automation can reduce manual evidence collection by connecting systems, continuously monitoring controls, and keeping an audit-ready trail.",
    },
    {
      id: "integrations",
      title: "Integrations (example)",
      url: "https://drata.com/",
      tags: ["integrations", "connectors", "jira", "github", "aws"],
      body:
        "A compliance automation platform typically integrates with common cloud, identity, ticketing, and code providers to pull evidence and monitor changes continuously.",
    },
  ];
  