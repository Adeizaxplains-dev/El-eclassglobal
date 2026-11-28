import React from 'react';
import { formatCurrency } from '../../utils/currency.js';
import { buildWhatsAppLink } from '../../utils/whatsapp.js';
import { CategoryIcon } from './CategoryIcon.jsx';
import { Badge } from '../ui/Badge.jsx';
import { STORE_CONFIG } from '../../config/store.config.js';

export function DemoProductCard({ product, whatsappNumber }) {
  const number = whatsappNumber || STORE_CONFIG.contact.whatsappNumber;
  const message = `Hello ${STORE_CONFIG.brand.name}, I'm interested in the ${product.name}. Is it available?`;
  const href = buildWhatsAppLink(number, message);

  return (
    <a href={href} target="_blank" rel="noreferrer" className="group block overflow-hidden rounded-xl border border-black/5 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-lg focus-visible:outline-none">
      <div className="relative flex aspect-[4/3] w-full items-center justify-center overflow-hidden bg-[#f5f5f5] text-charcoal/25 transition-colors group-hover:text-primary/60">
        <CategoryIcon icon={product.icon} className="h-14 w-14" />
        <div className="absolute left-3 top-3 flex flex-col gap-1.5">
          <Badge variant="demo">Demo</Badge>
          {product.wasPrice && <Badge variant="sale" className="!bg-[#e0002b] !text-white shadow-sm">Sale</Badge>}
        </div>
      </div>

      <div className="min-h-[88px] overflow-hidden bg-[#790019] px-3 py-3 text-white transition-colors duration-300 group-hover:bg-[#a90027] sm:min-h-[96px] sm:px-4">
        <p className="truncate h-5 text-xs font-semibold leading-5 text-white sm:text-sm">{product.name}</p>
        {product.condition && <p className="mt-0.5 text-xs text-white/75">{product.condition}</p>}
        <div className="mt-1 flex items-center gap-2">
          <span className="text-sm font-bold text-white sm:text-base">{formatCurrency(product.price)}</span>
          {product.wasPrice && <span className="text-xs text-white/75 line-through">{formatCurrency(product.wasPrice)}</span>}
        </div>
      </div>
    </a>
  );
}
