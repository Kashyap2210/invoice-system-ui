import { EntityList } from "invoice-system-common";
import type { ServiceMap } from "./service-map";

export class RegistryService {
  private static _instance: RegistryService;
  private registry = new Map<EntityList, ServiceMap[EntityList]>();

  private constructor() {}

  public static get instance() {
    if (!this._instance) {
      this._instance = new RegistryService();
    }
    return this._instance;
  }

  /** Register a service by its entity type */
  public register<K extends EntityList>(
    entity: K,
    service: ServiceMap[K]
  ): void {
    if (this.registry.has(entity)) {
      console.warn(
        `⚠️ Service for ${entity} already registered — skipping duplicate.`
      );
      return;
    }

    this.registry.set(entity, service);
    // console.log(`✅ Registered service for: ${entity}`);
  }

  public get<K extends EntityList>(entity: K): ServiceMap[K] {
    const service = this.registry.get(entity);
    if (!service) {
      throw new Error(`❌ No service registered for entity: ${entity}`);
    }
    return service as ServiceMap[K];
  }
}
