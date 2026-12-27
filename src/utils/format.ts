export const formatDate = (dateStr: string): string => {
  if (!/^\d{8}$/.test(dateStr)) return dateStr;
  const year = dateStr.slice(0, 4);
  const month = dateStr.slice(4, 6);
  const day = dateStr.slice(6, 8);
  return `${day}-${month}-${year}`;
};
