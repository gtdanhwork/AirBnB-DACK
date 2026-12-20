import Link from "next/link";

interface FooterColumn {
  title: string;
  links: string[];
}

const FOOTER_COLUMNS: FooterColumn[] = [
  {
    title: "GIỚI THIỆU",
    links: [
      "Phương thức hoạt động của Airbnb",
      "Trang tin tức",
      "Nhà đầu tư",
      "Airbnb Plus",
      "Airbnb Luxe",
      "HotelTonight",
      "Airbnb for Work",
      "Nhờ có Host, mọi điều đều có thể",
      "Cơ hội nghề nghiệp",
      "Thư của nhà sáng lập",
    ],
  },
  {
    title: "CỘNG ĐỒNG",
    links: [
      "Sự đa dạng và Cảm giác thân thuộc",
      "Tiện nghi phù hợp cho người khuyết tật",
      "Đối tác liên kết Airbnb",
      "Chỗ ở cho tuyến đầu",
      "Lượt giới thiệu của khách",
      "Airbnb.org",
    ],
  },
  {
    title: "ĐÓN TIẾP KHÁCH",
    links: [
      "Cho thuê nhà",
      "Tổ chức Trải nghiệm trực tuyến",
      "Tổ chức trải nghiệm",
      "Đón tiếp khách có trách nhiệm",
      "Trung tâm tài nguyên",
      "Trung tâm cộng đồng",
    ],
  },
  {
    title: "HỖ TRỢ",
    links: [
      "Biện pháp ứng phó với đại dịch COVID-19 của chúng tôi",
      "Trung tâm trợ giúp",
      "Các tùy chọn hủy",
      "Hỗ trợ khu dân cư",
      "Tin cậy và an toàn",
    ],
  },
];

export default function Footer() {
  return (
    <footer className="border-t border-gray-200 bg-[#f7f7f7] text-neutral-800">
      <div className="mx-auto max-w-7xl px-6 py-12">
        {/* 4 cột liên kết */}
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {FOOTER_COLUMNS.map((col) => (
            <div key={col.title}>
              <h3 className="mb-4 text-xs font-bold uppercase tracking-wider text-neutral-900">
                {col.title}
              </h3>
              <ul className="space-y-3">
                {col.links.map((label) => (
                  <li key={label}>
                    <Link
                      href="#"
                      className="text-sm text-neutral-600 transition hover:text-neutral-900 hover:underline"
                    >
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Thanh bản quyền & ngôn ngữ phía dưới */}
        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-gray-300 pt-6 text-sm text-neutral-700 md:flex-row">
          {/* Trái */}
          <div className="flex flex-wrap items-center justify-center gap-x-2 gap-y-1 md:justify-start">
            <span>© 2021 Airbnb, Inc. All rights reserved</span>
            <span aria-hidden="true">·</span>
            <Link href="#" className="hover:underline">
              Quyền riêng tư
            </Link>
            <span aria-hidden="true">·</span>
            <Link href="#" className="hover:underline">
              Điều khoản
            </Link>
            <span aria-hidden="true">·</span>
            <Link href="#" className="hover:underline">
              Sơ đồ trang web
            </Link>
          </div>

          {/* Phải */}
          <div className="flex flex-wrap items-center gap-6 font-medium text-neutral-900">
            <button
              type="button"
              className="flex cursor-pointer items-center gap-1.5 hover:text-neutral-600"
            >
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                aria-hidden="true"
              >
                <circle cx="12" cy="12" r="10" />
                <line x1="2" y1="12" x2="22" y2="12" />
                <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
              </svg>
              <span className="underline">Tiếng Việt (VN)</span>
            </button>

            <button
              type="button"
              className="flex cursor-pointer items-center gap-1 hover:text-neutral-600"
            >
              <span>$</span>
              <span className="underline">USD</span>
            </button>

            {/* Social icons */}
            <div className="flex items-center gap-4">
              <Link href="#" aria-label="Facebook" className="hover:text-neutral-600">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M14 13.5h2.5l1-4H14v-2c0-1.03 0-2 2-2h1.5V2.14c-.326-.043-1.557-.14-2.857-.14C11.928 2 10 3.657 10 6.7v2.8H7v4h3V22h4v-8.5z" />
                </svg>
              </Link>
              <Link href="#" aria-label="Twitter" className="hover:text-neutral-600">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M22.162 5.656a8.384 8.384 0 0 1-2.402.658A4.196 4.196 0 0 0 21.6 4c-.82.488-1.719.83-2.656 1.015a4.182 4.182 0 0 0-7.126 3.814 11.874 11.874 0 0 1-8.62-4.37 4.168 4.168 0 0 0-.566 2.103c0 1.45.738 2.731 1.86 3.481a4.168 4.168 0 0 1-1.894-.523v.052a4.185 4.185 0 0 0 3.355 4.101 4.21 4.21 0 0 1-1.89.072A4.185 4.185 0 0 0 7.97 16.65a8.394 8.394 0 0 1-6.191 1.732 11.83 11.83 0 0 0 6.41 1.88c7.693 0 11.9-6.373 11.9-11.9 0-.18-.005-.362-.013-.54a8.496 8.496 0 0 0 2.087-2.165z" />
                </svg>
              </Link>
              <Link href="#" aria-label="Instagram" className="hover:text-neutral-600">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
                  <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                  <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
                </svg>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}