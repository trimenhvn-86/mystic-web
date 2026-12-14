import Head from 'next/head';
import Link from 'next/link';
import { Check } from 'lucide-react';
import Header from '../components/Header';
import Footer from '../components/Footer';
import Breadcrumb from '../components/Breadcrumb';
import BuyButton from '../components/BuyButton';
import useMe from '../components/useMe';
import { PLANS, REPORT_SKUS, REPORT_SALES_ENABLED, fmtVnd } from '../lib/plans';

const CARDS = [
  { ...PLANS.free, item: null },
  { ...PLANS.plus, item: 'plus', hot: true },
  { ...PLANS.giadinh, item: 'giadinh' }
];

export default function Goi() {
  const [me] = useMe();
  const cur = me && me.plan ? me.plan.id : null;
  return (
    <>
      <Head>
        <title>Các gói sử dụng — TriMenh</title>
        <meta name="description" content="So sánh gói Miễn phí, Plus và Gia đình của TriMenh: số hồ sơ lưu được và số lượt xuất báo cáo mỗi tháng." />
      </Head>
      <Header />
      <main className="max-w-5xl mx-auto px-5 py-10">
        <Breadcrumb current="Các gói" />
        <h1 className="font-display font-bold text-parchment mt-4 mb-2">Các gói sử dụng</h1>
        <p className="text-moon max-w-2xl mb-8">Tra cứu ngày tốt, lịch âm và giờ hoàng đạo luôn miễn phí. Gói trả phí thêm chọn ngày theo tuổi đầy đủ, báo cáo lá số, chỗ lưu hồ sơ cả nhà và email nhắc ngày tốt hằng tháng.</p>

        <section className="mb-12" aria-labelledby="h-bao-cao">
          <h2 id="h-bao-cao" className="font-display font-bold text-parchment mb-1">Báo cáo chuyên sâu</h2>
          <p className="text-moon max-w-2xl mb-5">Mua lẻ từng báo cáo, không cần đăng ký gói. Báo cáo lập theo lá số của bạn, luận giải bằng tiếng Việt và xuất PDF. Gói Miễn phí và Plus vẫn dùng độc lập, quyền lợi của bạn không đổi.</p>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {Object.values(REPORT_SKUS).map((r) => (
              <article key={r.id} className="mystic-card p-5 flex flex-col">
                <h3 className="font-display font-bold text-parchment text-base">{r.name}</h3>
                <p className="mt-2 mb-1"><span className="text-2xl font-bold text-parchment">{fmtVnd(r.price)}</span></p>
                <p className="text-xs text-moon mb-3">Khoảng {r.pages}</p>
                <ul className="space-y-1.5 text-sm text-moon flex-1 mb-4">
                  {r.perks.map((t) => <li key={t} className="flex gap-2"><Check size={14} className="text-jade mt-1 flex-shrink-0" aria-hidden="true" />{t}</li>)}
                </ul>
                {REPORT_SALES_ENABLED || (me && me.reportTester) ? <BuyButton item={r.id} me={me} cls="btn-line" label={REPORT_SALES_ENABLED ? 'Mua báo cáo' : 'Mua thử (tài khoản thử)'} /> : <p className="text-center text-sm font-semibold text-moon py-2 rounded-lg bg-[#F0FAF3]">Sắp mở bán</p>}
              </article>
            ))}
          </div>
          <p className="text-xs text-moon mt-3">Nội dung là luận giải truyền thống mang tính tham khảo, không phải dự báo khoa học và không cam kết kết quả về sức khỏe, tài chính hay nghề nghiệp.</p>
        </section>

        <h2 className="font-display font-bold text-parchment mb-1">Gói tiện ích hằng ngày</h2>
        <p className="text-moon max-w-2xl mb-5">Gói Plus và Gia đình dành cho tra cứu thường xuyên: lưu hồ sơ cả nhà, chọn ngày theo tuổi, báo cáo lá số ngắn và email nhắc ngày tốt. Báo cáo chuyên sâu ở trên dài 30 đến 120 trang và bán riêng, không nằm trong các gói này.</p>
        <div className="grid md:grid-cols-3 gap-5">
          {CARDS.map((p) => (
            <section key={p.id} className={`mystic-card p-6 flex flex-col ${p.hot ? 'ring-2 ring-lich' : ''}`} aria-labelledby={`g-${p.id}`}>
              <h2 id={`g-${p.id}`} className="font-display font-bold text-parchment">{p.name}</h2>
              <p className="mt-2 mb-4"><span className="text-3xl font-bold text-parchment">{p.price ? fmtVnd(p.price) : '0đ'}</span>{p.price ? <span className="text-moon text-sm"> / năm</span> : null}</p>
              <ul className="space-y-2 text-sm text-moon flex-1 mb-5">
                {p.perks.map((t) => <li key={t} className="flex gap-2"><Check size={16} className="text-jade mt-0.5 flex-shrink-0" aria-hidden="true" />{t}</li>)}
              </ul>
              {cur === p.id ? <p className="text-center text-sm font-semibold text-jade py-3">Gói đang dùng của bạn</p>
                : p.item ? <BuyButton item={p.item} me={me} cls={p.hot ? 'btn-gold' : 'btn-line'} />
                : <Link href={me && me.user ? '/tai-khoan' : '/dang-ky-tai-khoan'} className="btn-line px-5 py-3 w-full text-center inline-block">{me && me.user ? 'Xem tài khoản' : 'Tạo tài khoản miễn phí'}</Link>}
            </section>
          ))}
        </div>

        <div className="mt-10 overflow-x-auto">
          <table className="w-full text-sm border border-ink-line bg-white">
            <caption className="sr-only">So sánh hạn mức các gói</caption>
            <thead><tr className="border-b border-ink-line text-left text-parchment"><th className="p-3">Hạn mức</th>{CARDS.map((p) => <th key={p.id} className="p-3">{p.name}</th>)}</tr></thead>
            <tbody className="text-moon">
              <tr className="border-b border-ink-line"><th scope="row" className="p-3 font-normal text-left">Hồ sơ lưu được</th>{CARDS.map((p) => <td key={p.id} className="p-3">{p.profiles}</td>)}</tr>
              <tr className="border-b border-ink-line"><th scope="row" className="p-3 font-normal text-left">Lượt xuất báo cáo mỗi tháng</th>{CARDS.map((p) => <td key={p.id} className="p-3">{p.pdf}</td>)}</tr>
              <tr className="border-b border-ink-line"><th scope="row" className="p-3 font-normal text-left">Chọn ngày theo tuổi</th>{CARDS.map((p) => <td key={p.id} className="p-3">{p.id === 'free' ? '3 ngày, trong 30 ngày tới' : 'Đủ danh sách, tới 180 ngày, ghép hai tuổi'}</td>)}</tr>
              <tr className="border-b border-ink-line"><th scope="row" className="p-3 font-normal text-left">Thần số học chi tiết</th>{CARDS.map((p) => <td key={p.id} className="p-3">{p.id === 'free' ? 'Chỉ số cơ bản' : 'Dự báo 12 tháng, đỉnh cao, thử thách, ghép đôi'}</td>)}</tr>
              <tr className="border-b border-ink-line"><th scope="row" className="p-3 font-normal text-left">Giờ tốt đã lọc theo tuổi</th>{CARDS.map((p) => <td key={p.id} className="p-3">{p.id === 'free' ? 'Không' : 'Có'}</td>)}</tr>
              <tr className="border-b border-ink-line"><th scope="row" className="p-3 font-normal text-left">Trí Mệnh luận giải chi tiết</th>{CARDS.map((p) => <td key={p.id} className="p-3">{p.id === 'free' ? 'Không' : 'Có'}</td>)}</tr>
              <tr><th scope="row" className="p-3 font-normal text-left">Email nhắc ngày tốt hằng tháng</th>{CARDS.map((p) => <td key={p.id} className="p-3">{p.id === 'free' ? 'Không' : 'Có'}</td>)}</tr>
            </tbody>
          </table>
        </div>

        <div className="mt-10 mystic-card p-6">
          <h2 className="font-display font-bold text-parchment mb-1">Bạn tư vấn cho nhiều khách?</h2>
          <p className="text-moon mb-4">Đại lý và cộng tác viên có hạn mức lớn hơn và nhận hoa hồng khi giới thiệu khách.</p>
          <Link href="/dai-ly" className="btn-line px-5 py-3 inline-block">Xem chương trình đại lý</Link>
        </div>
        <p className="text-xs text-moon mt-6">Hoàn tiền trong 14 ngày kể từ ngày mua, liên hệ qua trang Liên hệ. Nội dung chỉ mang tính tham khảo.</p>
      </main>
      <Footer />
    </>
  );
}
