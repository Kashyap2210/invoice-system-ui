export const AuthType = {
  USER: "USER",
  ORGANIZATION: "ORGANIZATION",
  NONE: "NONE",
} as const;

export type AuthType = (typeof AuthType)[keyof typeof AuthType];
