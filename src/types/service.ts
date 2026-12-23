export type ServiceCategory = "dokumen" | "teknologi" | "desain";

export interface FaqItem {
  question: string;
  answer: string;
}

export interface ServiceUseCase {
  track: "Tugas & Riset" | "Implementasi Bisnis";
  title: string;
  problem: string;
  solution: string;
}

export interface ServiceItem {
  slug: string;
  title: string;
  category: ServiceCategory;
  categoryLabel: string;
  shortDescription: string;
  description: string;
  answerSummary: string;
  targetAudience: string;
  painPoints: string[];
  useCases: ServiceUseCase[];
  workflowSteps: string[];
  deliverables: string[];
  estimatedDays: string;
  faqs: FaqItem[];
}

export interface PricingTier {
  id: string;
  name: string;
  subtitle: string;
  priceLabel: string;
  originalPriceLabel?: string;
  discountBadge?: string;
  features: string[];
  highlighted?: boolean;
}
