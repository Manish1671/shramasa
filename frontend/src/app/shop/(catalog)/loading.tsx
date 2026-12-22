export default function ShopLoading() {
  return (
    <main
      className="px-6 py-8 sm:px-8 sm:py-10 lg:px-10 lg:py-10"
      aria-label="Loading products"
      aria-busy="true"
    >
      <div className="mx-auto max-w-[80rem]">
        <div className="rounded-3xl bg-honey px-6 py-6 sm:px-10 sm:py-12">
          <div className="h-10 w-72 max-w-full rounded-lg bg-background/60 sm:h-14" />
          <div className="mt-4 h-4 w-full max-w-xl rounded-lg bg-background/60" />
        </div>

        <div className="grid gap-8 pt-4 sm:pt-10 lg:grid-cols-[13rem_1fr] lg:gap-16 lg:pt-12">
          <aside className="hidden lg:block" aria-hidden="true">
            {Array.from({ length: 3 }, (_, index) => (
              <div key={index} className={index > 0 ? "mt-10" : undefined}>
                <div className="h-3 w-20 bg-secondary" />
                <div className="mt-5 space-y-3">
                  {Array.from({ length: 3 }, (_, optionIndex) => (
                    <div
                      key={optionIndex}
                      className="h-4 w-32 bg-secondary/70"
                    />
                  ))}
                </div>
              </div>
            ))}
          </aside>

          <div className="h-11 rounded-full border border-border lg:hidden" />

          <div>
            <div className="mb-6 h-4 w-24 sm:mb-10 bg-secondary/70" />
            <div className="grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-8 xl:grid-cols-3">
              {Array.from({ length: 6 }, (_, index) => (
                <div key={index}>
                  <div className="product-frame product-frame-arch bg-secondary/70" />
                  <div className="mt-5 h-3 w-20 bg-secondary/70" />
                  <div className="mt-3 h-5 w-3/4 bg-secondary" />
                  <div className="mt-5 h-4 w-20 bg-secondary/70" />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
