import { Box, Button } from "@mui/material";
import axios, { type AxiosResponse } from "axios";
import type { IUserEntity } from "invoice-system-common";
import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthProvider";
import UserCreateForm from "./UserCreate";
import UserTable from "./UserTable";
import { getWebBaseUrl } from "../helpers/constants";

export default function UserPage() {
  const [user, setUser] = useState<IUserEntity[]>([]);
  const [showForm, setShowForm] = useState(false);
  const { accessToken, user: currentUser } = useAuth();

  const getUser = async () => {
    try {
      const response: AxiosResponse<IUserEntity[]> = await axios.post(
        `${getWebBaseUrl()}/user/search`,
        {
          organizationId: [currentUser?.organizationId],
        },
        { headers: { Authorization: `Bearer ${accessToken}` } }
      );
      setUser(response.data);
    } catch (error) {
      console.error("Failed to fetch user", error);
    }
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
