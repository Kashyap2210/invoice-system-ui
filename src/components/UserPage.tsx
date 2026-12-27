import { Box, Button } from "@mui/material";
import { EntityList, UserRolesEnum } from "invoice-system-common";
import { useEffect, useState } from "react";
import { toast } from "react-toastify";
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
    if (!currentUser?.organizationId) {
      console.warn("UserPage: skipping user fetch (missing organizationId)", {
        hasAccessToken: !!accessToken,
        currentUserId: currentUser?.id,
        organizationId: currentUser?.organizationId,
      });
      return;
    }
    try {
      const helper = await userService.search(accessToken!, {
        include: { organizationId: [currentUser.organizationId] },
      });
      let users = helper.getEntityFromList(EntityList.USER);
      console.log("users", users);
      users = users.filter((user) => user.role !== UserRolesEnum.TOAA);
      console.log(
        "users after TOAA filter",
        users.map((user) => ({ id: user.id, role: user.role, name: user.name })),
      );
      userStore.clear();
      userStore.setMany(users);
    } catch (error) {
      console.error("Failed to fetch users", error);
      toast.error("Failed to fetch users");
    }
  };

  useEffect(() => {
    if (accessToken && currentUser?.organizationId) {
      getUser();
    }
  }, [accessToken, currentUser?.organizationId]);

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
