import type { ICategoryEntity } from "invoice-system-common";
import { describe, expect, it } from "vitest";
import { CategoryFormModel } from "./CategoryFormModel";

describe("CategoryFormModel", () => {
  it("validates required name and max lengths", () => {
    const model = new CategoryFormModel();
    expect(model.validate()).toEqual({ name: "Name is required." });

    model.name = "x".repeat(257);
    expect(model.validate().name).toMatch(/256 characters/);

    model.name = "Furniture";
    model.description = "d".repeat(513);
    expect(model.validate().description).toMatch(/512 characters/);

    model.description = "Desks and chairs";
    expect(model.validate()).toEqual({});
  });

  it("maps to create DTO with trimmed optional description", () => {
    const model = CategoryFormModel.fromEntity({
      id: 4,
      name: "  Office  ",
      description: "   ",
    } as ICategoryEntity);
    expect(model.id).toBe(4);
    expect(model.toCreateDto()).toEqual({
      name: "Office",
      description: undefined,
    });
  });
});
