export function formatNumber(n: number) {
    return new Intl.NumberFormat("ko-KR").format(n);
  }
  
  export function formatDate(iso: string) {
    // "2026-01-02" -> "2026.01.02"
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return iso;
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${y}.${m}.${day}`;
  }
  
  export function formatDuration(sec: number) {
    const s = Math.max(0, Math.floor(sec));
    const hh = Math.floor(s / 3600);
    const mm = Math.floor((s % 3600) / 60);
    const ss = s % 60;
    if (hh > 0)
      return `${hh}:${String(mm).padStart(2, "0")}:${String(ss).padStart(
        2,
        "0"
      )}`;
    return `${mm}:${String(ss).padStart(2, "0")}`;
  }