import { convertSolar2Lunar, getCanChiNam, getCanChiNgay } from './lunar';
import { buildLichThangData } from './monthlyContentData';
import { SITE, link } from './emailToken';
import { wrap, textToHtml, textOnly } from './emailTemplates';
import { sendMail } from './mailer';
import { allUsers, activePlan } from './users';

const HOP = { Tý: 'Sửu', Sửu: 'Tý', Dần: 'Hợi', Hợi: 'Dần', Mão: 'Tuất', Tuất: 'Mão', Thìn: 'Dậu', Dậu: 'Thìn', Tỵ: 'Thân', Thân: 'Tỵ', Ngọ: 'Mùi', Mùi: 'Ngọ' };
const XUNG = { Tý: 'Ngọ', Ngọ: 'Tý', Sửu: 'Mùi', Mùi: 'Sửu', Dần: 'Thân', Thân: 'Dần', Mão: 'Dậu', Dậu: 'Mão', Thìn: 'Tuất', Tuất: 'Thìn', Tỵ: 'Hợi', Hợi: 'Tỵ' };

const lastWord = (s) => String(s).trim().split(/\s+/).pop();
export const chiNamSinh = (p) => lastWord(getCanChiNam(convertSolar2Lunar(p.dd, p.mm, p.yyyy).year));

/** Soạn email nhắc ngày tốt tháng mm/yyyy cho một người dùng, theo từng hồ sơ đã lưu (lục hợp, lục xung của chi năm sinh). */
export function buildReminder(user, mm, yyyy) {
  const data = buildLichThangData(mm, yyyy);
  const total = new Date(yyyy, mm, 0).getDate();
  const dayChi = [];
  for (let d = 1; d <= total; d++) dayChi.push({ d, chi: lastWord(getCanChiNgay(d, mm, yyyy)) });
  const best = (data.ngayDepNhatThang || []).slice(0, 5);
  const fmt = (arr) => arr.map((x) => `${x.d}/${mm}`).join(', ');

  const sections = (user.profiles || []).slice(0, 10).map((p) => {
    const chi = chiNamSinh(p);
    const hop = dayChi.filter((x) => x.chi === HOP[chi]);
    const xung = dayChi.filter((x) => x.chi === XUNG[chi]);
    const bestOk = best.filter((b) => !xung.some((x) => x.d === b.dd)).map((b) => `${b.thu || ''} ${b.dd}/${mm}`.trim());
    return `## ${p.name} (tuổi ${chi})\n\n- Ngày hợp tuổi (ngày ${HOP[chi]}): ${hop.length ? fmt(hop) : 'không có'}\n- Ngày xung tuổi (ngày ${XUNG[chi]}), nhiều nhà tránh việc lớn: ${xung.length ? fmt(xung) : 'không có'}\n- Ngày đẹp của tháng, không trùng ngày xung tuổi này: ${bestOk.length ? bestOk.join(', ') : 'không có trong danh sách ngày đẹp nhất'}`;
  });

  const unsub = link('nhac-huy', user.email);
  const subject = `Nhắc ngày tốt tháng ${mm}/${yyyy} theo hồ sơ của bạn`;
  const body = `Chào ${user.name},

Đây là gợi ý ngày cho tháng ${mm}/${yyyy} theo từng hồ sơ bạn đã lưu. Ngày hợp và ngày xung tính theo địa chi của ngày so với địa chi năm sinh âm lịch, là quan niệm dân gian dùng để tham khảo.

${sections.join('\n\n')}

## Xem chi tiết

Chọn ngày cho việc cụ thể: [xem ngày tốt](${SITE()}/xem-ngay-tot). Xuất báo cáo lá số: [vào tài khoản](${SITE()}/tai-khoan?tab=ho-so).

Chúc bạn một tháng thuận lợi.`;
  return { subject, body, unsub };
}

export async function sendReminder(user, mm, yyyy) {
  const { subject, body, unsub } = buildReminder(user, mm, yyyy);
  await sendMail({
    to: user.email, subject,
    html: wrap({ bodyHtml: textToHtml(body), unsubscribeUrl: unsub, preheader: 'Ngày hợp và ngày xung tuổi trong tháng' }),
    text: `${textOnly(body)}\n\nTắt email nhắc: ${unsub}`, unsubscribeUrl: unsub
  });
}

/** Người dùng gói trả phí còn hạn, có hồ sơ và chưa tắt nhắc. */
export async function reminderRecipients() {
  return (await allUsers()).filter((u) => !u.blocked && u.remind !== false && activePlan(u).id !== 'free' && (u.profiles || []).length > 0).sort((a, b) => a.email.localeCompare(b.email));
}
