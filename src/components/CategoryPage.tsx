import { Box, Button } from "@mui/material";
import axios, { type AxiosResponse } from "axios";
import type { ICategoryEntity } from "invoice-system-common";
import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthProvider";
import CategoryCreateForm from "./CategoryCreate";
import CategoryTable from "./CategoryTable";
import { getWebBaseUrl } from "../helpers/constants";

export default function CategoryPage() {
  const [category, setCategory] = useState<ICategoryEntity[]>([]);
  const [showForm, setShowForm] = useState(false);
  const { accessToken } = useAuth();

  const getCategory = async () => {
    try {
      const response: AxiosResponse<ICategoryEntity[]> = await axios.post(
        `${getWebBaseUrl()}/category/search`,
        {},
        { headers: { Authorization: `Bearer ${accessToken}` } }
      );
      setCategory(response.data);
    } catch (error) {
      console.error("Failed to fetch category", error);
    }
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
