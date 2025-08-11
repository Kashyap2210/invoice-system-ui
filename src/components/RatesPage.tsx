import { Box, Button } from "@mui/material";
import { CurrencyEnum, type IRateEntity } from "invoice-system-common";
import { useState } from "react";
import { enumToOptions } from "../helpers/enum.label";
import RateCreateForm from "./RateCreateForm";
import RateTable from "./RateTable";

export default function RatesPage() {
  const [rates, setRates] = useState<IRateEntity[]>([]);
  const [showForm, setShowForm] = useState(false);

  // Generate dropdown options once for both forms
  const currencyOptions = enumToOptions(CurrencyEnum);

  return (
    <div className="my-8 mx-4">
      <Box display="flex" justifyContent="flex-end" mb={2}>
        <Button
          variant="contained"
          color="primary"
          onClick={() => setShowForm((prev) => !prev)}
        >
          {showForm ? "Close Form" : "Create Rate"}
        </Button>
      </Box>

      {showForm && (
        <RateCreateForm setRates={setRates} currencyOptions={currencyOptions} />
      )}

      <RateTable
        rates={rates}
        setRates={setRates}
        currencyOptions={currencyOptions}
      />
    </div>
  );
}
