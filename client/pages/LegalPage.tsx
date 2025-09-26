import PlaceholderPage from "@/components/PlaceholderPage";

interface LegalPageProps {
  page: 'about' | 'privacy' | 'terms' | 'cookies' | 'gdpr' | 'sitemap';
}

const pageConfig = {
  about: {
    title: "About Us",
    description: "Learn about ESSENCIAL and our mission to provide safe Lords Mobile account trading.",
    suggestions: [
      "Company history and founding story",
      "Mission to provide safe account trading",
      "Team introduction and expertise",
      "Security measures and verification processes",
      "Partnership with trusted intermediaries",
      "Community guidelines and values"
    ]
  },
  privacy: {
    title: "Privacy Policy", 
    description: "How we protect and handle your personal information.",
    suggestions: [
      "Data collection and usage policies",
      "Cookie usage and tracking information",
      "Third-party service integrations",
      "User rights and data control",
      "Security measures and encryption",
      "Contact information for privacy concerns"
    ]
  },
  terms: {
    title: "Terms & Conditions",
    description: "Legal terms and conditions for using ESSENCIAL platform.",
    suggestions: [
      "User responsibilities and obligations",
      "Account trading guidelines and rules",
      "Prohibited activities and enforcement",
      "Liability limitations and disclaimers",
      "Dispute resolution procedures",
      "Platform usage terms and restrictions"
    ]
  },
  cookies: {
    title: "Cookies Policy",
    description: "Information about cookies and tracking technologies we use.",
    suggestions: [
      "Types of cookies used on the platform",
      "Essential vs optional cookie categories",
      "Third-party cookies and analytics",
      "Cookie consent management",
      "How to disable or manage cookies",
      "Impact of disabling cookies on functionality"
    ]
  },
  gdpr: {
    title: "GDPR Compliance",
    description: "Our commitment to European data protection regulations.",
    suggestions: [
      "GDPR compliance statement and commitment",
      "User rights under GDPR (access, portability, erasure)",
      "Data processing lawful basis",
      "Data retention and deletion policies",
      "Contact information for data protection officer",
      "Procedures for exercising GDPR rights"
    ]
  },
  sitemap: {
    title: "Sitemap",
    description: "Complete navigation structure of the ESSENCIAL platform.",
    suggestions: [
      "Hierarchical list of all platform pages",
      "Account browsing and filtering pages",
      "Calculator tools and utilities",
      "Seller and intermediary directories",
      "Legal and policy documentation",
      "Contact and support resources"
    ]
  }
};

export default function LegalPage({ page }: LegalPageProps) {
  const config = pageConfig[page];
  
  return (
    <PlaceholderPage
      title={config.title}
      description={config.description}
      suggestions={config.suggestions}
    />
  );
}
