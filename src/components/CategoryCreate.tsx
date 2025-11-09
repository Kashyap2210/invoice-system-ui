import { Box, Button, TextField } from "@mui/material";
import type { AxiosResponse } from "axios";
import axios from "axios";
import { EntityList, type ICategoryEntity } from "invoice-system-common";
import { useState } from "react";
import { useAuth } from "../context/AuthProvider";
import { appRootStore } from "../custom-state-store/app-root-store";
import { getWebBaseUrl } from "../helpers/constants";
import type { ICategoryCreateFormProps } from "../interfaces/props/category.props.interface";

export default function CategoryCreateForm({}: // setCategory,
ICategoryCreateFormProps) {
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    categoryId: 0,
  });
  const { accessToken } = useAuth();

  const categoryStore = appRootStore.getStore(EntityList.CATEGORY);
  // const category = categoryStore.getAll();

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async () => {
    try {
      // console.log("formData", formData);
      const newCategory: AxiosResponse<ICategoryEntity> = await axios.post(
        `${getWebBaseUrl()}/category`,
        { ...formData, categoryId: Number(formData.categoryId) },
        {
          headers: { Authorization: `Bearer ${accessToken}` },
        }
      );
      // setCategory((prev: ICategoryEntity[]) => [...prev, newCategory.data]);
      categoryStore.set(newCategory.data);
      alert("Category created successfully!");
      setFormData({
        name: "",
        description: "",
        categoryId: 0,
      });
    } catch (error) {
      console.error("Failed to create category", error);
    }
  };

  return (
    <Box display="flex" flexDirection="column" gap={2} mb={4}>
      <TextField
        label="Name"
        name="name"
        value={formData.name}
        onChange={handleChange}
      />
      <TextField
        label="Description"
        name="description"
        value={formData.description}
        onChange={handleChange}
      />
      <Button variant="contained" color="primary" onClick={handleSubmit}>
        Create
      </Button>
    </Box>
  );
}
