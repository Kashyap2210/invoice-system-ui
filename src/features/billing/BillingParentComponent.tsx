import { useStore } from "entity-storekit";
import {
  BillingActionEnum,
  DateUtils,
  EntityFilterDataHelper,
  EntityList,
  getDecimalNoUptoNPlaces,
  type BillingModel,
  type Nullable,
} from "invoice-system-common";
import { useCallback, useEffect, useState } from "react";
import { toast } from "react-toastify";
import { useAuth } from "../../auth/auth-context";
import { Button } from "../../components/common/Button";
import { DataTable } from "../../components/common/Table";
import { ToasterMessage } from "../../utils/toaster-messages";
import { getAppStore } from "../../store/app-root-store";
import BillingDetailsComponent from "./BillingDetailsComponent";
import BillingFormComponent from "./BillingFormComponent";
import { BillingService } from "./BillingService";

export default function BillingParentComponent() {
  const { user } = useAuth();
  const billings = useStore(getAppStore(EntityList.BILLING));
  const [entityHelper, setEntityHelper] =
    useState<Nullable<EntityFilterDataHelper>>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedBillingId, setSelectedBillingId] =
    useState<Nullable<number>>(null);
  const [openCreate, setOpenCreate] = useState(false);
  const [actionMenuBillingId, setActionMenuBillingId] =
    useState<Nullable<number>>(null);

  const fetchBillingData = useCallback(async () => {
    if (!user?.organizationId) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      setEntityHelper(await BillingService.search(user.organizationId));
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to load billings.",
      );
      toast.error(ToasterMessage.BILLING_FETCH_FAILED);
    } finally {
      setLoading(false);
    }
  }, [user?.organizationId]);

  useEffect(() => {
    fetchBillingData();
  }, [fetchBillingData]);

  const handlePerformAction = async (action: BillingActionEnum) => {
    if (!actionMenuBillingId || !entityHelper) return;
    const id = actionMenuBillingId;
    setActionMenuBillingId(null);
    try {
      await BillingService.applyAction(id, action, entityHelper);
      toast.success(ToasterMessage.BILLING_UPDATED);
    } catch (err) {
      console.error("Failed to perform billing action", err);
      toast.error(ToasterMessage.BILLING_UPDATE_FAILED);
    }
  };

  const handleOpenPdf = (url: Nullable<string>) => {
    if (!url) {
      alert("No PDF available for this invoice.");
      return;
    }
    window.open(url, "_blank");
  };

  const selectedBilling: Nullable<BillingModel> =
    billings.find((billing) => billing.id === selectedBillingId) ?? null;

  if (selectedBilling && entityHelper) {
    return (
      <BillingDetailsComponent
        billing={selectedBilling}
        entityFilterDataHelper={entityHelper}
        onBack={() => setSelectedBillingId(null)}
      />
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-xl font-semibold text-slate-900">Billings</h1>
        <Button disabled={!entityHelper} onClick={() => setOpenCreate(true)}>
          Generate Billing
        </Button>
      </div>

      <DataTable
        headers={[
          "Invoice No",
          "Client",
          "Start Date",
          "End Date",
          "Total Amount",
          "Net Amount",
          "Status",
          "Invoice PDF",
          "Action",
        ]}
        loading={loading}
        error={error}
        isEmpty={billings.length === 0}
        emptyMessage="No billings found."
      >
        {billings.map((billing) => {
          const du = new DateUtils();
          return (
            <tr key={billing.id} className="hover:bg-slate-50">
              <td className="px-4 py-3">
                <Button
                  variant="ghost"
                  className="px-0 text-sky-700"
                  onClick={() => setSelectedBillingId(billing.id)}
                >
                  {billing.invoiceNo}
                </Button>
              </td>
              <td className="px-4 py-3 text-slate-700">
                {billing.client?.name ?? "Unknown Client"}
              </td>
              <td className="px-4 py-3 text-slate-700">
                {du.formatDateDDMMYYYY(billing.startDate)}
              </td>
              <td className="px-4 py-3 text-slate-700">
                {du.formatDateDDMMYYYY(billing.endDate)}
              </td>
              <td className="px-4 py-3 text-slate-700">
                {getDecimalNoUptoNPlaces(billing.totalAmount)}
              </td>
              <td className="px-4 py-3 text-slate-700">
                {getDecimalNoUptoNPlaces(billing.netBillingAmount)}
              </td>
              <td className="px-4 py-3 text-slate-700">{billing.status}</td>
              <td className="px-4 py-3">
                <Button
                  variant="danger"
                  className="text-xs"
                  onClick={() => handleOpenPdf(billing.invoiceUrl)}
                >
                  PDF
                </Button>
              </td>
              <td className="px-4 py-3">
                {actionMenuBillingId === billing.id ? (
                  <div className="flex flex-wrap gap-1">
                    {Object.values(BillingActionEnum).map((action) => (
                      <Button
                        key={action}
                        variant="secondary"
                        className="px-2 py-1 text-xs"
                        onClick={() => handlePerformAction(action)}
                      >
                        {action}
                      </Button>
                    ))}
                    <Button
                      variant="ghost"
                      className="px-2 py-1 text-xs"
                      onClick={() => setActionMenuBillingId(null)}
                    >
                      Cancel
                    </Button>
                  </div>
                ) : (
                  <Button
                    variant="secondary"
                    className="text-xs"
                    onClick={() => setActionMenuBillingId(billing.id)}
                  >
                    Action
                  </Button>
                )}
              </td>
            </tr>
          );
        })}
      </DataTable>

      {entityHelper && (
        <BillingFormComponent
          open={openCreate}
          entityFilterDataHelper={entityHelper}
          onClose={() => setOpenCreate(false)}
          onSuccess={fetchBillingData}
        />
      )}
    </div>
  );
}
