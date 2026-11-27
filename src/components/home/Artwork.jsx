"use client";

import { useId } from "react";
import Image from "next/image";
import { AnimatePresence, m } from "motion/react";

const EASE = [0.22, 1, 0.36, 1];
const EASE_IN = [0.64, 0, 0.78, 0];

// `sizes` hints for next/image. The preloader below must use the same values
// so the browser requests the same optimised file the hero will later show.
export const BOTTLE_SIZES = "(min-width: 1024px) 30vw, 60vw";
export const FRUIT_SIZES = "(min-width: 1024px) 12vw, 28vw";

/* ---------------------------------------------------------------------------
   Fruit glyphs (120 x 120 viewBox)
   Simple flat illustrations so the design works before photography exists.
   For the real build, pass `src` on a fruit in products.js with a transparent
   cut-out photo and this component will use it instead.
   --------------------------------------------------------------------------- */

const apple = (body, highlight, leaf) => (
  <>
    <path
      d="M60 36c-9-9-28-8-37 7-11 19-3 52 16 63 8 5 14 3 21 0 7 3 13 5 21 0 19-11 27-44 16-63-9-15-28-16-37-7z"
      fill={body}
    />
    <path
      d="M34 54c2-8 8-13 15-14"
      stroke={highlight}
      strokeWidth="5"
      strokeLinecap="round"
      fill="none"
      opacity=".6"
    />
    <path
      d="M60 36c0-9 3-17 8-23"
      stroke="#5B3A1E"
      strokeWidth="4"
      strokeLinecap="round"
      fill="none"
    />
    <path d="M66 22c6-9 16-11 24-8-3 9-13 14-24 8z" fill={leaf} />
  </>
);

const slice = (rim, pulp, seg) => (
  <>
    <circle cx="60" cy="60" r="52" fill={rim} />
    <circle cx="60" cy="60" r="45" fill={seg} />
    <circle cx="60" cy="60" r="40" fill={pulp} />
    <g stroke={seg} strokeWidth="3.5" strokeLinecap="round">
      {[0, 45, 90, 135].map((a) => (
        <line key={a} x1="60" y1="22" x2="60" y2="98" transform={`rotate(${a} 60 60)`} />
      ))}
    </g>
    <circle cx="60" cy="60" r="5" fill={seg} />
  </>
);

const GLYPHS = {
  beet: (
    <>
      <path d="M60 40C54 26 55 14 63 5c7 10 6 24-3 35z" fill="#3E7D3A" />
      <path d="M56 42C44 36 36 26 36 14c13 0 22 10 20 28z" fill="#4C8A41" />
      <path d="M62 42c10-6 20-6 30-2-4 10-14 16-30 2z" fill="#6A9E5B" />
      <path
        d="M60 110c-26 0-42-17-39-38 3-19 18-33 39-33s36 14 39 33c3 21-13 38-39 38z"
        fill="#8A1F45"
      />
      <path
        d="M36 66c2-12 10-20 20-23"
        stroke="#C45C80"
        strokeWidth="5"
        strokeLinecap="round"
        fill="none"
        opacity=".7"
      />
      <path
        d="M58 109c-1 4-4 7-8 9"
        stroke="#6F1838"
        strokeWidth="3"
        strokeLinecap="round"
        fill="none"
      />
    </>
  ),
  "apple-red": apple("#B3261E", "#E9857F", "#3E7D3A"),
  "apple-green": apple("#8DBE4B", "#D3EBA8", "#2F602E"),
  ginger: (
    <>
      <path
        d="M14 78c0-11 9-17 19-14 4-11 17-15 27-8 11-7 26 0 28 13 11 0 17 9 12 20-5 11-18 13-27 10-9 9-24 9-33 2-14 4-30-3-26-23z"
        fill="#D9A66B"
      />
      <path
        d="M30 76c8-2 16 0 22 6M62 68c6 0 12 3 15 8M44 94c6 2 12 1 17-2"
        stroke="#B5803F"
        strokeWidth="3"
        strokeLinecap="round"
        fill="none"
      />
      <circle cx="26" cy="72" r="3" fill="#B5803F" />
    </>
  ),
  grape: (
    <>
      <path d="M60 36c0-9 3-16 9-22" stroke="#5B3A1E" strokeWidth="4" strokeLinecap="round" fill="none" />
      <path d="M66 22c7-9 18-11 27-7-3 10-15 15-27 7z" fill="#3E7D3A" />
      {[[46, 46], [60, 46], [74, 46], [39, 61], [53, 61], [67, 61], [81, 61], [46, 76], [60, 76], [74, 76], [53, 91], [67, 91], [60, 105]].map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r="9.5" fill="#6B2F7A" />
      ))}
      {[[44, 43], [58, 43], [72, 43], [37, 58], [51, 58], [65, 58], [79, 58], [44, 73], [58, 73], [72, 73], [51, 88], [65, 88], [58, 102]].map(([x, y], i) => (
        <circle key={`h${i}`} cx={x} cy={y} r="2.6" fill="#B58AC0" opacity=".8" />
      ))}
    </>
  ),
  lime: slice("#3E7D3A", "#B9E07A", "#EAF6C8"),
  pineapple: (
    <>
      <path d="M60 36c-6-10-4-20 2-28 4 8 6 18 2 28z" fill="#3E7D3A" />
      <path d="M54 38c-10-6-14-14-12-24 10 4 14 14 12 24z" fill="#4C8A41" />
      <path d="M66 38c10-6 14-14 12-24-10 4-14 14-12 24z" fill="#6A9E5B" />
      <ellipse cx="60" cy="78" rx="30" ry="40" fill="#F2B632" />
      <path
        d="M42 56l36 42M78 56L42 98M36 70l30 34M84 70L54 104M54 48l30 34M66 48L36 82"
        stroke="#C98A12"
        strokeWidth="2.5"
        strokeLinecap="round"
        fill="none"
        opacity=".7"
      />
    </>
  ),
  watermelon: (
    <>
      <path d="M8 44a52 52 0 0 0 104 0z" fill="#3E7D3A" />
      <path d="M16 44a44 44 0 0 0 88 0z" fill="#F4F0D0" />
      <path d="M21 44a39 39 0 0 0 78 0z" fill="#E8546B" />
      <ellipse cx="44" cy="62" rx="3" ry="5" fill="#2A1014" transform="rotate(-20 44 62)" />
      <ellipse cx="62" cy="72" rx="3" ry="5" fill="#2A1014" />
      <ellipse cx="80" cy="62" rx="3" ry="5" fill="#2A1014" transform="rotate(20 80 62)" />
      <ellipse cx="60" cy="54" rx="3" ry="5" fill="#2A1014" />
    </>
  ),
  mint: (
    <>
      <path d="M60 108V44" stroke="#2F602E" strokeWidth="3.5" strokeLinecap="round" />
      <path d="M60 52c-20-2-30-14-28-26 16 0 28 10 28 26z" fill="#4C8A41" />
      <path d="M60 52c20-2 30-14 28-26-16 0-28 10-28 26z" fill="#6A9E5B" />
      <path d="M60 80c-20 0-32-10-32-22 18-2 32 6 32 22z" fill="#3E7D3A" />
      <path d="M60 80c20 0 32-10 32-22-18-2-32 6-32 22z" fill="#4C8A41" />
      <path d="M60 44c-5-8-4-16 0-22 4 6 5 14 0 22z" fill="#6A9E5B" />
    </>
  ),
  lemon: slice("#E9B824", "#F7DE6B", "#FFF3B8"),
  orange: slice("#E8761A", "#F7A44A", "#FFD9A6"),
  cucumber: (
    <>
      <circle cx="60" cy="60" r="52" fill="#3E7D3A" />
      <circle cx="60" cy="60" r="46" fill="#DCEBC8" />
      <circle cx="60" cy="60" r="30" fill="#EAF4DA" />
      {[0, 60, 120, 180, 240, 300].map((a) => (
        <ellipse
          key={a}
          cx="60"
          cy="40"
          rx="3.5"
          ry="6"
          fill="#BCD9A0"
          transform={`rotate(${a} 60 60)`}
        />
      ))}
    </>
  ),
  leaf: (
    <>
      <path d="M16 104C16 54 48 20 106 14c3 54-22 90-90 90z" fill="#4C8A41" />
      <path
        d="M22 98C48 70 74 44 100 20"
        stroke="#94BC86"
        strokeWidth="3"
        strokeLinecap="round"
        fill="none"
      />
    </>
  ),
  carrot: (
    <>
      <path d="M30 40c-6-10-6-20 2-30 6 8 8 18 2 30z" fill="#4C8A41" />
      <path d="M34 40c4-12 12-20 24-22 0 12-8 20-24 22z" fill="#3E7D3A" />
      <path
        d="M26 44c6-11 20-14 31-6l52 62c3 4-1 9-6 7L41 77C28 71 19 56 26 44z"
        fill="#F28C28"
      />
      <path
        d="M44 56l10 8M62 66l8 8M78 82l8 8"
        stroke="#D9701A"
        strokeWidth="3"
        strokeLinecap="round"
      />
    </>
  ),
};

export function FruitGlyph({ kind, src }) {
  if (src) {
    return (
      <Image
        src={src}
        alt=""
        fill
        sizes={FRUIT_SIZES}
        className="object-contain"
      />
    );
  }
  return (
    <svg viewBox="0 0 120 120" className="h-full w-full" aria-hidden="true" focusable="false">
      {GLYPHS[kind]}
    </svg>
  );
}

/* ---------------------------------------------------------------------------
   Drawn bottle (fallback, 200 x 520 viewBox)
   Used only when a product has no `bottle` image. The juice is a rectangle
   clipped to the bottle body: the old juice drains and the new one fills.
   --------------------------------------------------------------------------- */

const BODY =
  "M78 44H122V74C122 96 150 108 150 140V486C150 500 140 510 126 510H74C60 510 50 500 50 486V140C50 108 78 96 78 74Z";

function BottleIllustration({ product, seq }) {
  const uid = useId().replace(/:/g, "");
  const first = seq === 0;

  return (
    <svg
      viewBox="0 0 200 520"
      className="h-full w-full overflow-visible"
      role="img"
      aria-label={`${product.label} bottle`}
    >
      <defs>
        <clipPath id={`${uid}-body`}>
          <path d={BODY} />
        </clipPath>
      </defs>

      {/* glass tint */}
      <path d={BODY} fill="rgba(255,255,255,0.10)" />

      {/* juice: translateY is animated, the rect's own y stays at the fill line */}
      <g clipPath={`url(#${uid}-body)`}>
        <AnimatePresence initial>
          <m.rect
            key={product.id}
            x="0"
            y="96"
            width="200"
            height="430"
            fill={product.juice}
            initial={{ y: 430 }}
            animate={{
              y: 0,
              transition: { duration: 1.1, ease: EASE, delay: first ? 1.25 : 0.8 },
            }}
            exit={{ y: 430, transition: { duration: 0.55, ease: EASE_IN } }}
          />
        </AnimatePresence>
      </g>

      {/* glass outline and highlights */}
      <path d={BODY} fill="none" stroke={product.glass} strokeWidth="3" />
      <path
        d="M62 150V470"
        stroke="#fff"
        strokeOpacity=".28"
        strokeWidth="6"
        strokeLinecap="round"
        fill="none"
      />
      <path
        d="M139 168V300"
        stroke="#fff"
        strokeOpacity=".14"
        strokeWidth="5"
        strokeLinecap="round"
        fill="none"
      />

      {/* label */}
      <rect x="62" y="296" width="76" height="132" rx="12" fill={product.labelBg} />
      <circle cx="100" cy="334" r="17" fill="#8A1F45" />
      <text
        x="100"
        y="339"
        textAnchor="middle"
        fontSize="13"
        fill="#fff"
        style={{ fontFamily: "var(--font-display)" }}
      >
        DH
      </text>
      <text
        x="100"
        y="376"
        textAnchor="middle"
        fontSize="11"
        fontWeight="600"
        fill="#14332A"
        style={{ fontFamily: "var(--font-body)" }}
      >
        {product.words[0]}
      </text>
      <text
        x="100"
        y="391"
        textAnchor="middle"
        fontSize="11"
        fontWeight="600"
        fill="#14332A"
        style={{ fontFamily: "var(--font-body)" }}
      >
        {product.words[1]}
      </text>
      <text
        x="100"
        y="412"
        textAnchor="middle"
        fontSize="9"
        fill="#4B6359"
        style={{ fontFamily: "var(--font-body)" }}
      >
        {product.size}
      </text>

      {/* cap */}
      <rect x="74" y="12" width="52" height="34" rx="9" fill={product.cap} />
      <path
        d="M82 26H118"
        stroke="rgba(0,0,0,0.14)"
        strokeWidth="3"
        strokeLinecap="round"
      />
    </svg>
  );
}

/* ---------------------------------------------------------------------------
   Bottle
   Shows the product photo (product.bottle.src). The change effect matches the
   drawn version: the old photo is "drained" (its top edge sinks down to the
   base) and the new one "fills" from the bottom, using a clip-path reveal.
   Falls back to the drawn bottle when no image is set.
   `seq` is 0 on first render (slower, to follow the hero pour).
   --------------------------------------------------------------------------- */

export function Bottle({ product, seq }) {
  if (!product.bottle) return <BottleIllustration product={product} seq={seq} />;
  const first = seq === 0;

  return (
    <div className="relative h-full w-full">
      <AnimatePresence initial>
        <m.div
          key={product.id}
          className="absolute inset-0"
          initial={{ clipPath: "inset(100% 0% 0% 0%)" }}
          animate={{
            clipPath: "inset(0% 0% 0% 0%)",
            transition: { duration: 1.1, ease: EASE, delay: first ? 1.25 : 0.8 },
          }}
          exit={{
            clipPath: "inset(100% 0% 0% 0%)",
            transition: { duration: 0.55, ease: EASE_IN },
          }}
        >
          <Image
            src={product.bottle.src}
            alt={product.bottle.alt}
            fill
            priority={first}
            sizes={BOTTLE_SIZES}
            className="object-contain"
          />
        </m.div>
      </AnimatePresence>

      {/* Soft ground shadow so the cut-out does not float. Cheap radial gradient, no blur filter. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-[1.5%] left-1/2 h-[3.5%] w-[85%] -translate-x-1/2 rounded-[50%]"
        style={{ background: "radial-gradient(closest-side, rgba(0,0,0,0.3), transparent)" }}
      />
    </div>
  );
}

/* ---------------------------------------------------------------------------
   PreloadImages
   Product photos are only mounted when their product is shown, so without this
   the next product's images would start downloading mid-transition and pop in
   late. This renders every image once, invisibly, so they are cached early.
   --------------------------------------------------------------------------- */

export function PreloadImages({ products }) {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute left-0 top-0 h-px w-px overflow-hidden opacity-0"
    >
      {products.flatMap((p) => [
        p.bottle ? (
          <div key={`${p.id}-bottle`} className="relative h-px w-px">
            <Image src={p.bottle.src} alt="" fill sizes={BOTTLE_SIZES} loading="eager" />
          </div>
        ) : null,
        ...p.fruits
          .filter((f) => f.src)
          .map((f) => (
            <div key={`${p.id}-${f.name}`} className="relative h-px w-px">
              <Image src={f.src} alt="" fill sizes={FRUIT_SIZES} loading="eager" />
            </div>
          )),
      ])}
    </div>
  );
}