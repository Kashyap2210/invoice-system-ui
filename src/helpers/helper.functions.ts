// export function formatDateYYYYMMDD(dateString: string): string {
//   if (!dateString) return "";
//   return dateString.replace(/-/g, "");
// }

// export function getDaysInMonthFromYYYYMMDD(dateString: string): number {
//   if (!/^\d{8}$/.test(dateString)) {
//     throw new Error("Invalid date format. Expected YYYYMMDD.");
//   }

//   const year = Number(dateString.slice(0, 4));
//   const month = Number(dateString.slice(4, 6));

//   return new Date(year, month, 0).getDate();
// }

// export function getDaysBetween(start: string, end: string): number {
//   const s = new Date(
//     Number(start.slice(0, 4)),
//     Number(start.slice(4, 6)) - 1,
//     Number(start.slice(6, 8))
//   );
//   const e = new Date(
//     Number(end.slice(0, 4)),
//     Number(end.slice(4, 6)) - 1,
//     Number(end.slice(6, 8))
//   );

//   const diff = (e.getTime() - s.getTime()) / (1000 * 60 * 60 * 24);
//   return diff + 1;
// }
