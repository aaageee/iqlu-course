const rupiah = new Intl.NumberFormat("id-ID", {
  style: "currency",
  currency: "IDR",
  maximumFractionDigits: 0,
});

export function formatRupiah(value) {
  if (typeof value !== "number" || Number.isNaN(value)) return "—";
  return rupiah.format(value).replace(/\s/g, "");
}

export function formatSessions(remaining, quota) {
  if (typeof quota === "number") return `${remaining} / ${quota} sesi`;
  return `${remaining} sesi`;
}
