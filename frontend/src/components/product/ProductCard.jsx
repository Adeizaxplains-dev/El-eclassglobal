import React from 'react';
import { Link } from 'react-router-dom';
import { formatCurrency } from '../../utils/currency.js';
import { Badge } from '../ui/Badge.jsx';

export function ProductCard({ product }) {
  const effectivePrice =
    product.salePrice != null && product.salePrice < product.basePrice
      ? product.salePrice
      : product.basePrice;

  const onSale =
    product.salePrice != null && product.salePrice < product.basePrice;

  const inStock =
    product.variants?.length > 0
      ? product.variants.some((v) => v.stock > 0)
      : product.stock > 0;

  const image = product.images?.[0]?.url;

  return (
    <Link to={`/product/${product.slug}`} className="group block overflow-hidden rounded-xl border border-black/5 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-lg focus-visible:outline-none">
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#f5f5f5] sm:aspect-[4/3]">
        {image ? (
          <img
            src={image}
            alt={product.name}
            className="h-full w-full object-contain p-3 transition-transform duration-500 group-hover:scale-[1.04] sm:p-4"
            loading="lazy"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-xs text-muted">
            No image
          </div>
        )}

        <div className="absolute left-3 top-3 flex flex-col gap-1.5">
          {onSale && <Badge variant="sale" className="!bg-[#e0002b] !text-white shadow-sm">Sale</Badge>}
          {product.isNewArrival && <Badge variant="gold" className="!bg-[#e0002b] !text-white shadow-sm">New</Badge>}
          {!inStock && <Badge variant="neutral">Sold out</Badge>}
        </div>
      </div>

      <div className="min-h-[88px] overflow-hidden bg-[#790019] px-3 py-3 text-white transition-colors duration-300 group-hover:bg-[#a90027] sm:min-h-[96px] sm:px-4">
        <p className="truncate h-5 text-xs font-semibold leading-5 text-white sm:text-sm">
          {product.name}
        </p>
        <div className="mt-1 flex flex-wrap items-center gap-2">
          <span className="text-sm font-bold text-white sm:text-base">
            {formatCurrency(effectivePrice)}
          </span>
          {onSale && (
            <span className="text-xs text-white/75 line-through">
              {formatCurrency(product.basePrice)}
            </span>
          )}
        </div>
      </div>
    </Link>
  );
}
