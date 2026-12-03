import { useState } from 'react';
import { useRouter } from 'next/router';

/** Form tra mệnh theo năm sinh, đặt đầu trang Mệnh và Phong thủy. */
export default function MenhYearForm() {
  const router = useRouter();
  const [year, setYear] = useState(String(new Date().getFullYear() - 30));
  const [err, setErr] = useState('');
  function submit(e) {
    e.preventDefault();
    const y = parseInt(year, 10);
    if (!y || y < 1900 || y > 2100) { setErr('Nhập năm sinh từ 1900 đến 2100, ví dụ 1995.'); return; }
    router.push(`/${y}-menh-gi`);
  }
  return (
    <form onSubmit={submit} className="mystic-card p-5 flex flex-col sm:flex-row sm:items-end gap-3">
      <label className="flex-1 text-sm text-moon">Năm sinh dương lịch
        <input type="number" inputMode="numeric" min="1900" max="2100" required value={year} onChange={(e) => { setYear(e.target.value); setErr(''); }} className="field mt-1" aria-describedby={err ? 'menh-err' : undefined} />
      </label>
      <button type="submit" className="btn-gold px-6 sm:min-w-[10rem]">Tra mệnh</button>
      {err && <p id="menh-err" role="alert" className="text-sm text-vermilion sm:basis-full">{err}</p>}
    </form>
  );
}
