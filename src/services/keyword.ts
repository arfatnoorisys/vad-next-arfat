import type { LucideIcon } from "lucide-react";
import {
  Calendar,
  CreditCard,
  Heart,
  Home,
  MapPin,
  Phone,
  Pill,
  Plane,
  ShoppingBag,
  Stethoscope,
  Tag,
  Utensils,
} from "lucide-react";

interface KeywordIconMatch {
  keywords: string[];
  icon: LucideIcon;
  emoji: string;
}

const KEYWORD_ICON_MAP: KeywordIconMatch[] = [
  { keywords: ["doctor", "physician", "clinic", "hospital", "medical"], icon: Stethoscope, emoji: "🏥" },
  { keywords: ["appointment", "schedule", "meeting", "calendar"], icon: Calendar, emoji: "📅" },
  { keywords: ["insurance", "payment", "billing", "premium"], icon: CreditCard, emoji: "💳" },
  { keywords: ["medicine", "medication", "pharmacy", "prescription", "pill"], icon: Pill, emoji: "💊" },
  { keywords: ["health", "wellness", "fitness"], icon: Heart, emoji: "❤️" },
  { keywords: ["food", "restaurant", "dinner", "lunch", "breakfast"], icon: Utensils, emoji: "🍽️" },
  { keywords: ["travel", "flight", "vacation", "trip"], icon: Plane, emoji: "✈️" },
  { keywords: ["home", "house", "apartment"], icon: Home, emoji: "🏠" },
  { keywords: ["location", "address", "city"], icon: MapPin, emoji: "📍" },
  { keywords: ["phone", "call", "contact"], icon: Phone, emoji: "📞" },
  { keywords: ["shop", "store", "purchase", "buy"], icon: ShoppingBag, emoji: "🛍️" },
];

export interface KeywordPresentation {
  icon: LucideIcon;
  emoji: string | null;
  label: string;
}

export function getKeywordPresentation(keyword: string): KeywordPresentation {
  const normalized = keyword.toLowerCase().trim();

  for (const entry of KEYWORD_ICON_MAP) {
    if (entry.keywords.some((term) => normalized.includes(term))) {
      return {
        icon: entry.icon,
        emoji: entry.emoji,
        label: keyword,
      };
    }
  }

  return {
    icon: Tag,
    emoji: null,
    label: keyword,
  };
}
