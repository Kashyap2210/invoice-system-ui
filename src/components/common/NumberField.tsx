import { TextField, type TextFieldProps } from "@mui/material";

export default function NumberField(
  props: Omit<TextFieldProps, "onChange" | "type"> & {
    onChange: (value: number) => void;
  }
) {
  return (
    <TextField
      {...props}
      type="number"
      onChange={(e) => {
        const input = e.target as HTMLInputElement;
        props.onChange(input.valueAsNumber);
      }}
    />
  );
}
