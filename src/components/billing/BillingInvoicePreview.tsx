import { Box, Chip, Divider, Typography } from "@mui/material";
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
  tenure: BillingRateTenureEnum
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
  // monthly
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

export default function BillingInvoicePreview({ data }: { data: BillingPreviewData }) {
  const isHourly = data.billingRateTenure === BillingRateTenureEnum.HOURLY;
  const isDaily = data.billingRateTenure === BillingRateTenureEnum.DAILY;
  const tenureUnit = isHourly ? "hourly" : isDaily ? "daily" : "monthly";
  const rateLabel = isHourly ? "Rate (Per Hour)" : isDaily ? "Rate (Per Day)" : "Rate (Per Month)";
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

  const total = getDecimalNoUptoNPlaces(rows.reduce((s, r) => s + Number(r.amount || 0), 0));
  const discount = Number(data.discount || 0);
  const net = discount > 0 ? getDecimalNoUptoNPlaces(total - (total * discount) / 100) : total;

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

  return (
    <Box
      sx={{
        border: "1px solid #e0e0e0",
        borderRadius: 2,
        bgcolor: "#fff",
        color: "#000",
        p: { xs: 2, md: 3 },
        fontSize: 13,
        minHeight: 400,
      }}
    >
      <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 1 }}>
        <Typography variant="subtitle2" sx={{ color: "text.secondary", fontWeight: 600 }}>
          Invoice Preview (live)
        </Typography>
        <Chip label="DRAFT PREVIEW" size="small" color="warning" variant="outlined" />
      </Box>
      <Typography variant="caption" sx={{ color: "text.secondary", display: "block", mb: 1.5 }}>
        Updates as you type. Final PDF is generated on save.
      </Typography>
      <Divider sx={{ mb: 2 }} />

      <Box sx={{ textAlign: "center", mb: 2 }}>
        <Typography sx={{ fontSize: 22, fontWeight: 700, lineHeight: 1.2 }}>
          {data.organizationName || "Your Organization"}
        </Typography>
        <Typography sx={{ fontSize: 12, mt: 0.5, color: "#333" }}>
          {addressLine || "Organization address"}
        </Typography>
        {(data.primaryContactNo || data.secondaryContactNo) && (
          <Typography sx={{ fontSize: 12, color: "#333" }}>
            Contact: {data.primaryContactNo || "—"}
            {data.secondaryContactNo ? ` | Alt: ${data.secondaryContactNo}` : ""}
          </Typography>
        )}
        {data.email && <Typography sx={{ fontSize: 12, color: "#333" }}>Email: {data.email}</Typography>}
        {(data.accountNo || data.ifscCode || data.gstNo) && (
          <Typography sx={{ fontSize: 11, color: "#333", mt: 0.5 }}>
            {data.accountNo ? `Account No.: ${data.accountNo}` : ""}
            {data.accountNo && data.ifscCode ? "  |  " : ""}
            {data.ifscCode ? `IFSC: ${data.ifscCode}` : ""}
            {(data.accountNo || data.ifscCode) && data.gstNo ? "  |  " : ""}
            {data.gstNo ? `GST: ${data.gstNo}` : ""}
          </Typography>
        )}
      </Box>

      <Box sx={{ display: "flex", justifyContent: "space-between", mb: 1.5, gap: 2, flexWrap: "wrap" }}>
        <Typography sx={{ fontWeight: 600 }}>Bill No: {data.billNo || "DRAFT"}</Typography>
        <Typography sx={{ fontWeight: 600 }}>Date: {data.date}</Typography>
      </Box>

      <Box sx={{ mb: 1.5 }}>
        <Typography sx={{ fontWeight: 700 }}>Client Name: {data.clientName || "—"}</Typography>
        <Typography sx={{ fontSize: 12 }}>Start Date: {formatDisplayDate(data.startDate)}</Typography>
        <Typography sx={{ fontSize: 12 }}>End Date: {formatDisplayDate(data.endDate)}</Typography>
      </Box>

      <Typography sx={{ fontSize: 11, fontStyle: "italic", mb: 1, color: "#444" }}>
        *All rates and tenure are calculated {tenureUnit}
      </Typography>

      <Box sx={{ overflowX: "auto" }}>
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 12 }}>
          <thead>
            <tr>
              {["Quantity", "Description", rateLabel, tenureLabel, "Amount"].map((h) => (
                <th
                  key={h}
                  style={{
                    border: "1px solid #999",
                    padding: "6px 4px",
                    background: "#f0f0f0",
                    textAlign: "center",
                    fontWeight: 600,
                  }}
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 ? (
              <tr>
                <td
                  colSpan={5}
                  style={{ border: "1px solid #ccc", padding: "14px 8px", textAlign: "center", color: "#777" }}
                >
                  No line items yet. Add items to see the preview.
                </td>
              </tr>
            ) : (
              rows.map((r, idx) => (
                <tr key={idx}>
                  <td style={{ border: "1px solid #ccc", padding: "6px 4px", textAlign: "center" }}>{r.quantity}</td>
                  <td style={{ border: "1px solid #ccc", padding: "6px 4px", textAlign: "left" }}>{r.description}</td>
                  <td style={{ border: "1px solid #ccc", padding: "6px 4px", textAlign: "right" }}>{r.rate}</td>
                  <td style={{ border: "1px solid #ccc", padding: "6px 4px", textAlign: "right" }}>{r.tenure}</td>
                  <td style={{ border: "1px solid #ccc", padding: "6px 4px", textAlign: "right" }}>{r.amount}</td>
                </tr>
              ))
            )}
            <tr style={{ fontWeight: 700, background: "#fafafa" }}>
              <td colSpan={4} style={{ border: "1px solid #999", padding: "6px 4px", textAlign: "right" }}>
                Total
              </td>
              <td style={{ border: "1px solid #999", padding: "6px 4px", textAlign: "right" }}>{total}</td>
            </tr>
            <tr style={{ fontWeight: 700, background: "#fafafa" }}>
              <td colSpan={4} style={{ border: "1px solid #999", padding: "6px 4px", textAlign: "right" }}>
                Discount (%)
              </td>
              <td style={{ border: "1px solid #999", padding: "6px 4px", textAlign: "right" }}>{discount || 0}</td>
            </tr>
            <tr style={{ fontWeight: 700, background: "#fafafa" }}>
              <td colSpan={4} style={{ border: "1px solid #999", padding: "6px 4px", textAlign: "right" }}>
                Net Total Amount After Discount
              </td>
              <td style={{ border: "1px solid #999", padding: "6px 4px", textAlign: "right" }}>{net}</td>
            </tr>
          </tbody>
        </table>
      </Box>

      <Box sx={{ display: "flex", justifyContent: "space-between", mt: 5, gap: 2 }}>
        <Box sx={{ textAlign: "center", width: 180 }}>
          <Divider sx={{ borderColor: "#000", mb: 0.5 }} />
          <Typography sx={{ fontSize: 12 }}>Customer Sign</Typography>
        </Box>
        <Box sx={{ textAlign: "center", width: 180 }}>
          <Divider sx={{ borderColor: "#000", mb: 0.5 }} />
          <Typography sx={{ fontSize: 12 }}>{data.organizationName || "Organization"}</Typography>
        </Box>
      </Box>

      <Typography sx={{ textAlign: "center", mt: 3, fontWeight: 600, fontSize: 12 }}>
        Thank you for your business!
      </Typography>
    </Box>
  );
}
