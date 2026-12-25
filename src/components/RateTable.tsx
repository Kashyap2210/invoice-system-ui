import DeleteIcon from "@mui/icons-material/Delete";
import EditIcon from "@mui/icons-material/Edit";
import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  MenuItem,
  TextField,
} from "@mui/material";
import {
  EntityList,
  RateModel,
  UserRolesEnum,
  type Nullable,
} from "invoice-system-common";
import { useState } from "react";
import { toast } from "react-toastify";
import { useAuth } from "../context/AuthProvider";

import { useStore } from "entity-storekit";
import { appRootStore } from "../custom-state-store/app-root-store";
import api from "../helpers/axiosInstance";
import { getWebBaseUrl } from "../helpers/constants";
import { formatDate } from "../helpers/date.code";
import { ToasterMessage } from "../helpers/toaster-messages.enum";
import type { IRateTableProps } from "../interfaces/props/rates.props.interface";
import DialogeGenericComponent from "./common/DialougeContent";

export default function RateTable({
  entityFilterDataHelper,
  currencyOptions,
}: IRateTableProps) {
  const [editOpen, setEditOpen] = useState(false);
  const [selectedRate, setSelectedRate] = useState<Nullable<RateModel>>(null);
  const [deleteId, setDeleteId] = useState<Nullable<number>>(null);

  const { user, accessToken } = useAuth();

  const inventory =
    entityFilterDataHelper.getEntityFromList(EntityList.INVENTORY);

  const rateStore = appRootStore.getStore(EntityList.RATE);
  const rates = useStore(rateStore);

  const handleEditClick = (rate: RateModel) => {
    setSelectedRate(rate);
    setEditOpen(true);
  };

  const handleEditChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!selectedRate) return;
    const { name, value } = e.target;
    setSelectedRate((prev) =>
      prev
        ? RateModel.populateFromEntity({
            ...prev,
            [name]: name === "inventoryId" ? Number(value) : value,
          })
        : prev,
    );
  };

  const handleEditSubmit = async () => {
    if (!selectedRate) return;
    try {
      const response = await api.patch(
        `${getWebBaseUrl()}/rate/${selectedRate.id}`,
        selectedRate.toEntity(),
        {
          headers: { Authorization: `Bearer ${accessToken}` },
        },
      );
      setEditOpen(false);
      toast.success(ToasterMessage.RATE_UPDATED);
      rateStore.update(
        selectedRate.id,
        entityFilterDataHelper.mergeEntity(EntityList.RATE, response.data),
      );
    } catch (error) {
      console.error("Failed to update rate", error);
      toast.error(ToasterMessage.RATE_UPDATE_FAILED);
    }
  };

  const deleteRate = async () => {
    if (!deleteId) return;
    try {
      await api.delete(`${getWebBaseUrl()}/rate/${deleteId}`, {
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      toast.success(ToasterMessage.RATE_DELETED);
      rateStore.delete(deleteId);
      setDeleteId(null);
    } catch (err) {
      console.error("Failed to delete rate", err);
      toast.error(ToasterMessage.RATE_DELETION_FAILED);
    }
  };

  return (
    <div className="p-4 my-4">
      <table className="min-w-full border border-gray-300 rounded-xl overflow-hidden">
        <thead className="bg-gray-100">
          <tr>
            <th className="p-2 border-b text-center">Action</th>
            <th className="text-left p-2 border-b">Inventory</th>
            <th className="text-left p-2 border-b">Rate</th>
            <th className="text-left p-2 border-b">Currency</th>
            <th className="text-left p-2 border-b">Start Date</th>
            <th className="text-left p-2 border-b">End Date</th>
            <th className="text-left p-2 border-b">Created On</th>
          </tr>
        </thead>
        <tbody>
          {rates.map((rate) => (
            <tr key={rate.id} className="hover:bg-gray-50">
              <td className="p-2 border-b text-center">
                {user &&
                  [UserRolesEnum.OWNER, UserRolesEnum.STAFF].includes(
                    user.role,
                  ) && (
                    <>
                      <IconButton
                        onClick={() => handleEditClick(rate)}
                        size="small"
                        color="primary"
                      >
                        <EditIcon fontSize="small" />
                      </IconButton>
                      <IconButton
                        size="small"
                        color="error"
                        onClick={() => setDeleteId(rate.id)}
                      >
                        <DeleteIcon fontSize="small" />
                      </IconButton>
                    </>
                  )}
              </td>

              <td className="p-2 border-b">
                {rate.inventory?.name ?? "—"}
              </td>

              <td className="p-2 border-b">{rate.rate}</td>
              <td className="p-2 border-b">{rate.currency}</td>
              <td className="p-2 border-b">{formatDate(rate.startDate)}</td>
              <td className="p-2 border-b">{formatDate(rate.endDate)}</td>
              <td className="p-2 border-b">
                {new Date(rate.createdOn).toLocaleDateString()}
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* ✏️ Edit Dialog */}
      <Dialog
        open={editOpen}
        onClose={() => setEditOpen(false)}
        maxWidth="md"
        fullWidth
        slotProps={{
          paper: {
            sx: { minHeight: "70vh" },
          },
        }}
      >
        <DialogTitle>Edit Rate</DialogTitle>
        <DialogeGenericComponent>
          {selectedRate && (
            <>
              <TextField
                select
                label="Inventory"
                name="inventoryId"
                value={selectedRate.inventoryId}
                onChange={handleEditChange}
                fullWidth
              >
                {inventory.map((inv) => (
                  <MenuItem key={inv.id} value={inv.id}>
                    {inv.name}
                  </MenuItem>
                ))}
              </TextField>

              <TextField
                select
                label="Currency"
                name="currency"
                value={selectedRate.currency}
                onChange={handleEditChange}
                fullWidth
              >
                {currencyOptions.map((opt) => (
                  <MenuItem key={String(opt.value)} value={String(opt.value)}>
                    {opt.label}
                  </MenuItem>
                ))}
              </TextField>

              <TextField
                label="Rate"
                name="rate"
                value={selectedRate.rate}
                onChange={handleEditChange}
                fullWidth
              />
              <TextField
                label="Start Date"
                name="startDate"
                value={selectedRate.startDate}
                onChange={handleEditChange}
                fullWidth
              />
              <TextField
                label="End Date"
                name="endDate"
                value={selectedRate.endDate}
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

      {/* ❌ Delete Confirmation */}
      <Dialog open={!!deleteId} onClose={() => setDeleteId(null)}>
        <DialogTitle>Delete Rate</DialogTitle>
        <DialogContent>
          Are you sure you want to delete this rate?
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteId(null)}>Cancel</Button>
          <Button onClick={deleteRate} color="error" variant="contained">
            Delete
          </Button>
        </DialogActions>
      </Dialog>
    </div>
  );
}
