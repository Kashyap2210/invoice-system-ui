import { Box, Button } from "@mui/material";
import {
  EntityFilterDataHelper,
  EntityList,
} from "invoice-system-common";
import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthProvider";
import { appRootStore } from "../custom-state-store/app-root-store";
import { RegistryService } from "../helpers/registry.service";
import CategoryCreateForm from "./CategoryCreate";
import CategoryTable from "./CategoryTable";

export default function CategoryPage() {
  // const [
  //category,
  // setCategory,
  // ] = useState<ICategoryEntity[]>([]);
  const [showForm, setShowForm] = useState(false);
  const { accessToken } = useAuth();

  const categoryService = RegistryService.instance.get(EntityList.CATEGORY);

  const categoryStore = appRootStore.getStore(EntityList.CATEGORY);
  // console.log("category", category);

  const getCategory = async () => {
    const response = await categoryService.search(accessToken!, {});
    const helper = new EntityFilterDataHelper(response);
    const categories = helper.getEntityFromList(EntityList.CATEGORY);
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

      {showForm && <CategoryCreateForm />}

      <CategoryTable
      // category={categories}
      // setCategory={setCategory}
      // getCategory={getCategory}
      />
    </div>
  );
}
