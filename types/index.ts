export type Role = "BUYER" | "SELLER" | "ADMIN";
export type Condition = "NEW" | "LIKE_NEW" | "GOOD" | "FAIR";
export type ProductStatus = "ACTIVE" | "SOLD" | "DRAFT" | "REMOVED";
export type ReportReason =
  | "FRAUD"
  | "SPAM"
  | "FAKE_PRODUCT"
  | "INAPPROPRIATE"
  | "INCORRECT_INFO"
  | "OTHER";
export type ReportStatus = "PENDING" | "REVIEWED" | "RESOLVED" | "DISMISSED";

export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: {
    message: string;
    fields?: Record<string, string>;
  };
}

export interface UserSession {
  id: string;
  name: string;
  email: string;
  role: Role;
  avatar?: string | null;
  location?: string | null;
  phone?: string | null;
}

export interface ProductWithImagesAndSeller {
  id: string;
  sellerId: string;
  categoryId: string;
  title: string;
  description: string;
  price: number | string | any;
  negotiable: boolean;
  condition: Condition;
  location: string;
  status: ProductStatus;
  views: number;
  createdAt: Date | string;
  updatedAt: Date | string;
  seller: {
    id: string;
    name: string;
    email: string;
    avatar: string | null;
    location: string | null;
    createdAt: Date | string;
  };
  category: {
    id: string;
    name: string;
    slug: string;
  };
  images: {
    id: string;
    url: string;
    position: number;
  }[];
  _count?: {
    favorites: number;
    conversations: number;
  };
  isFavorited?: boolean;
}

export interface ConversationWithDetails {
  id: string;
  buyerId: string;
  sellerId: string;
  productId: string;
  createdAt: Date | string;
  updatedAt: Date | string;
  buyer: {
    id: string;
    name: string;
    avatar: string | null;
    email: string;
  };
  seller: {
    id: string;
    name: string;
    avatar: string | null;
    email: string;
  };
  product: {
    id: string;
    title: string;
    price: number | string | any;
    status: ProductStatus;
    images: { url: string }[];
  };
  messages: {
    id: string;
    senderId: string;
    content: string;
    isRead: boolean;
    createdAt: Date | string;
  }[];
  unreadCount?: number;
  lastMessage?: {
    content: string;
    createdAt: Date | string;
    senderId: string;
  };
}

export interface PlatformStats {
  totalUsers: number;
  totalBuyers: number;
  totalSellers: number;
  totalProducts: number;
  activeListings: number;
  soldProducts: number;
  totalReports: number;
  pendingReports: number;
}
