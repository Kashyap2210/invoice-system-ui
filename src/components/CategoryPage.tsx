import { Box, Button } from "@mui/material";
import {
  EntityFilterDataHelper,
  EntityList,
  type Nullable,
} from "invoice-system-common";
import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthProvider";
import { appRootStore } from "../custom-state-store/app-root-store";
import { RegistryService } from "../helpers/registry.service";
import CategoryCreateForm from "./CategoryCreate";
import CategoryTable from "./CategoryTable";

export default function CategoryPage() {
  const [showForm, setShowForm] = useState(false);
  const [entityHelper, setEntityHelper] =
    useState<Nullable<EntityFilterDataHelper>>(null);
  const { accessToken, user } = useAuth();

  const categoryService = RegistryService.instance.get(EntityList.CATEGORY);

  const categoryStore = appRootStore.getStore(EntityList.CATEGORY);

  const getCategory = async () => {
    if (!user?.organizationId) return;
    const helper = await categoryService.search(accessToken!, {
      include: { organizationId: [user.organizationId] },
    });
    const categories = helper.getEntityFromList(EntityList.CATEGORY);
    setEntityHelper(helper);
    categoryStore.clear();
    categoryStore.setMany(categories);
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

      {entityHelper && (
        <>
          {showForm && (
            <CategoryCreateForm entityFilterDataHelper={entityHelper} />
          )}

          <CategoryTable entityFilterDataHelper={entityHelper} />
        </>
      )}
    </div>
  );
}
