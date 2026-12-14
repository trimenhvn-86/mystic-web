/** Lưu báo cáo, đánh giá chuyên gia và cấu hình sản phẩm. Dùng Redis; nếu chưa cấu hình Redis thì dùng bộ nhớ tạm (chỉ để chạy thử). */
import crypto from 'crypto';
import { redisConfigured, hget, hset, hgetall, hdel } from '../redis';

const mem = {};
const store = {
  async get(k, f) { return redisConfigured() ? hget(k, f) : (mem[k] || {})[f] || null; },
  async set(k, f, v) { if (redisConfigured()) return hset(k, f, v); (mem[k] = mem[k] || {})[f] = JSON.parse(JSON.stringify(v)); return 1; },
  async all(k) { return redisConfigured() ? hgetall(k) : { ...(mem[k] || {}) }; },
  async del(k, f) { return redisConfigured() ? hdel(k, f) : delete (mem[k] || {})[f]; }
};
export const REPORTS = 'tm:reports';
export const PRODUCTS = 'tm:report-products';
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
