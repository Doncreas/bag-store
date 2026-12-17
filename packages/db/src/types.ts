export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];
export type Role = "customer" | "staff" | "admin";
export type ProductStatus = "draft" | "active" | "archived";

export interface Database {
  public: {
    Tables: {
      profiles: { Row: { id:string; full_name:string|null; phone:string|null; avatar_url:string|null; role:Role; preferred_language:string; created_at:string; updated_at:string }; Insert: Record<string, unknown>; Update: Record<string, unknown>; Relationships: [] };
      categories: { Row: { id:string; name:string; name_sw:string|null; slug:string; parent_id:string|null; image_url:string|null; sort_order:number; is_active:boolean; created_at:string; updated_at:string }; Insert: Record<string, unknown>; Update: Record<string, unknown>; Relationships: [] };
      collections: { Row: { id:string; name:string; name_sw:string|null; slug:string; description:string|null; banner_url:string|null; is_active:boolean; created_at:string; updated_at:string }; Insert: Record<string, unknown>; Update: Record<string, unknown>; Relationships: [] };
      products: { Row: { id:string; name:string; name_sw:string|null; slug:string; description:string|null; description_sw:string|null; category_id:string|null; brand:string|null; material:string|null; base_price_tzs:number; compare_at_price_tzs:number|null; status:ProductStatus; is_featured:boolean; is_new_arrival:boolean; is_best_seller:boolean; seo_title:string|null; seo_description:string|null; created_at:string; updated_at:string }; Insert: Record<string, unknown>; Update: Record<string, unknown>; Relationships: [] };
      product_variants: { Row: { id:string; product_id:string; sku:string; color_name:string|null; color_hex:string|null; size:string|null; price_tzs:number|null; stock_quantity:number; low_stock_threshold:number; created_at:string; updated_at:string }; Insert: Record<string, unknown>; Update: Record<string, unknown>; Relationships: [] };
      product_images: { Row: { id:string; product_id:string; variant_id:string|null; url:string; alt_text:string|null; sort_order:number; created_at:string; updated_at:string }; Insert: Record<string, unknown>; Update: Record<string, unknown>; Relationships: [] };
    };
  };
}
