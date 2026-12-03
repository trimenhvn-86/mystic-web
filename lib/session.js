import { currentUser, activePlan, agentTier } from './users';

/**
 * Quyền của người đang gọi API: { user, plan, paid }. MỌI nơi cần biết "khách này trả phí chưa" chỉ gọi hàm này.
 * Khi chuyển sang hệ thống Laravel, chỉ cần viết lại hàm này (gọi GET /me bằng token trong cookie) và giữ nguyên kết quả trả về.
 */
export async function getAccess(req) {
  try {
    const user = await currentUser(req);
    if (!user) return { user: null, plan: 'free', paid: false };
    const plan = activePlan(user).id;
    return { user, plan, paid: plan !== 'free' || !!agentTier(user) };
  } catch (e) {
    return { user: null, plan: 'free', paid: false };
  }
}
