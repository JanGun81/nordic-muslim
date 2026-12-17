"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useSearchParams } from "next/navigation";
import type { OccasionDto, OccasionsResponse, ProductDto, ProductsResponse } from "@/lib/api-contract/types";
import { DEMO_OCCASIONS } from "@/lib/demo-occasions";
import { DEMO_PRODUCTS } from "@/lib/demo-products";
import { useCart } from "@/lib/cart-context";
import { variantImageUrl, variantPriceCents } from "@/lib/product-variant";
import {
  EMPTY_WIZARD_SELECTION,
  autoFillSelection,
  occasionsToWizardOptions,
  resolveWizardCatalog,
  selectDimension,
  selectOccasion,
  selectProduct,
  wizardView,
  type WizardSelection,
} from "@/lib/wizard";
import { OccasionPattern } from "@/components/OccasionPattern";
import { ImageZoomStage } from "@/components/ImageZoomStage";

function formatPrice(cents: number) {
  return new Intl.NumberFormat("sv-SE", {
    style: "currency",
    currency: "SEK",
  }).format(cents / 100);
}

const choiceClass =
  "rounded-xl border-2 px-4 py-3 text-left text-sm font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-50";

function ZoomableImage({
  src,
  label,
  className,
}: {
  src: string | null;
  label: string;
  className?: string;
}) {
  const [open, setOpen] = useState(false);
  if (!src) return null;
  return (
    <>
      <button
        type="button"
        className={`relative cursor-zoom-in overflow-hidden rounded-xl bg-warm-50 ${className ?? ""}`}
        onClick={(event) => {
          event.stopPropagation();
          setOpen(true);
        }}
        aria-label={`Förstora ${label}`}
      >
        <Image src={src} alt={label} fill className="object-contain p-1" unoptimized />
      </button>
      {open ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3">
          <button
            type="button"
            className="absolute inset-0 bg-black/70"
            aria-label="Stäng förstoring"
            onClick={(event) => {
              event.stopPropagation();
              setOpen(false);
            }}
          />
          <div
            role="dialog"
            aria-modal="true"
            aria-label={label}
            className="nm-panel relative z-10 w-full max-w-3xl rounded-2xl p-4 shadow-soft"
            onClick={(event) => event.stopPropagation()}
          >
            <p className="mb-2 pr-10 text-sm font-semibold">{label}</p>
            <button
              type="button"
              className="absolute right-3 top-3 inline-flex h-9 w-9 items-center justify-center rounded-full border border-[rgba(201,171,110,0.35)]"
              aria-label="Stäng förstoring"
              onClick={() => setOpen(false)}
            >
              ×
            </button>
            <ImageZoomStage src={src} alt={label} />
          </div>
        </div>
      ) : null}
    </>
  );
}

export function OrderWizard() {
  const searchParams = useSearchParams();
  const forceEmpty = searchParams.get("tomt") === "1";
  const { addItem } = useCart();
  const [products, setProducts] = useState<ProductDto[]>([]);
  const [occasions, setOccasions] = useState<OccasionDto[]>(DEMO_OCCASIONS);
  const [loading, setLoading] = useState(!forceEmpty);
  const [selection, setSelection] = useState<WizardSelection>(EMPTY_WIZARD_SELECTION);
  const [added, setAdded] = useState(false);

  useEffect(() => {
    if (forceEmpty) {
      setProducts([]);
      setLoading(false);
      return;
    }
    const signal = AbortSignal.timeout(4000);
    Promise.all([
      fetch("/api/products", { signal }).then((res) => (res.ok ? res.json() : Promise.reject(res))),
      fetch("/api/occasions", { signal }).then((res) => (res.ok ? res.json() : Promise.reject(res))),
    ])
      .then(([productData, occasionData]: [ProductsResponse, OccasionsResponse]) => {
        setProducts(resolveWizardCatalog(productData.products, DEMO_PRODUCTS));
        if (occasionData.occasions?.length) {
          setOccasions(occasionData.occasions);
        }
      })
      .catch(() => {
        setProducts(DEMO_PRODUCTS);
        setOccasions(DEMO_OCCASIONS);
      })
      .finally(() => setLoading(false));
  }, [forceEmpty]);

  const occasionOptionsList = useMemo(() => occasionsToWizardOptions(occasions), [occasions]);
  const view = useMemo(
    () => wizardView(products, selection, occasionOptionsList),
    [products, selection, occasionOptionsList],
  );

  const apply = (next: WizardSelection) => {
    setAdded(false);
    setSelection(autoFillSelection(products, next));
  };

  const handleAdd = () => {
    if (view.type !== "add") return;
    addItem(view.line.product, 1, view.line.variant?.id ?? null);
    setSelection(EMPTY_WIZARD_SELECTION);
    setAdded(true);
  };

  if (loading) {
    return <div className="h-48 animate-pulse rounded-2xl bg-warm-100" />;
  }

  if (view.type === "empty") {
    return (
      <div className="mx-auto max-w-lg text-center">
        <p className="mb-6 text-lg text-ink">Väntar på fler produkter</p>
        <Link href="/" className="nm-btn inline-flex rounded-lg px-5 py-2.5 text-sm font-medium">
          Tillbaka
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-xl">
      <p className="mb-6 text-sm text-ink-muted">
        Välj tillfälle och sedan de val som finns i sortimentet. När allt är valt lägger du plagget i
        varukorgen och kan börja om.
      </p>

      {added && (
        <p className="mb-4 rounded-lg border border-warm-200 bg-warm-50 px-3 py-2 text-sm text-ink" role="status">
          Tillagd i varukorgen.{" "}
          <Link href="/kassa" className="underline">
            Till kassan
          </Link>
        </p>
      )}

      {view.type === "occasion" && (
        <section>
          <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-earth">Tillfälle</h2>
          <div className="grid grid-cols-2 gap-3">
            {view.options.map((option) => (
              <button
                key={option.id}
                type="button"
                disabled={!option.available}
                onClick={() => apply(selectOccasion(selection, option.id))}
                className={`relative min-h-[13rem] overflow-hidden rounded-2xl border-2 px-3 pb-3 pt-3 text-left transition-colors disabled:cursor-not-allowed ${
                  option.available ? "border-warm-200 hover:border-warm-300" : "border-warm-100"
                }`}
              >
                <OccasionPattern occasionId={option.id} />
                <span
                  aria-hidden
                  className="pointer-events-none absolute bottom-[8%] left-1/2 z-[1] h-2.5 w-[50%] -translate-x-1/2 rounded-[100%] bg-black/25 blur-[2px]"
                />
                {option.imageUrl ? (
                  <Image
                    src={option.imageUrl}
                    alt=""
                    fill
                    className="z-[2] object-contain object-bottom"
                    sizes="(max-width: 768px) 50vw, 280px"
                    unoptimized
                  />
                ) : null}
                <span
                  className={`relative z-10 block text-base font-semibold ${
                    option.id === "festligt" || option.id === "natt" || option.id === "bon"
                      ? "text-white"
                      : "text-ink"
                  }`}
                >
                  {option.label}
                </span>
                {!option.available && (
                  <span className="relative z-10 mt-0.5 block text-xs font-medium text-white">
                    Kommer snart
                  </span>
                )}
              </button>
            ))}
          </div>
        </section>
      )}

      {view.type === "product" && (
        <section>
          <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-earth">Plagg</h2>
          <div className="flex flex-col gap-3">
            {view.options.map((item) => {
              const preview = variantImageUrl(item, item.variants?.[0] ?? null);
              return (
                <div
                  key={item.id}
                  className={`${choiceClass} flex items-center gap-3 border-warm-200 bg-white`}
                >
                  <ZoomableImage
                    src={preview}
                    label={item.name}
                    className="h-24 w-20 shrink-0"
                  />
                  <button
                    type="button"
                    onClick={() => apply(selectProduct(selection, item.id))}
                    className="min-w-0 flex-1 rounded-lg py-2 text-left hover:text-earth-dark"
                  >
                    {item.name}
                  </button>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {view.type === "dimension" && (
        <section>
          <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-earth">{view.label}</h2>
          <div className="flex flex-wrap gap-2">
            {view.options.map((option) => {
              const sample = products
                .flatMap((p) => p.variants ?? [])
                .find((v) => v[view.dimension] === option.value);
              const thumb =
                view.dimension === "color" && sample
                  ? variantImageUrl(
                      products.find((p) => p.variants?.some((v) => v.id === sample.id)) ?? products[0],
                      sample,
                    )
                  : null;
              const soldOut = view.dimension === "size" && !option.available;
              return (
                <button
                  key={option.value}
                  type="button"
                  disabled={!option.available}
                  onClick={() => apply(selectDimension(selection, view.dimension, option.value))}
                  className={`${choiceClass} flex w-24 flex-col items-center border-warm-200 bg-white hover:border-warm-300`}
                >
                  {thumb ? (
                    <span className="relative mb-1 block h-16 w-full overflow-hidden rounded-md bg-warm-50">
                      <Image src={thumb} alt="" fill className="object-contain" unoptimized />
                    </span>
                  ) : null}
                  {option.value}
                  {soldOut ? (
                    <span className="mt-0.5 text-xs font-normal text-ink-muted">slutsåld</span>
                  ) : null}
                </button>
              );
            })}
          </div>
        </section>
      )}

      {view.type === "add" && (
        <section className="rounded-2xl border border-warm-300 bg-[#fffdf7] p-4 shadow-card">
          <ZoomableImage
            src={variantImageUrl(view.line.product, view.line.variant)}
            label={
              view.line.variant?.color
                ? `${view.line.product.name}, ${view.line.variant.color}`
                : view.line.product.name
            }
            className="mb-3 h-64 w-full"
          />
          <p className="mb-3 text-center text-xs uppercase tracking-wide text-earth">
            Tryck på bilden för förstoring
          </p>
          <h2 className="text-lg font-semibold text-earth-dark">{view.line.product.name}</h2>
          {view.line.variant?.color && (
            <p className="mt-1 text-sm text-ink-muted">Färg: {view.line.variant.color}</p>
          )}
          {view.line.variant?.size && (
            <p className="text-sm text-ink-muted">Storlek: {view.line.variant.size}</p>
          )}
          <p className="mt-2 font-bold text-ink">
            {formatPrice(variantPriceCents(view.line.product, view.line.variant))}
          </p>
          <button
            type="button"
            onClick={handleAdd}
            className="nm-btn mt-4 w-full rounded-lg py-3 text-base font-semibold"
          >
            Lägg i varukorg
          </button>
        </section>
      )}

      {selection.occasionId ? (
        <button
          type="button"
          className="mt-6 text-sm text-earth underline"
          onClick={() => {
            setSelection(EMPTY_WIZARD_SELECTION);
            setAdded(false);
          }}
        >
          Börja om
        </button>
      ) : null}
    </div>
  );
}
