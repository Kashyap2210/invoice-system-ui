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
import axios from "axios";
import { UserRolesEnum, type IUserEntity } from "invoice-system-common";
import { useState } from "react";
import { useAuth } from "../context/AuthProvider";
import type { IUserTableProps } from "../interfaces/props/user.props.interface";
import DialogeGenericComponent from "./common/DialougeContent";

export default function UserTable({ user, setUser, getUser }: IUserTableProps) {
  const [editOpen, setEditOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<IUserEntity | null>(null);
  const [deleteId, setDeleteId] = useState<number | null>(null);

  const { user: currentUser, accessToken } = useAuth();

  const handleEditClick = (user: IUserEntity) => {
    setSelectedUser(user);
    setEditOpen(true);
  };

  const handleEditChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!selectedUser) return;
    const { name, value } = e.target;
    setSelectedUser((prev) => prev && { ...prev, [name]: value });
  };

  const handleEditSubmit = async () => {
    if (!selectedUser) return;
    try {
      await axios.patch(
        `http://localhost:3000/api/user/${selectedUser.id}`,
        { ...selectedUser },
        {
          headers: { Authorization: `Bearer ${accessToken}` },
        }
      );
      setEditOpen(false);
      getUser();
    } catch (error) {
      console.error("Failed to update user", error);
    }
  };

  const deleteUser = async () => {
    if (!deleteId) return;
    try {
      await axios.delete(`http://localhost:3000/api/user/${deleteId}`, {
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      setUser((prev: IUserEntity[]) => prev.filter((r) => r.id !== deleteId));
      setDeleteId(null);
    } catch (err) {
      console.error("Failed to delete category", err);
    }
  };

  return (
    <div className="p-4 my-4">
      <Button onClick={getUser} variant="contained" color="primary">
        Get Users
      </Button>
      <h2 className="text-xl font-semibold mb-4 mt-4">User Table</h2>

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
          {user.map((user: IUserEntity) => (
            <tr key={user.id} className="hover:bg-gray-50">
              <td className="p-2 border-b text-center">
                {currentUser &&
                  [UserRolesEnum.OWNER, UserRolesEnum.STAFF].includes(
                    currentUser.role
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
        maxWidth="md"
        fullWidth
        slotProps={{
          paper: {
            sx: {
              minHeight: "70vh", // increases dialog height
            },
          },
        }}
      >
        <DialogTitle>Edit Category</DialogTitle>
        <DialogeGenericComponent>
          {selectedUser && (
            <>
              <TextField
                label="Name"
                name="name"
                value={selectedUser.name}
                onChange={handleEditChange}
                fullWidth
              />
              <TextField
                label="Email Id"
                name="emailId"
                value={selectedUser.emailId}
                onChange={handleEditChange}
                fullWidth
              />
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
