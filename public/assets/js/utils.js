export function fmtDate(ts){ if(!ts) return ''; const d = ts.toDate ? ts.toDate() : new Date(ts); return d.toLocaleString(); }
export function toCSV(rows){ if(!rows||!rows.length) return ''; const keys=Object.keys(rows[0]); const lines=[keys.join(',')]; for(const r of rows) lines.push(keys.map(k=>JSON.stringify(r[k]??'')).join(',')); return lines.join('\n'); }
