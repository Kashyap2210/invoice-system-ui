import {
  BillingLineItemsActionEnum,
  BillingRateTenureEnum,
  EntityFilterDataHelper,
  EntityList,
  type BillingModel,
  type Nullable,
} from "invoice-system-common";
import { useEffect, useState, type FormEvent } from "react";
import { toast } from "react-toastify";
import { useAuth } from "../../auth/auth-context";
import { Button } from "../../components/common/Button";
import { Field, SelectField } from "../../components/common/Field";
import { Modal } from "../../components/common/Modal";
import { ErrorState } from "../../components/common/States";
import { ToasterMessage } from "../../utils/toaster-messages";
import { normalizeAddress } from "../../utils/profile";
import { BillingFormModel } from "./BillingFormModel";
import { BillingLineItemFormModel } from "./BillingLineItemFormModel";
import BillingInvoicePreview from "./BillingInvoicePreview";
import BillingLineItemRow from "./BillingLineItemRow";
import { BillingService } from "./BillingService";

export interface BillingFormComponentProps {
  open: boolean;
  entityFilterDataHelper: EntityFilterDataHelper;
  editing?: Nullable<BillingModel>;
  onClose: () => void;
  onSuccess: () => void;
}

function cloneModel(model: BillingFormModel): BillingFormModel {
  const next = Object.assign(
    Object.create(Object.getPrototypeOf(model)) as BillingFormModel,
    model,
  );
  next.lineItems = model.lineItems.map((item) =>
    BillingLineItemFormModel.fromDto(item),
  );
  return next;
}

export default function BillingFormComponent({
  open,
  entityFilterDataHelper,
  editing = null,
  onClose,
  onSuccess,
}: BillingFormComponentProps) {
  const { user, organizationDetails, organization } = useAuth();
  const orgDetails = organizationDetails ?? organization;
  const clients = entityFilterDataHelper.getEntityFromList(EntityList.CLIENT);

  const [model, setModel] = useState<BillingFormModel>(() =>
    BillingFormModel.fromEntity(editing),
  );
  const [errors, setErrors] = useState<Record<string, string | undefined>>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!open) return;
    setModel(BillingFormModel.fromEntity(editing));
    setErrors({});
    setSubmitError(null);
  }, [open, editing]);

  const clearErrors = (prefix: string) => {
    setErrors((prev) => {
      const next = Object.fromEntries(
        Object.entries(prev).filter(([key]) => !key.startsWith(prefix)),
      );
      return Object.keys(next).length === Object.keys(prev).length ? prev : next;
    });
  };

  const updateModel = (patch: Partial<BillingFormModel>) => {
    for (const field of Object.keys(patch)) clearErrors(field);
    setModel((prev) => {
      const next = cloneModel(prev);
      Object.assign(next, patch);
      return next;
    });
  };

  const handleLineItemChange = (
    index: number,
    updated: Partial<BillingLineItemFormModel>,
  ) => {
    clearErrors(`lineItems.${index}.`);
    setModel((prev) => {
      const next = cloneModel(prev);
      const existing = next.lineItems[index];
      const item = BillingLineItemFormModel.fromDto({ ...existing, ...updated });
      if (editing) {
        item.action =
          existing.action === BillingLineItemsActionEnum.CREATE
            ? BillingLineItemsActionEnum.CREATE
            : BillingLineItemsActionEnum.UPDATE;
      }
      next.lineItems[index] = item;
      next.recalculateTotals();
      return next;
    });
  };

  const addLineItem = () => {
    setErrors((prev) => {
      if (!prev.lineItems) return prev;
      const next = { ...prev };
      delete next.lineItems;
      return next;
    });
    setModel((prev) => {
      const next = cloneModel(prev);
      const item = new BillingLineItemFormModel();
      item.startDate = next.startDate;
      item.endDate = next.endDate;
      if (editing) {
        item.billId = editing.id;
        item.action = BillingLineItemsActionEnum.CREATE;
      }
      next.lineItems.push(item);
      return next;
    });
  };

  const removeLineItem = (index: number) => {
    setModel((prev) => {
      const next = cloneModel(prev);
      const target = next.lineItems[index];
      if (!editing || target.action === BillingLineItemsActionEnum.CREATE || !target.id) {
        next.lineItems.splice(index, 1);
      } else {
        target.action = BillingLineItemsActionEnum.DELETE;
      }
      next.recalculateTotals();
      return next;
    });
  };

  const handleSubmit = async (event?: FormEvent) => {
    event?.preventDefault();
    const validation = model.validate();
    setErrors(validation);
    if (Object.keys(validation).length > 0) return;

    setSubmitting(true);
    setSubmitError(null);
    try {
      if (editing) {
        await BillingService.update(
          editing.id,
          model.toUpdateDto(),
          entityFilterDataHelper,
        );
        toast.success(ToasterMessage.BILLING_UPDATED);
      } else {
        await BillingService.create(
          model.toCreateDto(),
          entityFilterDataHelper,
          user?.organizationId ?? 0,
        );
        toast.success(ToasterMessage.BILLING_CREATED);
      }
      onSuccess();
      onClose();
    } catch (err) {
      setSubmitError(
        err instanceof Error ? err.message : "Failed to save billing.",
      );
      toast.error(
        editing
          ? ToasterMessage.BILLING_UPDATE_FAILED
          : ToasterMessage.BILLING_CREATION_FAILED,
      );
    } finally {
      setSubmitting(false);
    }
  };

  const visibleLineItems = model.lineItems
    .map((item, index) => ({ item, index }))
    .filter(({ item }) => item.action !== BillingLineItemsActionEnum.DELETE);

  const selectedClient = clients.find((c) => c.id === model.clientId);
  const tenure = model.billingRateTenure;

  const validationMessages = Array.from(
    new Set(Object.values(errors).filter((message): message is string => !!message)),
  );

  const getRowErrors = (index: number): Record<string, string | undefined> => {
    const prefix = `lineItems.${index}.`;
    const rowErrors: Record<string, string | undefined> = {};
    for (const [key, message] of Object.entries(errors)) {
      if (key.startsWith(prefix)) rowErrors[key.slice(prefix.length)] = message;
    }
    return rowErrors;
  };

  return (
    <Modal
      open={open}
      size="xl"
      title={editing ? "Update Billing" : "Generate Billing"}
      onClose={onClose}
      footer={
        <>
          <Button type="button" variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" form="billing-form" disabled={submitting}>
            {submitting ? "Saving..." : editing ? "Update" : "Generate"}
          </Button>
        </>
      }
    >
      <form id="billing-form" onSubmit={handleSubmit} noValidate>
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]">
          <div className="min-w-0 flex flex-col gap-3">
            {validationMessages.length > 0 && (
              <div
                className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700"
                role="alert"
              >
                <p className="font-semibold">
                  Please fix the following errors before saving:
                </p>
                <ul className="mt-1 list-disc pl-5">
                  {validationMessages.map((message) => (
                    <li key={message}>{message}</li>
                  ))}
                </ul>
              </div>
            )}

            <SelectField
              label="Select Client"
              name="clientId"
              value={model.clientId}
              error={errors.clientId}
              onChange={(e) => updateModel({ clientId: Number(e.target.value) })}
            >
              <option value={0}>Select a client</option>
              {clients.map((client) => (
                <option key={client.id} value={client.id}>
                  {client.name}
                </option>
              ))}
            </SelectField>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <Field
                label="Start Date"
                name="startDate"
                type="date"
                value={model.startDate}
                error={errors.startDate}
                onChange={(e) => updateModel({ startDate: e.target.value })}
              />
              <Field
                label="End Date"
                name="endDate"
                type="date"
                value={model.endDate}
                error={errors.endDate}
                onChange={(e) => updateModel({ endDate: e.target.value })}
              />
            </div>

            <SelectField
              label="Billing Rate Tenure"
              name="billingRateTenure"
              value={tenure}
              onChange={(e) => {
                const next = cloneModel(model);
                next.billingRateTenure = e.target.value as BillingRateTenureEnum;
                next.recalculateTotals();
                setModel(next);
              }}
            >
              {Object.values(BillingRateTenureEnum).map((rate) => (
                <option key={rate} value={rate}>
                  {rate}
                </option>
              ))}
            </SelectField>

            {tenure === BillingRateTenureEnum.HOURLY && (
              <p className="text-xs text-slate-500">
                Enter hours in Tenure. Use 0.5 for 30 minutes.
              </p>
            )}

            <Field
              label="Discount (%)"
              name="discount"
              type="number"
              step="0.01"
              min={0}
              max={100}
              value={model.discount}
              error={errors.discount}
              onChange={(e) => updateModel({ discount: Number(e.target.value) })}
            />

            <h3 className="mt-2 text-base font-semibold text-slate-900">
              Line Items
            </h3>
            {errors.lineItems && <ErrorState message={errors.lineItems} />}

            {visibleLineItems.map(({ item, index }) => (
              <BillingLineItemRow
                key={item.id ?? `new-${index}`}
                item={item}
                billingTenure={tenure}
                entityFilterDataHelper={entityFilterDataHelper}
                errors={getRowErrors(index)}
                onChange={(updated) =>
                  handleLineItemChange(index, updated as Partial<BillingLineItemFormModel>)
                }
                onRemove={() => removeLineItem(index)}
              />
            ))}

            <Button
              type="button"
              variant="secondary"
              onClick={addLineItem}
              className="self-start"
            >
              + Add Line Item
            </Button>

            {submitError && <ErrorState message={submitError} />}
          </div>

          <div className="min-w-0 lg:sticky lg:top-4 lg:max-h-[calc(100vh-180px)] lg:overflow-y-auto">
            <BillingInvoicePreview
              data={{
                organizationName: orgDetails?.name || "Your Organization",
                address: normalizeAddress(orgDetails?.address),
                city: orgDetails?.city,
                zipcode: orgDetails?.zipcode,
                state: orgDetails?.state,
                country: orgDetails?.country,
                primaryContactNo: orgDetails?.primaryContactNo,
                secondaryContactNo: orgDetails?.secondaryContactNo,
                email: orgDetails?.email,
                accountNo: orgDetails?.accountNumber,
                ifscCode: orgDetails?.ifscCode,
                gstNo: orgDetails?.gstNumber,
                billNo: editing?.invoiceNo || "DRAFT",
                date: new Date().toLocaleDateString("en-GB"),
                clientName: selectedClient?.name || "",
                startDate: model.startDate,
                endDate: model.endDate,
                billingRateTenure: tenure,
                discount: model.discount,
                lineItems: visibleLineItems.map(({ item }) => item),
              }}
            />
          </div>
        </div>
      </form>
    </Modal>
  );
}
