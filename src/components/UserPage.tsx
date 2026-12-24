import { Box, Button } from "@mui/material";
import {
  EntityFilterDataHelper,
  EntityList,
  UserRolesEnum,
} from "invoice-system-common";
import { useState } from "react";
import { useAuth } from "../context/AuthProvider";

import { appRootStore } from "../custom-state-store/app-root-store";
import { RegistryService } from "../helpers/registry.service";
import UserCreateForm from "./UserCreate";
import UserTable from "./UserTable";

export default function UserPage() {
  const [showForm, setShowForm] = useState(false);
  const { accessToken, user: currentUser } = useAuth();
  const userService = RegistryService.instance.get(EntityList.USER);
  const userStore = appRootStore.getStore(EntityList.USER);

  const getUser = async () => {
    const response = await userService.search(accessToken!, {
      organizationId: currentUser?.organizationId
        ? [currentUser.organizationId]
        : [],
    });
    let users = new EntityFilterDataHelper(response).getEntityFromList(
      EntityList.USER,
    );
    users = users.filter((user) => user.role !== UserRolesEnum.TOAA);

    userStore.setMany(users);
  };

  return (
    <div className="p-4">
      <Box display="flex" justifyContent="flex-end" mb={2}>
        <Button
          variant="contained"
          color="primary"
          onClick={() => setShowForm((prev) => !prev)}
        >
          {showForm ? "Close Form" : "Create User"}
        </Button>
      </Box>

      {showForm && <UserCreateForm />}

      <UserTable getUser={getUser} />
    </div>
  );
}
