import {
  Home,
  Building2,
  Palmtree,
  TreePine,
  Briefcase,
  Building,
  Store,
  MoreHorizontal,
  Tag,
  KeyRound,
  type LucideIcon,
} from "lucide-react";

interface OptionMeta {
  value: string;
  label: string;
  description: string;
  icon: LucideIcon;
}

export const LISTING_TYPE_OPTIONS: OptionMeta[] = [
  {
    value: "SALE",
    label: "Sell",
    description: "List a property for sale",
    icon: Tag,
  },
  {
    value: "RENT",
    label: "Rent",
    description: "List a property for rent",
    icon: KeyRound,
  },
];

export const PROPERTY_TYPE_OPTIONS: OptionMeta[] = [
  {
    value: "HOUSE",
    label: "House",
    description: "Independent house or bungalow",
    icon: Home,
  },
  {
    value: "APARTMENT",
    label: "Apartment",
    description: "Flat in a residential building",
    icon: Building2,
  },
  {
    value: "VILLA",
    label: "Villa",
    description: "Premium standalone villa",
    icon: Palmtree,
  },
  {
    value: "LAND",
    label: "Land",
    description: "Plot or agricultural land",
    icon: TreePine,
  },
  {
    value: "COMMERCIAL",
    label: "Commercial",
    description: "Commercial space or building",
    icon: Briefcase,
  },
  {
    value: "OFFICE",
    label: "Office",
    description: "Office space",
    icon: Building,
  },
  {
    value: "SHOP",
    label: "Shop",
    description: "Retail shop or showroom",
    icon: Store,
  },
  {
    value: "OTHER",
    label: "Other",
    description: "Something else entirely",
    icon: MoreHorizontal,
  },
];
