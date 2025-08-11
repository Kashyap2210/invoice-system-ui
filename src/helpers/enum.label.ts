// utils/enumUtils.ts
export function enumToOptions<T extends Record<string, string | number>>(
  enumObj: T
): { label: string; value: T[keyof T] }[] {
  return (Object.values(enumObj) as T[keyof T][]).map((val) => ({
    label: String(val),
    value: val,
  }));
}
