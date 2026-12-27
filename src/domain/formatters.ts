export function formatINR(valCr: number): string {
  if (valCr >= 1000) {
    return `₹${(valCr / 1000).toFixed(2)}k Cr`;
  }
  return `₹${valCr.toLocaleString('en-IN')} Cr`;
}

export function formatLakhs(lakhs: number): string {
  return `₹${lakhs.toLocaleString('en-IN', { maximumFractionDigits: 2 })} Lakhs`;
}

export function formatIndianNumber(num: number): string {
  return num.toLocaleString('en-IN');
}

export function formatDateIndian(dateStr: string): string {
  try {
    const d = new Date(dateStr);
    return d.toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  } catch {
    return dateStr;
  }
}
