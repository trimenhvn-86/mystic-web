import crypto from 'crypto';
import { hget, hset, hgetall } from './redis';
import { getUser, saveUser, newCode, CODES, normEmail } from './users';
import { ITEMS, REPORT_ITEMS, isReportTester, AGENT, RENEW_RATE, RENEW_MONTHS } from './plans';

export const ORDERS = 'tm:orders';
const DAY = 86400000;
const ALPHA = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

export const salesOpen = () => process.env.SALES_OPEN === 'true';
export const bankInfo = () => ({
  bank: process.env.BANK_NAME || '', account: process.env.BANK_ACCOUNT || '', owner: process.env.BANK_OWNER || ''
});

export async function createOrder(user, itemId) {
  const item = ITEMS[itemId] || (isReportTester(user.email) ? REPORT_ITEMS[itemId] : null);
  if (!item) throw new Error('Gói không tồn tại.');
  if (item.kind === 'pack' && !(user.agent && user.agent.status !== 'blocked')) throw new Error('Gói này chỉ dành cho đại lý. Hãy đăng ký đại lý trước.');
  let id;
  do { id = 'TM' + Array.from(crypto.randomBytes(6)).map((b) => ALPHA[b % ALPHA.length]).join(''); } while (await hget(ORDERS, id));
  const order = { id, email: user.email, item: item.id, name: item.name, amount: item.price, status: 'pending', createdAt: new Date().toISOString(), ...(item.kind === 'report' ? { test: !ITEMS[itemId] } : {}) };
  await hset(ORDERS, id, order);
  return order;
}
export const getOrder = (id) => hget(ORDERS, id);
export async function allOrders() {
  return Object.values(await hgetall(ORDERS)).sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)));
}

const extend = (from, days) => new Date(Math.max(Date.now(), from ? new Date(from).getTime() : 0) + days * DAY).toISOString();

/** Xác nhận đã thanh toán: kích hoạt gói và ghi hoa hồng. Gọi lại nhiều lần không bị cộng trùng. */
export async function markPaid(id, by = 'admin') {
  const order = await getOrder(id);
  if (!order) throw new Error('Không thấy đơn.');
  if (order.status === 'paid') return order;
  if (order.status === 'cancelled') throw new Error('Đơn đã hủy.');
  const buyer = await getUser(order.email);
  if (!buyer) throw new Error('Không thấy người mua.');
  const item = ITEMS[order.item] || REPORT_ITEMS[order.item];
  if (!item) throw new Error('Gói của đơn không còn tồn tại.');
  const now = new Date().toISOString();

  if (item.kind === 'plan') {
    const same = buyer.plan === item.plan; // đổi sang gói khác thì tính lại từ hôm nay
    buyer.plan = item.plan;
    buyer.planExpires = extend(same ? buyer.planExpires : null, 365);
  } else if (item.kind === 'agentpro') {
    if (!buyer.agent) buyer.agent = { tier: 'ctv', code: await newCode(), status: 'active', paidCount: 0, createdAt: now };
    buyer.agent.tier = 'pro';
    buyer.agent.proExpires = extend(buyer.agent.proExpires, 365);
    await hset(CODES, buyer.agent.code, buyer.email);
  } else if (item.kind === 'pack') {
    buyer.credits = (buyer.credits || 0) + item.credits;
  } // kind 'report': không đổi gói, không hoa hồng; báo cáo được tạo và phát hành thủ công tại /admin/bao-cao

  // Hoa hồng: chỉ cho gói người dùng, chỉ một cấp, không cho tự giới thiệu
  let commission = 0, rate = 0, agentEmail = null;
  if (item.kind === 'plan' && buyer.refBy) {
    const owner = await hget(CODES, buyer.refBy);
    const agent = owner && normEmail(owner) !== buyer.email ? await getUser(owner) : null;
    if (agent && agent.agent && agent.agent.status !== 'blocked') {
      const first = !buyer.firstPaidAt;
      if (first) {
        const pro = agent.agent.tier === 'pro' && agent.agent.proExpires && new Date(agent.agent.proExpires) > new Date();
        rate = pro && (agent.agent.paidCount || 0) >= AGENT.pro.topAfter ? AGENT.pro.rateTop : AGENT.ctv.rate;
        agent.agent.paidCount = (agent.agent.paidCount || 0) + 1;
        await saveUser(agent);
      } else if (Date.now() - new Date(buyer.firstPaidAt).getTime() < RENEW_MONTHS * 30.4 * DAY) {
        rate = RENEW_RATE;
      }
      commission = Math.round(order.amount * rate);
      agentEmail = agent.email;
    }
  }
  if (!buyer.firstPaidAt) buyer.firstPaidAt = now;
  await saveUser(buyer);

  Object.assign(order, { status: 'paid', paidAt: now, paidBy: by, commission, rate, agentEmail, commissionPaid: false });
  await hset(ORDERS, id, order);
  return order;
}

export async function cancelOrder(id) {
  const order = await getOrder(id);
  if (!order) throw new Error('Không thấy đơn.');
  if (order.status === 'paid') throw new Error('Đơn đã thanh toán, không hủy được. Dùng hoàn tiền thủ công và chỉnh gói của người dùng.');
  order.status = 'cancelled';
  await hset(ORDERS, id, order);
  return order;
}
