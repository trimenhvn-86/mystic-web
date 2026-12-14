import Head from 'next/head';
import Link from 'next/link';
import { useState } from 'react';
import { useRouter } from 'next/router';
import { Check } from 'lucide-react';
import Header from '../components/Header';
import Footer from '../components/Footer';
import Breadcrumb from '../components/Breadcrumb';
import BuyButton from '../components/BuyButton';
import useMe from '../components/useMe';
import { AGENT, PACK20, REPORT_SKUS, REPORT_TIERS, REPORT_RATE_BASE, RENEW_RATE, RENEW_MONTHS, REFUND_DAYS, MIN_PAYOUT, REF_DAYS, fmtVnd } from '../lib/plans';

export default function DaiLy() {
  const [me, reload] = useMe();
  const router = useRouter();
  const [err, setErr] = useState('');
  const isAgent = me && me.user && me.user.agent;

  async function join() {
    setErr('');
    const r = await fetch('/api/dai-ly/dang-ky', { method: 'POST' });
    if (r.ok) { router.push('/tai-khoan?tab=dai-ly'); } else setErr((await r.json()).error || 'Không đăng ký được.');
  }
  const joinBtn = !me ? null : isAgent
    ? <Link href="/tai-khoan?tab=dai-ly" className="btn-gold px-5 py-3 w-full text-center inline-block">Vào trang đại lý</Link>
    : me.user ? <button onClick={join} className="btn-gold px-5 py-3 w-full">Đăng ký cộng tác viên</button>
    : <Link href="/dang-ky-tai-khoan?dai-ly=1&next=/tai-khoan%3Ftab%3Ddai-ly" className="btn-gold px-5 py-3 w-full text-center inline-block">Đăng ký cộng tác viên</Link>;

  return (
    <>
      <Head>
        <title>Chương trình đại lý và cộng tác viên — TriMenh</title>
        <meta name="description" content="Giới thiệu TriMenh cho khách của bạn và nhận hoa hồng 30–40% mỗi đơn. Dành cho tư vấn viên, đại lý bảo hiểm và người làm nội dung." />
      </Head>
      <Header />
      <main className="max-w-5xl mx-auto px-5 py-10">
        <Breadcrumb current="Đại lý" />
        <h1 className="font-display font-bold text-parchment mt-4 mb-2">Đại lý và cộng tác viên</h1>
        <p className="text-moon max-w-2xl mb-8">Bạn tư vấn cho nhiều gia đình mỗi tháng. Gửi họ một liên kết riêng, khách dùng TriMenh để chọn ngày và xem tuổi, bạn nhận hoa hồng cho mỗi đơn.</p>

        <div className="grid md:grid-cols-2 gap-5">
          {[AGENT.ctv, AGENT.pro].map((t) => (
            <section key={t.id} className={`mystic-card p-6 flex flex-col ${t.id === 'pro' ? 'ring-2 ring-lich' : ''}`}>
              <h2 className="font-display font-bold text-parchment">{t.name}</h2>
              <p className="mt-2 mb-4"><span className="text-3xl font-bold text-parchment">{t.price ? fmtVnd(t.price) : '0đ'}</span>{t.price ? <span className="text-moon text-sm"> / năm</span> : null}</p>
              <ul className="space-y-2 text-sm text-moon flex-1 mb-5">
                {t.perks.map((x) => <li key={x} className="flex gap-2"><Check size={16} className="text-jade mt-0.5 flex-shrink-0" aria-hidden="true" />{x}</li>)}
              </ul>
              {t.id === 'ctv' ? joinBtn : (me && me.agentTier === 'pro' ? <p className="text-center text-sm font-semibold text-jade py-3">Bạn đang là đại lý Pro</p> : <BuyButton item="dailypro" me={me} label="Nâng lên Đại lý Pro" cls="btn-line" />)}
            </section>
          ))}
        </div>
        {err && <p role="alert" className="text-sm text-lich mt-3">{err}</p>}

        <section className="mystic-card p-6 mt-5">
          <h2 className="font-display font-bold text-parchment mb-1">{PACK20.name}</h2>
          <p className="text-moon mb-1">{fmtVnd(PACK20.price)} cho {PACK20.credits} lượt xuất báo cáo, tức {fmtVnd(PACK20.price / PACK20.credits)} mỗi lượt. Phù hợp khi bạn tặng báo cáo cho khách. Lượt này cộng thêm vào hạn mức tháng và không mất khi hết tháng.</p>
          <div className="max-w-xs mt-4">{isAgent ? <BuyButton item="pack20" me={me} label="Mua gói 20 lượt" cls="btn-line" /> : <p className="text-sm text-moon">Đăng ký cộng tác viên trước để mua gói này.</p>}</div>
        </section>

        <section className="mt-10 mystic-card p-6">
          <h2 className="font-display font-bold text-parchment mb-1">Hoa hồng báo cáo chuyên sâu (sắp áp dụng)</h2>
          <p className="text-moon mb-4">Khi báo cáo chuyên sâu mở bán, đại lý nhận {Math.round(REPORT_RATE_BASE * 100)}% trên giá bán mỗi đơn, cộng thưởng theo doanh thu thực thu trong tháng. Mức cụ thể có thể điều chỉnh trước khi áp dụng.</p>
          <div className="overflow-x-auto mb-4"><table className="w-full text-sm min-w-[420px]"><thead><tr className="text-left text-parchment border-b border-ink-line"><th className="py-2 pr-3">Báo cáo</th><th className="py-2 pr-3">Giá bán</th><th className="py-2">Hoa hồng cơ bản</th></tr></thead><tbody className="text-moon">
            {Object.values(REPORT_SKUS).map((r) => <tr key={r.id} className="border-b border-ink-line"><td className="py-2 pr-3">{r.name}</td><td className="py-2 pr-3">{fmtVnd(r.price)}</td><td className="py-2">{fmtVnd(r.commission)}</td></tr>)}
          </tbody></table></div>
          <div className="overflow-x-auto"><table className="w-full text-sm min-w-[420px]"><thead><tr className="text-left text-parchment border-b border-ink-line"><th className="py-2 pr-3">Doanh thu cá nhân trong tháng</th><th className="py-2 pr-3">Thưởng thêm</th><th className="py-2">Tổng hoa hồng</th></tr></thead><tbody className="text-moon">
            {REPORT_TIERS.map((t) => <tr key={t.label} className="border-b border-ink-line"><td className="py-2 pr-3">{t.label}</td><td className="py-2 pr-3">{Math.round(t.bonus * 100)}%</td><td className="py-2">{Math.round((REPORT_RATE_BASE + t.bonus) * 100)}%</td></tr>)}
          </tbody></table></div>
          <p className="text-xs text-moon mt-3">Tính trên doanh thu thực thu sau hoàn tiền và giảm giá. Hoa hồng gói Plus và Gia đình ở mục dưới vẫn giữ nguyên.</p>
        </section>

        <section className="mt-10">
          <h2 className="font-display font-bold text-parchment mb-4">Quy tắc hoa hồng</h2>
          <ul className="space-y-2 text-moon list-disc pl-5">
            <li>Hoa hồng tính trên giá bán từng đơn gói Plus và Gia đình: {Math.round(AGENT.ctv.rate * 100)}% cho mọi đại lý, lên {Math.round(AGENT.pro.rateTop * 100)}% cho Đại lý Pro sau {AGENT.pro.topAfter} đơn đã thanh toán.</li>
            <li>Khi khách gia hạn, bạn nhận {Math.round(RENEW_RATE * 100)}% trong {RENEW_MONTHS} tháng đầu kể từ lần mua đầu tiên.</li>
            <li>Khách bấm liên kết của bạn và đăng ký trong vòng {REF_DAYS} ngày thì được tính cho bạn (người bấm liên kết sau cùng).</li>
            <li>Chỉ trả hoa hồng một cấp. Không có hoa hồng khi mời người khác làm đại lý. Không tự giới thiệu chính mình.</li>
            <li>Hoa hồng được chi sau {REFUND_DAYS} ngày kể từ khi khách thanh toán, vào ngày 10 hằng tháng, khi đạt tối thiểu {fmtVnd(MIN_PAYOUT)}.</li>
            <li>Không dùng nội dung gây hiểu nhầm. TriMenh là công cụ tham khảo, không cam kết kết quả và không thay thế tư vấn bảo hiểm hay tài chính.</li>
          </ul>
        </section>
      </main>
      <Footer />
    </>
  );
}
