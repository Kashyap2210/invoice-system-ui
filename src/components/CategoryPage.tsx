import { Box, Button } from "@mui/material";
import {
  EntityList,
  type EntityType,
  type ICategoryEntity,
} from "invoice-system-common";
import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthProvider";
import { RegistryService } from "../helpers/registry.service";
import { BaseService } from "../service/base.service";
import CategoryCreateForm from "./CategoryCreate";
import CategoryTable from "./CategoryTable";
import type { BillingLineItemService } from "../service/billing-line-item.service";
import type { BillingService } from "../service/billing.service";
import type { CategoryService } from "../service/category.service";
import type { ClientService } from "../service/client.service";
import type { InventoryService } from "../service/inventory.service";
import type { OrganizationService } from "../service/organization.service";
import type { RateService } from "../service/rate.service";
import type { UserService } from "../service/user.service";

export default function CategoryPage() {
  const [category, setCategory] = useState<ICategoryEntity[]>([]);
  const [showForm, setShowForm] = useState(false);
  const { accessToken } = useAuth();
  const categoryService = RegistryService.instance.get(EntityList.CATEGORY);

  const getCategory = async () => {
    // EntityType<EntityList.CATEGORY>[] = ICategoryEntity[]
    const categories: EntityType<EntityList.CATEGORY>[] =
      await categoryService.search(accessToken!);
    setCategory(categories);
  };

  // Fetch on mount
  useEffect(() => {
    getCategory();
  }, []);

  return (
    <div className="p-4">
      <Box display="flex" justifyContent="flex-end" mb={2}>
        <Button
          variant="contained"
          color="primary"
          onClick={() => setShowForm((prev) => !prev)}
        >
          {showForm ? "Close Form" : "Create Category"}
        </Button>
      </Box>

      {showForm && <CategoryCreateForm setCategory={setCategory} />}

      <CategoryTable
        category={category}
        setCategory={setCategory}
        getCategory={getCategory}
      />
    </div>
  );
}

export interface ServiceMap {
  [EntityList.CATEGORY]: CategoryService;
  [EntityList.CLIENT]: ClientService;
  [EntityList.INVENTORY]: InventoryService;
  [EntityList.RATE]: RateService;
  [EntityList.ORGANIZATION]: OrganizationService;
  [EntityList.USER]: UserService;
  [EntityList.BILLING]: BillingService;
  [EntityList.BILLING_LINE_ITEM]: BillingLineItemService;
}
