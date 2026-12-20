interface CategoryItem {
  id: number;
  title: string;
  image: string;
}

const CATEGORIES: CategoryItem[] = [
  {
    id: 1,
    title: "Toàn bộ nhà",
    image: "/all-home.jpg",
  },
  {
    id: 2,
    title: "Chỗ ở độc đáo",
    image: "/accommodation.jpg",
  },
  {
    id: 3,
    title: "Trang trại và thiên nhiên",
    image: "/nature.jpg",
  },
  {
    id: 4,
    title: "Cho phép mang theo thú cưng",
    image: "/pet.jpg",
  },
];

export default function LiveAnywhere() {
  return (
    <section className="bg-white pb-16 pt-4 text-neutral-900">
      <div className="mx-auto max-w-7xl px-6">
        <h2 className="mb-6 text-2xl font-bold tracking-tight md:text-3xl">
          Ở bất cứ đâu
        </h2>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {CATEGORIES.map((item) => (
            <div key={item.id} className="group">
              <div className="aspect-square w-full overflow-hidden rounded-xl bg-gray-200">
                {item.image ? (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img
                    src={item.image}
                    alt={item.title}
                    className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-sm text-neutral-400">
                    Chưa có ảnh
                  </div>
                )}
              </div>
              <h3 className="mt-3 text-base font-semibold text-neutral-900 group-hover:text-neutral-700">
                {item.title}
              </h3>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}