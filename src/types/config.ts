export interface BusinessInfo {
  name: string
  tagline: string
  whatsappNumber: string
  email?: string
  phone?: string
  description?: string
  address?: string
  hours?: Record<string, string>
  socialMedia?: {
    facebook?: string
    instagram?: string
    twitter?: string
  }
}

export interface DeliveryConfig {
  enabled: boolean
  charge: number
  freeAbove: number
  note?: string
}

export interface DeliverySettings {
  chargesEnabled: boolean // Set to false to disable ALL delivery charges
  homeDelivery: DeliveryConfig
  trainDelivery: DeliveryConfig
}

export interface PricingConfig {
  taxIncluded: boolean // IMPORTANT: Tax is included in prices!
  currency: string
  minimumOrderValue: number
}

export interface Platform {
  enabled: boolean
  url: string
  name: string
  icon: string
}

export interface PlatformConfig {
  zomato?: Platform
  swiggy?: Platform
  railRestro?: Platform
}

export interface PollingConfig {
  menuInterval: number // In minutes
  configInterval: number // In minutes
}

export interface FeaturesConfig {
  showShopStatus?: boolean
  prefetchEnabled: boolean
  pwaEnabled: boolean
  offlineMode: boolean
}

export interface Promotion {
  id: string
  message: string
  type: 'info' | 'warning' | 'success' | 'alert'
  enabled: boolean
  link?: string
  linkText?: string
}

export interface ThemeColors {
  primary: string
  secondary: string
  accent: string
  background: string
  text: string
}

export interface ThemeFonts {
  display: string
  heading: string
  body: string
  mono: string
}

export interface BorderRadius {
  small: string
  medium: string
  large: string
  card: string
}

export interface MobileNavConfig {
  position: 'top' | 'bottom'
  items: string[]
}

export interface AnimationsConfig {
  enabled: boolean
  speed: 'slow' | 'normal' | 'fast'
  reducedMotion: boolean
}

export interface ImagesConfig {
  quality: number
  lazy: boolean
  zoom: boolean
  placeholder: 'blur' | 'none'
}

export interface UIConfig {
  itemsPerPage?: number
  showPopularSection?: boolean
  showCategoryIcons?: boolean
  enableImageZoom?: boolean
  showRatings?: boolean
  animationsEnabled?: boolean
  theme?: {
    primaryColor?: string
    secondaryColor?: string
    accentColor?: string
    colors?: ThemeColors
    fonts?: ThemeFonts
    borderRadius?: BorderRadius
  }
  mobileNav?: MobileNavConfig
  animations?: AnimationsConfig
  images?: ImagesConfig
}

export interface PDFConfig {
  enabled: boolean
  password: string
  includeInWhatsApp: boolean
  fallbackToPlainText: boolean
}

export interface FilterOption {
  value: string
  label: string
  description?: string
}

export interface FilterConfig {
  categories: FilterOption[]
  dietaryTags: FilterOption[]
}

export interface TimingSlot {
  tag: string
  time: string
  color?: string
}

export interface TiffinPlan {
  id: string
  name: string
  description: string
  duration: string  // e.g., "30 Days (60 Meals)"
  price: number
  deliveryCharge?: number
  trialPrice?: number
  trialDelivery?: number
  features: string[]
  popular?: boolean
  timings?: TimingSlot[]
}

export interface TiffinConfig {
  enabled: boolean
  title: string
  subtitle: string
  description: string
  phoneNumbers?: number[]
  plans: TiffinPlan[]
  deliveryNote?: string
  contactMessage?: string
  terms?: string[]
}

export interface CTAButton {
  text: string
  link: string
}

export interface HeroConfig {
  layout: 'full-height' | 'split' | 'minimal'
  image?: string
  imageMobile?: string
  title: string
  subtitle: string
  tagline: string
  cta: {
    primary: CTAButton
    secondary?: CTAButton
  }
}

export interface CategoryItem {
  id: string
  label: string
  description: string
  icon?: string
  color?: string
  link: string
}

export interface CategoriesConfig {
  enabled: boolean
  layout: '2x2' | 'grid' | 'carousel'
  items: CategoryItem[]
}

export interface PopularConfig {
  enabled: boolean
  title: string
  subtitle: string
  limit: number
  layout: 'carousel' | 'grid'
  showAll: boolean
}

export interface FeatureItem {
  icon?: string
  title: string
  description: string
}

export interface HomeFeaturesConfig {
  enabled: boolean
  title: string
  items: FeatureItem[]
}

export interface PlatformsConfig {
  enabled: boolean
  title: string
  layout: 'grid' | 'list'
  showWhatsApp: boolean
}

export interface CTAConfig {
  enabled: boolean
  title: string
  subtitle: string
  buttonText: string
  backgroundImage?: string
}

export interface HomeConfig {
  enabled: boolean
  hero: HeroConfig
  categories: CategoriesConfig
  popular: PopularConfig
  features: HomeFeaturesConfig
  platforms: PlatformsConfig
  cta: CTAConfig
}

export interface GridColumns {
  desktop: number
  tablet: number
  mobile: number
}

export interface MenuLayout {
  desktop: 'grid' | 'list'
  tablet: 'grid' | 'list'
  mobile: 'grid' | 'list'
  gridColumns: GridColumns
}

export interface FilterLayout {
  desktop: 'sidebar' | 'top'
  mobile: 'bottom-sheet' | 'drawer'
}

export interface ItemsPerPage {
  desktop: number
  tablet: number
  mobile: number
}

export interface EmptyState {
  image?: string
  title: string
  subtitle: string
  ctaText?: string
}

export interface MenuConfig {
  layout: MenuLayout
  cardStyle: 'standard' | 'compact' | 'minimal'
  filterLayout: FilterLayout
  itemsPerPage: ItemsPerPage
  showFilters: boolean
  showSearch: boolean
  showSorting: boolean
  emptyState: EmptyState
}

export interface CartLayout {
  desktop: '3-column' | '2-column' | 'single'
  mobile: 'sticky-summary' | 'inline'
}

export interface CartConfig {
  layout: CartLayout
  enableGuestCheckout: boolean
  requiredFields: string[]
  showDeliveryEstimate: boolean
  emptyState: EmptyState
}

export interface SectionsConfig {
  popularTitle: string
  cartItemsLabel: string
  deliveryLabel: string
  orderSummaryLabel: string
}

export interface PagesConfig {
  home: boolean
  menu: boolean
  cart: boolean
  tiffin: boolean
  about: boolean
  contact: boolean
  blog: boolean
}

export interface AppConfig {
  business: BusinessInfo
  pricing: PricingConfig
  delivery: DeliverySettings
  platforms: PlatformConfig
  polling: PollingConfig
  features: FeaturesConfig
  pdf?: PDFConfig
  ui?: UIConfig
  promotions?: Promotion[]
  filters?: FilterConfig
  tiffin?: TiffinConfig
  home?: HomeConfig
  menu?: MenuConfig
  cart?: CartConfig
  sections?: SectionsConfig
  pages?: PagesConfig
}

export interface ConfigWithHash {
  config: AppConfig
  hash: string
  lastUpdated: number
}
