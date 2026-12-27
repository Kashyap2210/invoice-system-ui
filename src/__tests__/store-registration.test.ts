import { EntityList } from "invoice-system-common";
import { describe, expect, it } from "vitest";
import AppRoutes from "../routes/routes";
import { BillingService } from "../features/billing/BillingService";
import { CategoryService } from "../features/category/CategoryService";
import { ClientService } from "../features/client/ClientService";
import { InventoryService } from "../features/inventory/InventoryService";
import { RateService } from "../features/rate/RateService";
import { UserService } from "../features/user/UserService";
import { getAppStore } from "../store/app-root-store";
import { registerStores } from "../store/registerStores";

const services = [
  BillingService,
  CategoryService,
  ClientService,
  InventoryService,
  RateService,
  UserService,
];

const storeKeys = [
  EntityList.BILLING,
  EntityList.CATEGORY,
  EntityList.CLIENT,
  EntityList.INVENTORY,
  EntityList.RATE,
  EntityList.USER,
] as const;

describe("store registration order", () => {
  it("imports the route tree and feature services before stores are registered", () => {
    // Static imports above execute before registerStores() is called, matching
    // main.tsx. A top-level getStore() call would throw "Store '<name>' not found".
    expect(AppRoutes).toBeDefined();
    expect(services).toHaveLength(storeKeys.length);
  });

  it("resolves every store lazily after registerStores()", () => {
    registerStores();
    for (const key of storeKeys) {
      expect(getAppStore(key)).toBeDefined();
    }
  });
});
