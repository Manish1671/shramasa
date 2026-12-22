import { StagePanel } from "@/components/commerce/ProductStage";

export default function ProductDetailsLoading() {
  return (
    <main
      className="px-6 pt-4 pb-8 sm:px-8 sm:pb-10 lg:px-10 lg:pt-5"
      aria-label="Loading product"
      aria-busy="true"
    >
      <div className="mx-auto max-w-[80rem]">
        <div className="flex h-[2.35rem] items-center">
          <div className="h-3 w-64 max-w-full bg-secondary" />
        </div>

        <div className="mt-3 grid items-start gap-6 lg:mt-4 lg:grid-cols-[minmax(0,0.88fr)_minmax(0,1fr)] lg:gap-12 xl:gap-16">
          <StagePanel tint="bg-secondary/70">
            <div className="product-frame product-frame-arch rounded-b-none bg-background/60" />
          </StagePanel>

          <div>
            <div className="h-3 w-24 bg-secondary" />
            <div className="mt-4 h-9 w-4/5 bg-secondary" />
            <div className="mt-5 space-y-2.5">
              <div className="h-4 w-full bg-secondary/70" />
              <div className="h-4 w-11/12 bg-secondary/60" />
            </div>
            <div className="mt-6 h-7 w-28 bg-secondary" />
            <div className="mt-8 h-12 w-full bg-secondary" />
            <div className="mt-2.5 h-12 w-full bg-secondary/70" />
          </div>
        </div>
      </div>
    </main>
  );
}
