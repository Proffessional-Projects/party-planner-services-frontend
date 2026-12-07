import {
  Calendar,
  CalendarClock,
  type LucideIcon,
  MessageCircle,
  Rocket,
  Search,
  ShieldCheck,
  Sparkles,
  Star
} from 'lucide-react'

import strings from '@/locales/en.json'
import { FIELDS } from '@/module/common/constants/common'
import type { FormFieldConfig } from '@/module/common/form/fieldConfig'
import { LISTING_TYPE } from '@/module/listing/constants/enums'

const { howItWorks, hero, testimonials, faq } = strings

export const HERO_QUERY_KEY = 'q'
export const HERO_LOCATION_KEY = 'location'
export const HERO_LISTING_TYPE_KEY = 'listingType'

export interface HeroSearchFormValues {
  search: string
  location: { address?: string; latitude?: number; longitude?: number }
  listingType: LISTING_TYPE
}

interface Benefit {
  icon: LucideIcon
  title: string
  description: string
}

interface FloatingElement {
  position: string
  size: string
  color: string
  delay?: string
}

export const getHeroSearchFieldConfigs = (
  searchPlaceholder: string,
  locationPlaceholder: string
): FormFieldConfig<HeroSearchFormValues>[] => [
  {
    name: 'search',
    kind: FIELDS.TEXT,
    label: '',
    placeholder: searchPlaceholder
  },
  {
    name: 'location',
    kind: FIELDS.LOCATION,
    label: '',
    placeholder: locationPlaceholder
  },
  {
    name: 'listingType',
    kind: FIELDS.SELECT,
    label: '',
    options: [
      { label: 'Service', value: LISTING_TYPE.SERVICE },
      { label: 'Equipment', value: LISTING_TYPE.EQUIPMENT },
      { label: 'Package', value: LISTING_TYPE.PACKAGE }
    ]
  }
]

export const HERO_BENEFITS: Benefit[] = [
  {
    icon: ShieldCheck,
    title: hero.trustedVendors,
    description: hero.trustedVendorsDescription
  },
  {
    icon: Sparkles,
    title: hero.curatedForCelebrations,
    description: hero.curatedForCelebrationsDescription
  },
  {
    icon: CalendarClock,
    title: hero.bookInMinutes,
    description: hero.bookInMinutesDescription
  }
]

export const HERO_FLOATING_ELEMENTS: FloatingElement[] = [
  {
    position: 'left-10 top-20',
    size: 'h-16 w-16',
    color: 'bg-pastel-pink/30'
  },
  {
    position: 'bottom-20 right-10',
    size: 'h-24 w-24',
    color: 'bg-pastel-blue/30',
    delay: '1s'
  },
  {
    position: 'right-20 top-1/2',
    size: 'h-12 w-12',
    color: 'bg-pastel-lavender/30',
    delay: '2s'
  }
]

export const HOW_IT_WORKS_STEPS = [
  {
    icon: Search,
    title: howItWorks.steps.discover.title,
    description: howItWorks.steps.discover.description,
    color: 'from-pastel-pink to-pastel-lavender'
  },
  {
    icon: MessageCircle,
    title: howItWorks.steps.connect.title,
    description: howItWorks.steps.connect.description,
    color: 'from-pastel-blue to-pastel-pink'
  },
  {
    icon: Calendar,
    title: howItWorks.steps.book.title,
    description: howItWorks.steps.book.description,
    color: 'from-pastel-lavender to-pastel-blue'
  },
  {
    icon: Star,
    title: howItWorks.steps.celebrate.title,
    description: howItWorks.steps.celebrate.description,
    color: 'from-pastel-pink to-pastel-blue'
  }
]

export const TESTIMONIALS = [
  {
    id: 1,
    name: 'Sarah Johnson',
    role: 'Birthday Party Host',
    content:
      "PartyGo made planning my daughter's 16th birthday so easy! We found an amazing DJ and photo booth through the platform. Everything was seamless and the vendors were professional.",
    rating: 5,
    image:
      'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100&h=100&fit=crop&crop=face',
    event: 'Sweet 16 Birthday Party'
  },
  {
    id: 2,
    name: 'Michael Chen',
    role: 'Corporate Event Manager',
    content:
      "We used PartyGo for our company's annual celebration. The variety of vendors and the quality of service exceeded our expectations. Highly recommend!",
    rating: 5,
    image:
      'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop&crop=face',
    event: 'Corporate Annual Party'
  },
  {
    id: 3,
    name: 'Emily Rodriguez',
    role: 'Wedding Planner',
    content:
      'As a professional planner, I love how PartyGo connects me with reliable vendors. The platform is user-friendly and the vendor quality is consistently excellent.',
    rating: 5,
    image:
      'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100&h=100&fit=crop&crop=face',
    event: 'Wedding Reception'
  },
  {
    id: 4,
    name: 'David Thompson',
    role: 'Anniversary Celebration',
    content:
      'Finding the perfect caterer for our 25th anniversary was a breeze with PartyGo. The food was incredible and the service was impeccable. Thank you!',
    rating: 5,
    image:
      'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&h=100&fit=crop&crop=face',
    event: '25th Anniversary Party'
  }
]

// Customer Stats Data
export const TESTIMONIALS_STATS = [
  { value: '4.9/5', label: testimonials.stats.averageRating },
  { value: '2,500+', label: testimonials.stats.happyReviews },
  { value: '98%', label: testimonials.stats.wouldRecommend }
]

export interface FAQ {
  question: string
  answer: string
}

export const FAQS: FAQ[] = [
  {
    question: faq.questions.howItWorks.question,
    answer: faq.questions.howItWorks.answer
  },
  {
    question: faq.questions.vendorVerification.question,
    answer: faq.questions.vendorVerification.answer
  },
  {
    question: faq.questions.eventTypes.question,
    answer: faq.questions.eventTypes.answer
  },
  {
    question: faq.questions.payments.question,
    answer: faq.questions.payments.answer
  },
  {
    question: faq.questions.cancellation.question,
    answer: faq.questions.cancellation.answer
  },
  {
    question: faq.questions.customerSupport.question,
    answer: faq.questions.customerSupport.answer
  },
  {
    question: faq.questions.multipleVendors.question,
    answer: faq.questions.multipleVendors.answer
  },
  {
    question: faq.questions.bookingAdvance.question,
    answer: faq.questions.bookingAdvance.answer
  }
]

// Become a Vendor page
export interface FeatureCardData {
  title: string
  items: string[]
  listType: 'disc' | 'decimal'
}

export interface FeatureCardConfig {
  key: keyof typeof strings.becomeAVendor.featureCards
  icon: LucideIcon
}

export const BECOME_VENDOR_FEATURE_CARD_CONFIG: FeatureCardConfig[] = [
  { key: 'whyJoin', icon: Sparkles },
  { key: 'gettingStarted', icon: Rocket }
]

export type BecomeVendorActionButtonKey =
  keyof typeof strings.becomeAVendor.actionButtons

export const BECOME_VENDOR_ACTION_BUTTON_ORDER: BecomeVendorActionButtonKey[] =
  ['createListing', 'signUp', 'talkToCustomers']

export const BECOME_VENDOR_ACTION_BUTTON_VARIANTS: Record<
  BecomeVendorActionButtonKey,
  'gradient' | 'outline' | 'default'
> = {
  createListing: 'gradient',
  signUp: 'default',
  talkToCustomers: 'outline'
}

export const BECOME_VENDOR_ACTION_BUTTON_ICONS: Partial<
  Record<BecomeVendorActionButtonKey, LucideIcon>
> = {
  talkToCustomers: MessageCircle
}
