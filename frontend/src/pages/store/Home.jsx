import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Globe2,
  MessageCircle,
  Recycle,
  ShieldCheck,
  Sparkles,
  Truck,
  Wallet,
} from 'lucide-react';

import * as productService from '../../services/productService.js';
import * as categoryService from '../../services/categoryService.js';
import { ProductGrid } from '../../components/product/ProductGrid.jsx';
import { CategoryIcon } from '../../components/product/CategoryIcon.jsx';
import { DemoProductCard } from '../../components/product/DemoProductCard.jsx';
import { PageSpinner } from '../../components/ui/Spinner.jsx';
import { Button } from '../../components/ui/Button.jsx';
import { useStoreInfo } from '../../hooks/useStoreInfo.js';
import { buildWhatsAppLink } from '../../utils/whatsapp.js';
import { formatCurrency } from '../../utils/currency.js';
import { STORE_CONFIG } from '../../config/store.config.js';
import { HOMEPAGE_CATEGORIES } from '../../config/categories.config.js';
import { DEMO_PRODUCTS, DEMO_DEALS } from '../../config/demo-products.js';

function getProductImage(product) {
  return product?.images?.[0]?.url || product?.images?.[0] || '';
}

/**
 * Product card used in the moving hero showcase.
 */
function HeroProductCard({ product }) {
  const image = getProductImage(product);

  if (!image) return null;

  return (
    <Link
      to={`/product/${product.slug}`}
      className="group block w-52 shrink-0 overflow-hidden rounded-2xl bg-white/10 ring-1 ring-white/10 backdrop-blur-sm sm:w-60"
    >
      <div className="aspect-square overflow-hidden bg-white">
        <img
          src={image}
          alt={product.name}
          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
        />
      </div>

      <div className="p-4">
        <p className="truncate text-sm font-semibold text-white">
          {product.name}
        </p>

        <p className="mt-1 text-sm font-semibold text-primary">
          {formatCurrency(
            product.salePrice ?? product.basePrice,
            'NGN'
          )}
        </p>
      </div>
    </Link>
  );
}

export function Home() {
  const [featured, setFeatured] = useState(null);
  const [newArrivals, setNewArrivals] = useState(null);
  const [categories, setCategories] = useState(null);
  const [heroSlide, setHeroSlide] = useState(0);
  const { store } = useStoreInfo();

  useEffect(() => {
    productService
      .listProducts({ featured: 'true', limit: 12 })
      .then((d) => setFeatured(d.items))
      .catch(() => setFeatured([]));

    productService
      .listProducts({ newArrival: 'true', limit: 8 })
      .then((d) => setNewArrivals(d.items))
      .catch(() => setNewArrivals([]));

    categoryService
      .listCategories()
      .then((data) => setCategories(data))
      .catch(() => setCategories([]));
  }, []);

  const heroProducts = (featured || []).filter((product) => getProductImage(product)).slice(0, 6);

  useEffect(() => {
    if (heroProducts.length < 2) return undefined;
    const timer = window.setInterval(() => {
      setHeroSlide((current) => (current + 1) % heroProducts.length);
    }, 4500);
    return () => window.clearInterval(timer);
  }, [heroProducts.length]);

  const whatsappNumber = store?.whatsapp?.number || store?.whatsappNumber;

  const whatsappHref = whatsappNumber
    ? buildWhatsAppLink(
        whatsappNumber,
        `Hello ${store?.name || STORE_CONFIG.brand.name}, I'd like to know more about your gadgets.`
      )
    : '#';

  // "Today's Deals" = real products actually on sale.
  // We never invent a discount — only products where the backend
  // has set a genuine salePrice lower than basePrice are shown here.
  const realDeals = useMemo(() => {
    const pool = [...(featured || []), ...(newArrivals || [])];

    return pool
      .filter(
        (p) =>
          p.salePrice != null &&
          p.salePrice < p.basePrice
      )
      .slice(0, 8);
  }, [featured, newArrivals]);

  const dataLoaded = featured !== null;
  const showDemoTrending = dataLoaded && featured.length === 0;
  const showDemoDeals = dataLoaded && realDeals.length === 0;

  return (
    <div>
      {/* =========================================================
          COMPACT HERO / PROMOTIONAL SLIDESHOW
      ========================================================== */}
      <section className="relative overflow-hidden bg-white">
        <div className="container-page grid gap-6 py-7 sm:py-9 lg:grid-cols-[0.9fr_1.1fr] lg:items-center lg:gap-8 lg:py-10">
          <div className="relative z-10">
            <div className="flex items-center gap-2">
              <Globe2 className="h-4 w-4 text-primary" />
              <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-primary">
                {STORE_CONFIG.sourcing.join(' · ')}
              </p>
            </div>
            <h1 className="mt-3 max-w-xl font-display text-3xl font-bold leading-tight text-charcoal sm:text-4xl lg:text-[2.8rem]">
              Premium Gadgets,<span className="block text-primary">Sourced Globally.</span>
            </h1>
            <p className="mt-3 max-w-lg text-sm leading-6 text-muted sm:text-base">
              Authentic phones, laptops, audio devices, power solutions and more — sourced from {STORE_CONFIG.sourcing.join(', ')} and delivered across Nigeria.
            </p>
            <div className="mt-5 flex flex-wrap gap-3">
              <Button as={Link} to="/shop" size="md" variant="primary">
                Shop Gadgets <ArrowRight className="h-4 w-4" />
              </Button>
              <Button as="a" href={whatsappHref} target="_blank" rel="noreferrer" size="md" variant="whatsapp">
                <MessageCircle className="h-4 w-4" /> Chat on WhatsApp
              </Button>
            </div>
            <p className="mt-4 text-xs text-muted">
              {STORE_CONFIG.delivery.coverage} <span className="mx-1">·</span> {STORE_CONFIG.locations.join(' · ')}
            </p>
          </div>

          <div className="relative min-w-0">
            <div className="relative flex min-h-[250px] items-center overflow-hidden rounded-2xl bg-surface sm:min-h-[320px]">
              {heroProducts.length ? heroProducts.map((product, index) => (
                <div key={product._id || product.id || product.slug}
                  className={`absolute inset-0 transition-opacity duration-700 ${index === heroSlide ? 'opacity-100' : 'pointer-events-none opacity-0'}`}
                  aria-hidden={index !== heroSlide}>
                  <img src={getProductImage(product)} alt={product.name} className="h-full w-full object-cover" />
                  <div className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/25 to-transparent" />
                  <div className="absolute inset-y-0 left-0 flex max-w-[80%] flex-col justify-end p-5 text-white sm:p-7">
                    <span className="mb-2 w-fit rounded-full bg-primary px-3 py-1 text-[10px] font-bold uppercase tracking-wider">Featured gadget</span>
                    <p className="text-xl font-bold sm:text-2xl">{product.name}</p>
                    <p className="mt-1 text-sm font-semibold text-white/90">{formatCurrency(product.salePrice ?? product.basePrice, 'NGN')}</p>
                    <Link to={`/product/${product.slug}`} className="mt-3 inline-flex w-fit items-center gap-2 rounded-lg bg-white px-4 py-2 text-sm font-semibold text-charcoal hover:bg-white/90">
                      View product <ArrowRight className="h-4 w-4" />
                    </Link>
                  </div>
                </div>
              )) : (
                <div className="flex min-h-[250px] w-full items-center justify-center bg-gradient-to-br from-primary/10 to-surface p-8 text-center">
                  <div><Sparkles className="mx-auto h-8 w-8 text-primary" /><p className="mt-3 font-display text-xl font-bold text-charcoal">Find your next favourite gadget</p><p className="mt-2 text-sm text-muted">Explore phones, laptops and more.</p><Link to="/shop" className="mt-4 inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white">Shop now <ArrowRight className="h-4 w-4" /></Link></div>
                </div>
              )}
              {heroProducts.length > 1 && (
                <div className="absolute bottom-4 right-4 z-10 flex gap-2">
                  {heroProducts.map((product, index) => <button key={product._id || product.id || index} type="button" aria-label={`Show slide ${index + 1}`} onClick={() => setHeroSlide(index)} className={`h-2.5 rounded-full transition-all ${index === heroSlide ? 'w-7 bg-primary' : 'w-2.5 bg-white/80'}`} />)}
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================
          TRUST / VALUE STRIP
      ========================================================== */}
      <section className="border-b border-border bg-white">
        <div className="container-page grid grid-cols-2 gap-6 py-8 sm:grid-cols-4">

          <div className="flex flex-col items-start gap-2">
            <Globe2 className="h-5 w-5 text-primary" />

            <p className="text-xs font-semibold text-charcoal">
              Global Sourcing
            </p>

            <p className="text-xs text-muted">
              {STORE_CONFIG.sourcing.join(' • ')}
            </p>
          </div>

          <div className="flex flex-col items-start gap-2">
            <Truck className="h-5 w-5 text-primary" />

            <p className="text-xs font-semibold text-charcoal">
              Nationwide Delivery
            </p>

            <p className="text-xs text-muted">
              Delivered across Nigeria
            </p>
          </div>

          <div className="flex flex-col items-start gap-2">
            <Recycle className="h-5 w-5 text-primary" />

            <p className="text-xs font-semibold text-charcoal">
              Trade-In Available
            </p>

            <p className="text-xs text-muted">
              Swap your device and upgrade
            </p>
          </div>

          <div className="flex flex-col items-start gap-2">
            <Wallet className="h-5 w-5 text-primary" />

            <p className="text-xs font-semibold text-charcoal">
              Flexible Options
            </p>

            <p className="text-xs text-muted">
              {STORE_CONFIG.payments.map((p) => p.label).join(' • ')}
            </p>
          </div>

        </div>
      </section>

      {/* =========================================================
          SHOP BY CATEGORY
      ========================================================== */}
      <section className="container-page py-14">
        <h2 className="font-display text-2xl font-bold text-charcoal">
          Shop by Category
        </h2>

        <p className="mt-2 text-sm text-muted">
          Find exactly what you're looking for.
        </p>

        <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
          {(categories || []).map((c) => {
            const fallback = HOMEPAGE_CATEGORIES.find(
              (item) => item.slug === c.slug
            );

            return (
              <Link
                key={c._id || c.slug}
                to={`/shop?category=${encodeURIComponent(c.slug)}`}
                className="group block overflow-hidden rounded-xl border border-black/5 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:border-primary/40 hover:shadow-lg focus-visible:outline-none"
              >
                <div className="relative aspect-[16/9] overflow-hidden bg-[#f5f5f5]">
                  {c.imageUrl ? (
                    <img
                      src={c.imageUrl}
                      alt={c.name}
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-white">
                      <CategoryIcon
                        icon={fallback?.icon || 'package'}
                        className="h-10 w-10"
                      />
                    </div>
                  )}
                </div>

                <div className="min-h-[82px] bg-[#790019] p-3 text-white transition-colors duration-300 group-hover:bg-[#c9002b] sm:min-h-[94px] sm:p-4">
                  <p className="text-xs font-bold text-white sm:text-sm">
                    {c.name}
                  </p>

                  <p className="mt-1 text-[11px] leading-4 text-white/80 sm:text-xs">
                    {c.description ||
                      fallback?.blurb ||
                      'Explore our latest gadgets'}
                  </p>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* =========================================================
          MOTION PROMO BANNER — storefront only
      ========================================================== */}
      <section className="container-page py-5 sm:py-7" aria-label="Gadget promotions">
        <Link
          to="/shop"
          className="group relative isolate flex min-h-[150px] items-center justify-between gap-4 overflow-hidden rounded-2xl bg-[#171717] px-5 py-5 text-white shadow-sm transition duration-300 hover:shadow-lg sm:min-h-[170px] sm:px-8 sm:py-7"
        >
          <div className="pointer-events-none absolute -right-10 -top-16 -z-10 h-56 w-56 rounded-full bg-[#d0002b]/35 blur-3xl motion-safe:animate-pulse" />
          <div className="pointer-events-none absolute right-20 top-1/2 -z-10 h-28 w-28 -translate-y-1/2 rounded-full border border-white/15 motion-safe:animate-[spin_18s_linear_infinite] sm:right-32 sm:h-40 sm:w-40" />
          <div className="min-w-0 max-w-2xl">
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#ff9caf]">Featured promotions</p>
            <h2 className="mt-2 font-display text-xl font-bold leading-tight sm:text-2xl lg:text-3xl">Your next upgrade starts here.</h2>
            <p className="mt-2 max-w-xl text-xs leading-5 text-white/75 sm:text-sm">Explore premium phones, laptops, audio and more — all in one place.</p>
            <span className="mt-4 inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-xs font-semibold text-white transition group-hover:bg-[#e0002b] sm:text-sm">Explore gadgets <ArrowRight className="h-4 w-4" /></span>
          </div>
          <div className="relative hidden h-28 w-28 shrink-0 items-center justify-center rounded-full border border-white/15 bg-white/5 sm:flex sm:h-36 sm:w-36">
            <div className="absolute inset-3 rounded-full border border-dashed border-white/20 motion-safe:animate-[spin_24s_linear_infinite]" />
            <Sparkles className="h-12 w-12 text-[#ff9caf]" />
          </div>
        </Link>
      </section>

      {/* =========================================================
          TRENDING NOW
      ========================================================== */}
      <section className="container-page py-8">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-2xl font-bold text-charcoal">
            Trending Now
          </h2>

          <Link
            to="/shop?featured=true"
            className="text-sm font-medium text-primary hover:underline"
          >
            View all
          </Link>
        </div>

        <div className="mt-6">
          {!dataLoaded ? (
            <PageSpinner />
          ) : showDemoTrending ? (
            <>
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
                {DEMO_PRODUCTS.map((p) => (
                  <DemoProductCard
                    key={p.id}
                    product={p}
                    whatsappNumber={whatsappNumber}
                  />
                ))}
              </div>

              <p className="mt-4 text-xs text-muted">
                Showing sample gadgets while the live catalogue is being
                set up — tap any item to ask about it on WhatsApp.
              </p>
            </>
          ) : (
            <ProductGrid
              products={featured}
              emptyMessage="Featured products will appear here soon."
            />
          )}
        </div>
      </section>

      {/* =========================================================
          TODAY'S DEALS
      ========================================================== */}
      <section className="bg-surface py-10">
        <div className="container-page">
          <h2 className="font-display text-2xl font-bold text-charcoal">
            Today's Deals
          </h2>

          <div className="mt-6">
            {!dataLoaded ? (
              <PageSpinner />
            ) : showDemoDeals ? (
              <>
                <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
                  {DEMO_DEALS.map((p) => (
                    <DemoProductCard
                      key={p.id}
                      product={p}
                      whatsappNumber={whatsappNumber}
                    />
                  ))}
                </div>

                <p className="mt-4 text-xs text-muted">
                  Sample pricing for illustration — ask on WhatsApp for
                  current offers.
                </p>
              </>
            ) : (
              <ProductGrid
                products={realDeals}
                emptyMessage="No active deals right now — check back soon."
              />
            )}
          </div>
        </div>
      </section>

      {/* =========================================================
          POWER SOLUTIONS
      ========================================================== */}
      <section className="container-page py-14">
        <div className="grid items-center gap-8 rounded-2xl bg-black p-8 text-white sm:grid-cols-[1fr_auto] sm:p-12">

          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">
              Stay Powered
            </p>

            <h2 className="mt-3 font-display text-2xl font-bold sm:text-3xl">
              Power banks, inverters &amp; solar — never run out of charge.
            </h2>

            <p className="mt-3 max-w-lg text-sm text-white/70">
              Reliable backup power for home, work and on the go — from
              fast-charging power banks to full inverter and solar setups.
            </p>

            <Button
              as={Link}
              to="/shop?category=power"
              size="md"
              variant="primary"
              className="mt-6"
            >
              Shop Power Solutions
              <ArrowRight className="h-4 w-4" />
            </Button>
          </div>

          <div className="hidden gap-3 sm:flex">
            {['battery', 'zap', 'sun'].map((icon) => (
              <div
                key={icon}
                className="flex h-20 w-20 items-center justify-center rounded-xl bg-white/10 text-white"
              >
                <CategoryIcon
                  icon={icon}
                  className="h-8 w-8"
                />
              </div>
            ))}
          </div>

        </div>
      </section>

      {/* =========================================================
          TRADE-IN PROMOTION — storefront only
      ========================================================== */}
      <section className="container-page py-5 sm:py-7" aria-label="Gadget upgrade promotion">
        <div className="group relative isolate overflow-hidden rounded-2xl border border-[#790019]/10 bg-[#fff4f6] p-5 sm:p-7 lg:p-8">
          <div className="pointer-events-none absolute -right-12 -top-12 -z-10 h-48 w-48 rounded-full bg-[#f6b9c6]/45 blur-3xl motion-safe:animate-pulse" />
          <div className="grid items-center gap-5 sm:grid-cols-[1fr_auto] sm:gap-8">
            <div className="flex items-start gap-3 sm:gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#790019] text-white sm:h-14 sm:w-14">
                <Recycle className="h-6 w-6 sm:h-7 sm:w-7" />
              </div>
              <div className="min-w-0">
                <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#a90027]">Upgrade season</p>
                <h2 className="mt-1 font-display text-lg font-bold leading-tight text-charcoal sm:text-2xl">Ready for your next gadget?</h2>
                <p className="mt-2 max-w-2xl text-xs leading-5 text-muted sm:text-sm">Explore our collection and find a device that fits your needs, style and budget.</p>
              </div>
            </div>
            <Button
              as={Link}
              to="/shop"
              size="md"
              variant="primary"
              className="w-full shrink-0 sm:w-auto"
            >
              Explore gadgets <ArrowRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </section>

      {/* =========================================================
          TRADE-IN / SWAP
      ========================================================== */}
      <section className="container-page py-8">
        <div className="grid items-center gap-6 rounded-2xl border border-primary/15 bg-primary/5 p-6 sm:grid-cols-[auto_1fr] sm:p-9">

          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-primary text-white">
            <Recycle className="h-8 w-8" />
          </div>

          <div>
            <h2 className="font-display text-2xl font-bold text-charcoal">
              Upgrade Without Starting From Scratch.
            </h2>

            <p className="mt-3 max-w-lg text-sm text-muted">
              Have an old device? Trade it in and put its value toward
              your next upgrade.
            </p>

            <Button
              as="a"
              href={buildWhatsAppLink(
                whatsappNumber,
                `Hello ${store?.name || STORE_CONFIG.brand.name}, I'd like to start a trade-in.`
              )}
              target="_blank"
              rel="noreferrer"
              size="md"
              variant="outline"
              className="mt-6"
            >
              Start a Trade-In
            </Button>
          </div>

        </div>
      </section>

      {/* =========================================================
          GLOBAL SOURCING
      ========================================================== */}
      <section
        id="sourcing"
        className="bg-gradient-to-br from-primary/5 via-white to-primary/10 py-12"
      >
        <div className="container-page text-center">

          <h2 className="font-display text-2xl font-bold text-charcoal sm:text-3xl">
            Sourced Around the World. Delivered to You.
          </h2>

          <p className="mx-auto mt-3 max-w-xl text-sm text-muted">
            We procure gadgets from trusted channels abroad so you get
            authentic products, then deliver them nationwide across Nigeria.
          </p>

          <div className="mx-auto mt-10 grid max-w-3xl grid-cols-2 gap-6 sm:grid-cols-4">
            {STORE_CONFIG.sourcing.map((country) => (
              <div
                key={country}
                className="flex flex-col items-center gap-3 rounded-2xl border border-primary/10 bg-white/90 px-4 py-5 shadow-sm"
              >
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary text-white shadow-sm">
                  <Globe2 className="h-6 w-6" />
                </div>

                <p className="text-sm font-semibold text-charcoal">
                  {country}
                </p>

                <ArrowRight className="h-4 w-4 rotate-90 text-primary" />

                <p className="text-xs text-muted">
                  Nigeria
                </p>
              </div>
            ))}
          </div>

        </div>
      </section>

      {/* =========================================================
          WHY SHOP WITH US
      ========================================================== */}
      <section className="bg-white py-14">
        <div className="container-page grid gap-8 sm:grid-cols-3">

          <div>
            <ShieldCheck className="h-6 w-6 text-primary" />

            <h3 className="mt-3 font-display text-lg font-semibold text-charcoal">
              Quality, always
            </h3>

            <p className="mt-2 text-sm text-muted">
              Every gadget is checked before it reaches you — not just
              sold as-is.
            </p>
          </div>

          <div>
            <MessageCircle className="h-6 w-6 text-primary" />

            <h3 className="mt-3 font-display text-lg font-semibold text-charcoal">
              Personal service
            </h3>

            <p className="mt-2 text-sm text-muted">
              Chat with us directly on WhatsApp for specs, pricing or advice.
            </p>
          </div>

          <div>
            <Truck className="h-6 w-6 text-primary" />

            <h3 className="mt-3 font-display text-lg font-semibold text-charcoal">
              Delivered with care
            </h3>

            <p className="mt-2 text-sm text-muted">
              Nationwide delivery, carefully packaged for every order.
            </p>
          </div>

        </div>
      </section>

      {/* =========================================================
          WHATSAPP CTA BANNER
      ========================================================== */}
      <section className="container-page pb-16">
        <div className="flex flex-col items-center justify-between gap-6 rounded-2xl bg-primary p-8 text-center text-white sm:flex-row sm:text-left sm:p-10">

          <div>
            <h2 className="font-display text-xl font-bold sm:text-2xl">
              Not sure what you need?
            </h2>

            <p className="mt-1 text-sm text-white/85">
              Chat with us on WhatsApp — we'll help you find the right gadget.
            </p>
          </div>

          <Button
            as="a"
            href={whatsappHref}
            target="_blank"
            rel="noreferrer"
            size="lg"
            variant="secondary"
            className="shrink-0"
          >
            <MessageCircle className="h-4 w-4" />
            Chat on WhatsApp
          </Button>

        </div>
      </section>
    </div>
  );
}