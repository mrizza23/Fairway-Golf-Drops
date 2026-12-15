export type Tier = 'standard' | 'premium' | 'ultra';
export type ShipmentStatus = 'pending' | 'processing' | 'shipped' | 'delivered';

export interface Profile {
  id: string;
  username: string;
  avatar_url: string | null;
  balance: number;
  shipping_name: string | null;
  shipping_line1: string | null;
  shipping_line2: string | null;
  shipping_city: string | null;
  shipping_state: string | null;
  shipping_zip: string | null;
  shipping_country: string | null;
  is_admin: boolean;
}

export interface PackCategory {
  id: string;
  slug: string;
  name: string;
  tagline: string | null;
  description: string | null;
  price: number;
  level: number;
  hero_image: string | null;
  card_image: string | null;
  accent: string;
  active: boolean;
  sort_order: number;
}

export interface Prize {
  id: string;
  category_id: string;
  name: string;
  brand: string;
  retail_value: number;
  image_url: string | null;
  tier: Tier;
  total_qty: number;
  remaining_qty: number;
}

export interface Purchase {
  id: string;
  user_id: string;
  category_id: string;
  price: number;
  status: 'unopened' | 'opened';
  created_at: string;
  opened_at: string | null;
  pack_categories?: PackCategory;
}

export interface WonPrize {
  id: string;
  user_id: string;
  purchase_id: string;
  prize_id: string | null;
  name: string;
  brand: string;
  retail_value: number;
  image_url: string | null;
  tier: Tier;
  shipment_status: ShipmentStatus;
  tracking_number: string | null;
  created_at: string;
}

export interface Transaction {
  id: string;
  type: 'deposit' | 'purchase' | 'bonus';
  amount: number;
  description: string;
  created_at: string;
}

export interface Promotion {
  id: string;
  title: string;
  description: string | null;
  code: string | null;
  badge: string | null;
  active: boolean;
}

export interface OpenPackResult {
  won_prize_id: string;
  name: string;
  brand: string;
  retail_value: number;
  image_url: string | null;
  tier: Tier;
}
