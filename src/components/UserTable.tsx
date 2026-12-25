import DeleteIcon from "@mui/icons-material/Delete";
import EditIcon from "@mui/icons-material/Edit";
import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  TextField,
} from "@mui/material";
import { type AxiosResponse } from "axios";
import {
  EntityList,
  UserModel,
  UserRolesEnum,
  type Nullable,
} from "invoice-system-common";
import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import { useAuth } from "../context/AuthProvider";

import { useStore } from "entity-storekit";
import { appRootStore } from "../custom-state-store/app-root-store";
import api from "../helpers/axiosInstance";
import { getWebBaseUrl } from "../helpers/constants";
import { RegistryService } from "../helpers/registry.service";
import { ToasterMessage } from "../helpers/toaster-messages.enum";
import type { IUserTableProps } from "../interfaces/props/user.props.interface";
import DialogeGenericComponent from "./common/DialougeContent";

export default function UserTable({ getUser }: IUserTableProps) {
  const [editOpen, setEditOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<Nullable<UserModel>>(null);
  const [deleteId, setDeleteId] = useState<Nullable<number>>(null);

  const [aadharFile, setAadharFile] = useState<Nullable<File>>(null);
  const [panFile, setPanFile] = useState<Nullable<File>>(null);

  const userService = RegistryService.instance.get(EntityList.USER);

  const userStore = appRootStore.getStore(EntityList.USER);
  const user = useStore(userStore);

  const handleEditFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, files } = e.target;
    if (files && files[0]) {
      if (name === "aadharFile") setAadharFile(files[0]);
      if (name === "panFile") setPanFile(files[0]);
    }
  };

  const { user: currentUser, accessToken } = useAuth();

  const handleEditClick = (user: UserModel) => {
    setSelectedUser(user);
    setEditOpen(true);
  };

  const handleEditChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!selectedUser) return;
    const { name, value } = e.target;
    setSelectedUser((prev) =>
      prev ? UserModel.populateFromEntity({ ...prev, [name]: value }) : prev,
    );
  };

  const handleEditSubmit = async () => {
    if (!selectedUser) return;
    try {
      const data = new FormData();
      Object.entries(selectedUser.toEntity()).forEach(([key, value]) => {
        if (value !== null && value !== undefined) {
          data.append(key, value as string);
        }
      });

      if (aadharFile) data.append("aadharFile", aadharFile);
      if (panFile) data.append("panFile", panFile);

      const response: AxiosResponse<UserModel> = await api.patch(
        `${getWebBaseUrl()}/user/${selectedUser.id}`,
        data,
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
            "Content-Type": "multipart/form-data",
          },
        },
      );
      setEditOpen(false);
      // setUser((prevUsers) =>
      //   prevUsers.map((u) => (u.id === response.data.id ? response.data : u))
      // );
      // getUser();
      toast.success(ToasterMessage.USER_UPDATED);
      userStore.update(
        selectedUser.id,
        UserModel.populateFromEntity(response.data),
      );
    } catch (error) {
      console.error("Failed to update user", error);
      toast.error(ToasterMessage.USER_UPDATE_FAILED);
    }
  };

  const deleteUser = async () => {
    if (!deleteId) return;
    try {
      await api.delete(`${getWebBaseUrl()}/user/${deleteId}`, {
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      // setUser((prev: IUserEntity[]) => prev.filter((r) => r.id !== deleteId));
      toast.success(ToasterMessage.USER_DELETED);
      userStore.delete(deleteId);
      setDeleteId(null);
    } catch (err) {
      console.error("Failed to delete category", err);
      toast.error(ToasterMessage.USER_DELETION_FAILED);
    }
  };

  useEffect(() => {
    if (user.length === 0) {
      getUser();
    }
  }, [user.length, userService, userStore, accessToken]);

  return (
    <div className="p-4 my-4">
      <table className="min-w-full border border-gray-300 rounded-xl overflow-hidden">
        <thead className="bg-gray-100">
          <tr>
            <th className="p-2 border-b">Action</th>
            <th className="text-left p-2 border-b">Name</th>
            <th className="text-left p-2 border-b">Contact No</th>
            <th className="text-left p-2 border-b">Role</th>
            <th className="text-left p-2 border-b">Email Id</th>
            <th className="text-left p-2 border-b">Created On</th>
          </tr>
        </thead>
        <tbody>
          {user.map((user: UserModel) => (
            <tr key={user.id} className="hover:bg-gray-50">
              <td className="p-2 border-b text-center">
                {currentUser &&
                  [UserRolesEnum.OWNER, UserRolesEnum.STAFF].includes(
                    currentUser.role,
                  ) && (
                    <>
                      <IconButton
                        onClick={() => handleEditClick(user)}
                        size="small"
                        color="primary"
                      >
                        <EditIcon fontSize="small" />
                      </IconButton>
                      <IconButton
                        size="small"
                        color="error"
                        onClick={() => setDeleteId(user.id)}
                      >
                        <DeleteIcon fontSize="small" />
                      </IconButton>
                    </>
                  )}
              </td>
              <td className="p-2 border-b">{user.name}</td>
              <td className="p-2 border-b">{user.contactNo}</td>
              <td className="p-2 border-b">{user.role}</td>
              <td className="p-2 border-b">{user.emailId}</td>

              <td className="p-2 border-b">
                {new Date(user.createdOn).toLocaleDateString()}
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* Edit Dialog */}
      <Dialog
        open={editOpen}
        onClose={() => setEditOpen(false)}
        fullWidth
        slotProps={{
          paper: {
            sx: {
              minHeight: "70vh", // increases dialog height
            },
          },
        }}
      >
        <DialogTitle>Edit User</DialogTitle>
        <DialogeGenericComponent>
          {selectedUser && (
            <>
              <TextField
                label="Name"
                name="name"
                value={selectedUser.name || ""}
                onChange={handleEditChange}
                fullWidth
              />
              <TextField
                label="Username"
                name="username"
                value={selectedUser.username || ""}
                onChange={handleEditChange}
                fullWidth
              />
              <TextField
                label="Password"
                name="password"
                type="password"
                value={selectedUser.password || ""}
                onChange={handleEditChange}
                fullWidth
              />
              <TextField
                label="Contact No"
                name="contactNo"
                value={selectedUser.contactNo || ""}
                onChange={handleEditChange}
                fullWidth
              />
              <TextField
                label="Email ID"
                name="emailId"
                value={selectedUser.emailId || ""}
                onChange={handleEditChange}
                fullWidth
              />
              <TextField
                label="Emergency Contact Name"
                name="emergencyContactName"
                value={selectedUser.emergencyContactName || ""}
                onChange={handleEditChange}
                fullWidth
              />
              <TextField
                label="Emergency Contact No"
                name="emergencyContactNo"
                value={selectedUser.emergencyContactNo || ""}
                onChange={handleEditChange}
                fullWidth
              />
              <TextField
                label="Emergency Contact Email"
                name="emergencyContactEmail"
                value={selectedUser.emergencyContactEmail || ""}
                onChange={handleEditChange}
                fullWidth
              />
              <TextField
                label="Emergency Contact Relation"
                name="emergencyContactRelation"
                value={selectedUser.emergencyContactRelation || ""}
                onChange={handleEditChange}
                fullWidth
              />
              <TextField
                label="Address"
                name="address"
                value={selectedUser.address || ""}
                onChange={handleEditChange}
                fullWidth
              />
              <TextField
                label="City"
                name="city"
                value={selectedUser.city || ""}
                onChange={handleEditChange}
                fullWidth
              />
              <TextField
                label="State"
                name="state"
                value={selectedUser.state || ""}
                onChange={handleEditChange}
                fullWidth
              />
              <TextField
                label="Country"
                name="country"
                value={selectedUser.country || ""}
                onChange={handleEditChange}
                fullWidth
              />
              <TextField
                label="Zip Code"
                name="zipCode"
                value={selectedUser.zipCode || ""}
                onChange={handleEditChange}
                fullWidth
              />
              <TextField
                label="Aadhar No"
                name="aadharNo"
                value={selectedUser.aadharNo || ""}
                onChange={handleEditChange}
                fullWidth
              />
              <TextField
                label="PAN No"
                name="panNo"
                value={selectedUser.panNo || ""}
                onChange={handleEditChange}
                fullWidth
              />
              <TextField
                label="Role"
                name="role"
                value={selectedUser.role || ""}
                onChange={handleEditChange}
                fullWidth
              />

              <Button component="label">
                Upload Aadhar
                <input
                  type="file"
                  hidden
                  name="aadharFile"
                  onChange={(e) => handleEditFileChange(e)}
                />
              </Button>

              <Button component="label">
                Upload PAN
                <input
                  type="file"
                  hidden
                  name="panFile"
                  onChange={(e) => handleEditFileChange(e)}
                />
              </Button>
            </>
          )}
        </DialogeGenericComponent>

        <DialogActions>
          <Button onClick={() => setEditOpen(false)}>Cancel</Button>
          <Button
            onClick={handleEditSubmit}
            variant="contained"
            color="primary"
          >
            Save Changes
          </Button>
        </DialogActions>
      </Dialog>

      {/* Delete confirmation dialog */}
      <Dialog open={!!deleteId} onClose={() => setDeleteId(null)}>
        <DialogTitle>Delete Category</DialogTitle>
        <DialogContent>
          Are you sure you want to delete this Category?
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteId(null)}>Cancel</Button>
          <Button onClick={deleteUser} color="error" variant="contained">
            Delete
          </Button>
        </DialogActions>
      </Dialog>
    </div>
  );
}
