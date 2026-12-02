"use client";

import { motion, useMotionValue, useReducedMotion, useSpring } from "motion/react";
import type { VariantSummary } from "@/lib/catalogue/types";
import { CATEGORY_SURFACE, ProductVisual } from "@/components/visual/ProductVisual";

/** Produktbühne – Originalfoto mit sehr dezenter Tiefenbewegung zum Cursor (nur Maus, nicht bei reduzierter Bewegung) */
export function ProductGallery({ product }: { product: VariantSummary }) {
  const reduce = useReducedMotion();
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const x = useSpring(mx, { stiffness: 90, damping: 18 });
  const y = useSpring(my, { stiffness: 90, damping: 18 });
  const interactive = !reduce && !!product.image;
  return (
    <div
      className="relative overflow-hidden rounded-[14px]"
      style={{ background: CATEGORY_SURFACE[product.category] }}
      onPointerMove={(e) => {
        if (!interactive || e.pointerType !== "mouse") return;
        const r = e.currentTarget.getBoundingClientRect();
        mx.set(((e.clientX - r.left) / r.width - 0.5) * 12);
        my.set(((e.clientY - r.top) / r.height - 0.5) * 7);
      }}
      onPointerLeave={() => { mx.set(0); my.set(0); }}
    >
      <motion.div style={interactive ? { x, y, scale: 1.03 } : undefined}>
        <ProductVisual product={product} variant="detail" priority className="aspect-[4/4.2] sm:aspect-[4/3.7] lg:aspect-[4/4]" />
      </motion.div>
    </div>
  );
}
