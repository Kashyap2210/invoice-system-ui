import { Button } from "@mui/material";
import type { AxiosResponse } from "axios";
import axios from "axios";
import type { IRateEntity } from "invoice-system-common";
import { useState } from "react";
import { useAuth } from "../context/AuthProvider";

export default function Rate() {
  const [rates, setRates] = useState<IRateEntity[]>([]);
  const { accessToken } = useAuth();

  const getRates = async () => {
    try {
      const response: AxiosResponse<IRateEntity[]> = await axios.post(
        "http://localhost:3000/api/rate/search",
        {},
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        }
      );
      setRates(response.data);
    } catch (error) {
      console.error("Failed to fetch rates", error);
    }
  };

  return (
    <div className="p-4">
      <Button onClick={getRates}>Get Rates</Button>
      <h2 className="text-xl font-semibold mb-4">Rates Table</h2>
      <table className="min-w-full border border-gray-300 rounded-xl overflow-hidden">
        <thead className="bg-gray-100">
          <tr>
            <th className="text-left p-2 border-b">ID</th>
            <th className="text-left p-2 border-b">Inventory ID</th>
            <th className="text-left p-2 border-b">Organization ID</th>
            <th className="text-left p-2 border-b">Rate</th>
            <th className="text-left p-2 border-b">Currency</th>
            <th className="text-left p-2 border-b">Start Date</th>
            <th className="text-left p-2 border-b">End Date</th>
            <th className="text-left p-2 border-b">Created By</th>
            <th className="text-left p-2 border-b">Created On</th>
          </tr>
        </thead>
        <tbody>
          {rates.map((rate) => (
            <tr key={rate.id} className="hover:bg-gray-50">
              <td className="p-2 border-b">{rate.id}</td>
              <td className="p-2 border-b">{rate.inventoryId}</td>
              <td className="p-2 border-b">{rate.organizationId}</td>
              <td className="p-2 border-b">{rate.rate}</td>
              <td className="p-2 border-b">{rate.currency}</td>
              <td className="p-2 border-b">{formatDate(rate.startDate)}</td>
              <td className="p-2 border-b">{formatDate(rate.endDate)}</td>
              <td className="p-2 border-b">{rate.createdBy}</td>
              <td className="p-2 border-b">
                {new Date(rate.createdOn).toLocaleDateString()}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// Converts YYYYMMDD → DD-MM-YYYY
const formatDate = (dateStr: string) => {
  if (!/^\d{8}$/.test(dateStr)) return dateStr;
  const year = dateStr.slice(0, 4);
  const month = dateStr.slice(4, 6);
  const day = dateStr.slice(6, 8);
  return `${day}-${month}-${year}`;
};
