import { describe, expect, it } from "vitest";
import {
  calculateCartSubtotal,
  calculateDiscountPercent,
  catalogFiltersToQuery,
  formatTzs,
  mergeCartLines,
  parseCatalogFilters,
  sanitizeSearchQuery,
  slugify,
  validateStockQuantity
} from "./index";

describe("formatTzs", () => {
  it("formats Tanzanian shillings", () => {
    expect(formatTzs(125000)).toContain("125");
  });

  describe("commerce helpers", () => {
    it("calculates safe prices and discounts", () => {
      expect(calculateDiscountPercent(80000, 100000)).toBe(20);
      expect(calculateDiscountPercent(100000, 80000)).toBe(0);
      expect(calculateCartSubtotal([{price:25000,quantity:2}])).toBe(50000);
    });

    it("merges cart lines without losing quantities", () => {
      expect(mergeCartLines([{variantId:"v1",quantity:1}],[{variantId:"v1",quantity:2},{variantId:"v2",quantity:1}])).toEqual([
        {variantId:"v1",quantity:3},{variantId:"v2",quantity:1}
      ]);
    });

    it("validates quantities against stock", () => {
      expect(validateStockQuantity(3,3)).toBe(true);
      expect(validateStockQuantity(4,3)).toBe(false);
      expect(validateStockQuantity(1.5,3)).toBe(false);
    });

    it("parses and serializes catalog query state", () => {
      const filters = parseCatalogFilters(new URLSearchParams("min=50000&stock=1&sort=price_asc&page=2"));
      expect(filters).toMatchObject({minPrice:50000,inStock:true,sort:"price_asc",page:2});
      expect(catalogFiltersToQuery(filters)).toBe("min=50000&stock=1&sort=price_asc&page=2");
    });

    it("sanitizes search query safely and handles typos as text", () => {
      expect(sanitizeSearchQuery("  Amära!!! bag  ")).toBe("Amära bag");
      expect(sanitizeSearchQuery("tote OR 1=1;--")).toBe("tote OR 1 1");
    });
  });
});

describe("slugify", () => {
  it("creates a URL-safe slug", () => {
    expect(slugify("  Dar es Salaam Bag!  ")).toBe("dar-es-salaam-bag");
  });
});
