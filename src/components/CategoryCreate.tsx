import { Box, Button, TextField } from "@mui/material";
import type { AxiosResponse } from "axios";
import { EntityList, type ICategoryEntity } from "invoice-system-common";
import { useState } from "react";
import { toast } from "react-toastify";
import { useAuth } from "../context/AuthProvider";

import api from "../helpers/axiosInstance";
import { getWebBaseUrl } from "../helpers/constants";
import { ToasterMessage } from "../helpers/toaster-messages.enum";
import { appRootStore } from "../custom-state-store/app-root-store";
import type { IEntityFilterDataHelper } from "../interfaces/props/entitiy-filter-data-helper.props.interface";

export default function CategoryCreateForm({
  entityFilterDataHelper,
}: IEntityFilterDataHelper) {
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
      const newCategory: AxiosResponse<ICategoryEntity> = await api.post(
        `${getWebBaseUrl()}/category`,
        { ...formData, categoryId: Number(formData.categoryId) },
        {
          headers: { Authorization: `Bearer ${accessToken}` },
        }
      );
      // setCategory((prev: ICategoryEntity[]) => [...prev, newCategory.data]);
      categoryStore.set(
        entityFilterDataHelper.mergeEntity(EntityList.CATEGORY, newCategory.data),
      );
      toast.success(ToasterMessage.CATEGORY_CREATED);
      // alert("Category created successfully!");
      setFormData({
        name: "",
        description: "",
        categoryId: 0,
      });
    } catch (error) {
      console.error("Failed to create category", error);
      toast.error(ToasterMessage.CATEGORY_CREATION_FAILED);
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
