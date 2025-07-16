import { Button } from "@mui/material";
import type { AxiosResponse } from "axios";
import axios from "axios";
import type { IInventoryEntity } from "invoice-system-common";
import { useState } from "react";
import { useAuth } from "../context/AuthProvider";

export default function Inventory() {
  const [inventory, setInventory] = useState<IInventoryEntity[]>([]);

  const { user, accessToken } = useAuth();
  console.log("accessToken", accessToken);
  const getInventory = async () => {
    try {
      const response: AxiosResponse<IInventoryEntity[]> = await axios.post(
        "http://localhost:3000/api/inventory/search",
        {},
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        }
      );
      console.log("Inventory", response.data);
      setInventory(response.data);
    } catch (error) {}
  };
  return (
    <div className="p-4">
      <Button onClick={getInventory}>Get Inventory</Button>
      <h2 className="text-xl font-semibold mb-4">Items Table</h2>
      <table className="min-w-full border border-gray-300 rounded-xl overflow-hidden">
        <thead className="bg-gray-100">
          <tr>
            <th className="text-left p-2 border-b">Name</th>
            <th className="text-left p-2 border-b">Description</th>
            <th className="text-left p-2 border-b">Created By</th>
          </tr>
        </thead>
        <tbody>
          {inventory.map((item: IInventoryEntity) => (
            <tr key={item.id} className="hover:bg-gray-50">
              <td className="p-2 border-b">{item.name}</td>
              <td className="p-2 border-b">{item.description}</td>
              <td className="p-2 border-b">{item.createdBy}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
