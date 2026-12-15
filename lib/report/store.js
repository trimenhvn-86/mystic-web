/** Lưu báo cáo, đánh giá chuyên gia và cấu hình sản phẩm. Dùng Redis; nếu chưa cấu hình Redis thì dùng bộ nhớ tạm (chỉ để chạy thử). */
import crypto from 'crypto';
import { redisConfigured, hget, hset, hgetall, hdel } from '../redis';

const mem = (globalThis.__tmMem = globalThis.__tmMem || {});
const store = {
  async get(k, f) { return redisConfigured() ? hget(k, f) : (mem[k] || {})[f] || null; },
  async set(k, f, v) { if (redisConfigured()) return hset(k, f, v); (mem[k] = mem[k] || {})[f] = JSON.parse(JSON.stringify(v)); return 1; },
  async all(k) { return redisConfigured() ? hgetall(k) : { ...(mem[k] || {}) }; },
  async del(k, f) { return redisConfigured() ? hdel(k, f) : delete (mem[k] || {})[f]; }
};
export const REPORTS = 'tm:reports';
export const PRODUCTS = 'tm:report-products';
export const QUEUE = 'tm:report-queue';
export const newReportId = () => 'BC' + crypto.randomBytes(5).toString('hex').toUpperCase();
export const getReport = (id) => store.get(REPORTS, id);
export const saveReport = (r) => store.set(REPORTS, r.id, r);
export async function listReports() {
  return Object.values(await store.all(REPORTS)).sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)));
}
export const getProductConfig = (code) => store.get(PRODUCTS, code);
export const saveProductConfig = (code, v) => store.set(PRODUCTS, code, v);
export const allProductConfig = () => store.all(PRODUCTS);
export const deleteReport = (id) => store.del(REPORTS, id);

/** Hàng đợi nhỏ gồm các báo cáo của khách đang lập: bộ chạy nền chỉ đọc hàng đợi này, không quét toàn bộ báo cáo. */
export const queueAdd = (id) => store.set(QUEUE, id, { id, at: new Date().toISOString() });
export const queueDel = (id) => store.del(QUEUE, id);
export const queueAll = async () => Object.keys(await store.all(QUEUE));
