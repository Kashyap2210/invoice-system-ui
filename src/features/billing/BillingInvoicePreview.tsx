import {
  BillingRateTenureEnum,
  DateUtils,
  getDecimalNoUptoNPlaces,
  type IBillingLineItemCreateDto,
  type IBillingLineItemUpdateDto,
} from "invoice-system-common";

type LineItem = IBillingLineItemCreateDto | IBillingLineItemUpdateDto;

export interface BillingPreviewData {
  organizationName: string;
  address: string;
  city?: string;
  zipcode?: string;
  state?: string;
  country?: string;
  primaryContactNo?: string;
  secondaryContactNo?: string;
  email?: string;
  accountNo?: string;
  ifscCode?: string;
  gstNo?: string;
  billNo: string;
  date: string;
  clientName: string;
  startDate: string;
  endDate: string;
  billingRateTenure: BillingRateTenureEnum;
  discount: number;
  lineItems: LineItem[];
}

function formatDisplayDate(value?: string): string {
  if (!value) return "—";
  try {
    const du = new DateUtils();
    const yyyymmdd = du.formatDateYYYYMMDD(value);
    if (!/^\d{8}$/.test(yyyymmdd)) return value;
    return du.formatDateDDMMYYYY(yyyymmdd);
  } catch {
    return value;
  }
}

function getDaysUsed(start?: string, end?: string): number {
  if (!start || !end) return 0;
  try {
    const du = new DateUtils();
    const s = du.formatDateYYYYMMDD(start);
    const e = du.formatDateYYYYMMDD(end);
    if (!/^\d{8}$/.test(s) || !/^\d{8}$/.test(e)) return 0;
    return du.getDaysBetween(s, e);
  } catch {
    return 0;
  }
}

function computeLine(
  item: LineItem,
  tenure: BillingRateTenureEnum,
): { tenure: number; amount: number } {
  const rate = Number(item.rateAmount ?? 0);
  const qty = Number(item.quantity ?? 0);
  const days = getDaysUsed(item.startDate, item.endDate);

  if (tenure === BillingRateTenureEnum.HOURLY) {
    const hours = Number(item.tenureValue ?? 0);
    return { tenure: hours, amount: getDecimalNoUptoNPlaces(rate * hours * qty) };
  }
  if (tenure === BillingRateTenureEnum.DAILY) {
    return { tenure: days, amount: getDecimalNoUptoNPlaces(rate * days * qty) };
  }
  let daysInMonth = 0;
  try {
    const du = new DateUtils();
    const e = du.formatDateYYYYMMDD(item.endDate || "");
    if (/^\d{8}$/.test(e)) daysInMonth = du.getDaysInMonthFromYYYYMMDD(e);
  } catch {
    daysInMonth = 0;
  }
  const perDay = daysInMonth ? getDecimalNoUptoNPlaces(rate / daysInMonth) : 0;
  return { tenure: days, amount: getDecimalNoUptoNPlaces(perDay * days * qty) };
}

export default function BillingInvoicePreview({
  data,
}: {
  data: BillingPreviewData;
}) {
  const isHourly = data.billingRateTenure === BillingRateTenureEnum.HOURLY;
  const isDaily = data.billingRateTenure === BillingRateTenureEnum.DAILY;
  const tenureUnit = isHourly ? "hourly" : isDaily ? "daily" : "monthly";
  const rateLabel = isHourly
    ? "Rate (Per Hour)"
    : isDaily
      ? "Rate (Per Day)"
      : "Rate (Per Month)";
  const tenureLabel = isHourly ? "Tenure (Hours)" : "Tenure (Days)";

  const rows = (data.lineItems || []).map((item) => {
    const calc = computeLine(item, data.billingRateTenure);
    return {
      quantity: Number(item.quantity ?? 0),
      description: item.description || "—",
      rate: Number(item.rateAmount ?? 0),
      tenure: calc.tenure,
      amount: calc.amount,
    };
  });

  const total = getDecimalNoUptoNPlaces(
    rows.reduce((sum, r) => sum + Number(r.amount || 0), 0),
  );
  const discount = Number(data.discount || 0);
  const net =
    discount > 0
      ? getDecimalNoUptoNPlaces(total - (total * discount) / 100)
      : total;

  const addressLine = [
    data.address,
    data.city,
    data.zipcode ? `- ${data.zipcode}` : "",
    data.state,
    data.country,
  ]
    .filter(Boolean)
    .join(", ")
    .replace(", -", " -");

  const thClass = "border border-slate-400 bg-slate-100 px-2 py-1.5 text-center font-semibold";
  const tdClass = "border border-slate-300 px-2 py-1.5";

  return (
    <div className="min-h-[400px] rounded-lg border border-slate-300 bg-white p-4 text-xs text-slate-900 sm:p-6">
      <div className="mb-1 flex items-center justify-between">
        <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
          Invoice Preview (live)
        </span>
        <span className="rounded border border-amber-400 bg-amber-50 px-2 py-0.5 text-[10px] font-semibold text-amber-800">
          DRAFT PREVIEW
        </span>
      </div>
      <p className="mb-3 text-[11px] text-slate-500">
        Updates as you type. Final PDF is generated on save.
      </p>
      <hr className="mb-4 border-slate-200" />

      <div className="mb-4 text-center">
        <h3 className="text-xl font-bold leading-tight">
          {data.organizationName || "Your Organization"}
        </h3>
        <p className="mt-1 text-slate-700">{addressLine || "Organization address"}</p>
        {(data.primaryContactNo || data.secondaryContactNo) && (
          <p className="text-slate-700">
            Contact: {data.primaryContactNo || "—"}
            {data.secondaryContactNo ? ` | Alt: ${data.secondaryContactNo}` : ""}
          </p>
        )}
        {data.email && <p className="text-slate-700">Email: {data.email}</p>}
        {(data.accountNo || data.ifscCode || data.gstNo) && (
          <p className="mt-1 text-[11px] text-slate-700">
            {data.accountNo ? `Account No.: ${data.accountNo}` : ""}
            {data.accountNo && data.ifscCode ? "  |  " : ""}
            {data.ifscCode ? `IFSC: ${data.ifscCode}` : ""}
            {(data.accountNo || data.ifscCode) && data.gstNo ? "  |  " : ""}
            {data.gstNo ? `GST: ${data.gstNo}` : ""}
          </p>
        )}
      </div>

      <div className="mb-3 flex flex-wrap justify-between gap-2 font-semibold">
        <span>Bill No: {data.billNo || "DRAFT"}</span>
        <span>Date: {data.date}</span>
      </div>

      <div className="mb-3">
        <p className="font-bold">Client Name: {data.clientName || "—"}</p>
        <p className="text-slate-700">Start Date: {formatDisplayDate(data.startDate)}</p>
        <p className="text-slate-700">End Date: {formatDisplayDate(data.endDate)}</p>
      </div>

      <p className="mb-2 text-[11px] italic text-slate-600">
        *All rates and tenure are calculated {tenureUnit}
      </p>

      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-xs">
          <thead>
            <tr>
              {["Quantity", "Description", rateLabel, tenureLabel, "Amount"].map(
                (header) => (
                  <th key={header} className={thClass}>
                    {header}
                  </th>
                ),
              )}
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 ? (
              <tr>
                <td colSpan={5} className={`${tdClass} py-3 text-center text-slate-500`}>
                  No line items yet. Add items to see the preview.
                </td>
              </tr>
            ) : (
              rows.map((row, index) => (
                <tr key={index}>
                  <td className={`${tdClass} text-center`}>{row.quantity}</td>
                  <td className={`${tdClass} text-left`}>{row.description}</td>
                  <td className={`${tdClass} text-right`}>{row.rate}</td>
                  <td className={`${tdClass} text-right`}>{row.tenure}</td>
                  <td className={`${tdClass} text-right`}>{row.amount}</td>
                </tr>
              ))
            )}
            {[
              ["Total", total],
              ["Discount (%)", discount || 0],
              ["Net Total Amount After Discount", net],
            ].map(([label, value]) => (
              <tr key={String(label)} className="bg-slate-50 font-bold">
                <td colSpan={4} className={`${tdClass} text-right`}>
                  {label}
                </td>
                <td className={`${tdClass} text-right`}>{value}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mt-12 flex justify-between gap-4">
        <div className="w-44 text-center">
          <div className="mb-1 border-b border-slate-900" />
          <span className="text-xs">Customer Sign</span>
        </div>
        <div className="w-44 text-center">
          <div className="mb-1 border-b border-slate-900" />
          <span className="text-xs">
            {data.organizationName || "Organization"}
          </span>
        </div>
      </div>
      <p className="mt-6 text-center text-xs font-semibold">
        Thank you for your business!
      </p>
    </div>
  );
}
