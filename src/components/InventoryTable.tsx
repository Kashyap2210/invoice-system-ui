import { Button } from "@mui/material";
import type { IInventoryEntity } from "invoice-system-common";

interface InventoryTableProps {
  inventory: IInventoryEntity[];
  getInventory(): void;
}

export default function InventoryTable({
  inventory,
  getInventory,
}: InventoryTableProps) {
  return (
    <div className="p-4 my-4">
      <Button onClick={getInventory} variant="contained" color="primary">
        Get Inventory
      </Button>
      <h2 className="text-xl font-semibold mb-4 mt-4">Items Table</h2>
      <table className="min-w-full border border-gray-300 rounded-xl overflow-hidden">
        <thead className="bg-gray-100">
          <tr>
            <th className="text-left p-2 border-b">Name</th>
            <th className="text-left p-2 border-b">Description</th>
            <th className="text-left p-2 border-b">Created By</th>
          </tr>
        </thead>
        <tbody>
          {inventory.map((item) => (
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
