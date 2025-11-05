export interface GMBProfile {
  name: string;
  locationName: string;
  title: string;
  description: string;
  categories: string[];
  phoneNumbers: string[];
  websiteUrl: string;
  openingHours: OpeningHours;
  photos: Photo[];
  attributes: Attribute[];
  reviews: Review[];
  posts: Post[];
  serviceArea?: string[];
  address?: {
    addressLines: string[];
    locality: string;
    administrativeArea: string;
    postalCode: string;
    country: string;
  };
}

export interface OpeningHours {
  periods: Period[];
}

export interface Period {
  openDay: string;
  openTime: string;
  closeDay: string;
  closeTime: string;
}

export interface Photo {
  name: string;
  mediaFormat: string;
  sourceUrl: string;
  category: string;
}

export interface Attribute {
  name: string;
  value: string;
  values?: string[];
}

export interface Review {
  name: string;
  reviewer: {
    displayName: string;
    profilePhotoUrl: string;
  };
  starRating: number;
  comment: string;
  createTime: string;
  updateTime: string;
  reviewReply?: {
    comment: string;
    updateTime: string;
  };
}

export interface Post {
  name: string;
  languageCode: string;
  summary: string;
  callToAction?: {
    actionType: string;
    url: string;
  };
  media?: {
    sourceUrl: string;
    mediaFormat: string;
  }[];
  createTime: string;
  updateTime: string;
}

export interface Task {
  id: string;
  type: TaskType;
  title: string;
  description: string;
  priority: 'high' | 'medium' | 'low';
  impact: string;
  status: 'pending' | 'completed';
  currentValue?: any;
  suggestedValue?: any;
  category: string;
}

export type TaskType =
  | 'add_description'
  | 'improve_description'
  | 'add_photos'
  | 'add_business_hours'
  | 'add_attributes'
  | 'respond_to_reviews'
  | 'add_services'
  | 'add_products'
  | 'create_post'
  | 'update_phone'
  | 'update_website'
  | 'add_categories'
  | 'verify_address'
  | 'add_service_area';
