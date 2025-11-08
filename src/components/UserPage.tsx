import { Box, Button } from "@mui/material";
import {
  EntityList,
  type EntityType,
  type IUserEntity,
} from "invoice-system-common";
import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthProvider";
import { RegistryService } from "../helpers/registry.service";
import UserCreateForm from "./UserCreate";
import UserTable from "./UserTable";

export default function UserPage() {
  const [user, setUser] = useState<IUserEntity[]>([]);
  const [showForm, setShowForm] = useState(false);
  const { accessToken, user: currentUser } = useAuth();
  const userService = RegistryService.instance.get(EntityList.USER);

  const getUser = async () => {
    const users: EntityType<EntityList.USER>[] = await userService.search(
      accessToken!,
      {
        organizationId: currentUser?.organizationId
          ? [currentUser.organizationId]
          : [],
      }
    );
    setUser(users);
  };

  // Fetch on mount
  useEffect(() => {
    getUser();
  }, []);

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

      {showForm && <UserCreateForm setUser={setUser} />}

      <UserTable user={user} setUser={setUser} getUser={getUser} />
    </div>
  );
}
