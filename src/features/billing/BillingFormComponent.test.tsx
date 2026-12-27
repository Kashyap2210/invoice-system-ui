import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import {
  BillingRateTenureEnum,
  EntityFilterDataHelper,
  EntityList,
  type IBillingEntity,
  type IClientEntity,
  type IInventoryEntity,
  type IRateEntity,
} from "invoice-system-common";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { AuthProvider } from "../../auth/auth-context";
import BillingFormComponent from "./BillingFormComponent";
import { BillingService } from "./BillingService";

const updateSpy = vi.spyOn(BillingService, "update");

function buildFixture() {
  const helper = new EntityFilterDataHelper({
    [EntityList.CLIENT]: [
      { id: 3, name: "Acme", organizationId: 1 } as unknown as IClientEntity,
    ],
    [EntityList.INVENTORY]: [
      {
        id: 5,
        name: "Desk",
        organizationId: 1,
        categoryId: 2,
      } as unknown as IInventoryEntity,
    ],
    [EntityList.RATE]: [
      {
        id: 9,
        inventoryId: 5,
        rate: 100,
        organizationId: 1,
      } as unknown as IRateEntity,
    ],
    [EntityList.BILLING]: [
      {
        id: 11,
        clientId: 3,
        organizationId: 1,
        startDate: "20260101",
        endDate: "20260131",
        billingRateTenure: BillingRateTenureEnum.MONTHLY,
      } as unknown as IBillingEntity,
    ],
    [EntityList.BILLING_LINE_ITEM]: [],
  });
  return {
    helper,
    billing: helper.getEntityFromList(EntityList.BILLING)[0],
  };
}

describe("BillingFormComponent validation", () => {
  beforeEach(() => {
    localStorage.clear();
    updateSpy.mockReset();
  });

  it("shows errors when an empty line item is added and Update is clicked", async () => {
    const { helper, billing } = buildFixture();

    render(
      <AuthProvider>
        <BillingFormComponent
          open
          editing={billing}
          entityFilterDataHelper={helper}
          onClose={() => {}}
          onSuccess={() => {}}
        />
      </AuthProvider>,
    );

    fireEvent.click(screen.getByRole("button", { name: "+ Add Line Item" }));
    fireEvent.click(screen.getByRole("button", { name: "Update" }));

    await waitFor(() => {
      expect(
        screen.getByText("Please fix the following errors before saving:"),
      ).toBeInTheDocument();
    });
    expect(
      screen.getAllByText("Select an inventory item.").length,
    ).toBeGreaterThan(0);
    expect(updateSpy).not.toHaveBeenCalled();
  });
});
