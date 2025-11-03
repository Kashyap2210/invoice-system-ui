export function getWebBaseUrl(): string {
  const webBaseUrl =
    import.meta.env.VITE_BASE_URL || import.meta.env.VITE_BASE_URL_LOCAL;

  if (!webBaseUrl) {
    throw new Error("Environment variable VITE_BASE_URL_LOCAL is not defined");
  }

  return webBaseUrl;
}
