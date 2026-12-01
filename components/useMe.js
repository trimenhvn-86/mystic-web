import { useCallback, useEffect, useState } from 'react';

/** Lấy tình trạng đăng nhập, gói và hạn mức từ /api/auth/me. */
export default function useMe() {
  const [me, setMe] = useState(undefined); // undefined = đang tải
  const reload = useCallback(async () => {
    try { setMe(await (await fetch('/api/auth/me')).json()); } catch { setMe({ user: null }); }
  }, []);
  useEffect(() => { reload(); }, [reload]);
  return [me, reload];
}

export const inputCls = 'w-full bg-white border border-ink-line rounded-md px-3 py-2.5 text-parchment focus:border-lich';
