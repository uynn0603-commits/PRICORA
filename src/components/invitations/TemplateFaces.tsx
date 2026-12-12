// Static catalog faces. Sample names stay inside the thumbnail so a studio can
// see the layout before any client data exists.

function ClassicFace() {
  return (
    <div className="flex h-full flex-col bg-[#FBF7F2] px-4 pb-4 pt-5 text-center text-[#2C241C]">
      <p className="text-[9px] font-semibold tracking-[0.32em] text-[#9A7B4F]">SAVE THE DATE</p>
      <div className="relative mx-auto mt-3 w-[84%] flex-1 overflow-hidden bg-[#E8D5C4]">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,#F6E7D8,transparent_42%),linear-gradient(160deg,#C9A27A,#8C6248_70%)]" />
        <svg viewBox="0 0 80 80" className="absolute -left-3 -top-3 h-16 w-16 text-[#7A3E3A]" aria-hidden="true">
          <path d="M18 48c8-18 28-22 36-8 6 10-2 22-14 24-14 2-26-4-22-16z" fill="currentColor" opacity="0.85" />
          <path d="M28 30c6-10 16-12 22-4" fill="none" stroke="#E7C9A4" strokeWidth="1.4" />
        </svg>
        <div className="absolute inset-x-4 bottom-4 top-10 rounded-sm bg-white/15" />
      </div>
      <p className="mt-3 font-playfair text-[20px] leading-tight">An &amp; Minh</p>
      <p className="mt-1 text-[10px] tracking-[0.18em] text-[#2C241C]/50">20 · 12 · 2026</p>
    </div>
  );
}

function LetterFace() {
  return (
    <div className="flex h-full flex-col bg-[#F7F1E7] px-4 pb-4 pt-5 text-center text-[#49382D]">
      <p className="text-[9px] font-semibold tracking-[0.28em] text-[#B99A62]">A LOVE LETTER</p>
      <div className="relative mx-auto mt-4 h-[46%] w-[86%]">
        <div className="absolute inset-x-0 bottom-0 top-8 rounded-sm bg-[#7A2432]" />
        <div className="absolute inset-x-0 top-0 h-[58%] bg-[#9A3142]" style={{ clipPath: "polygon(0 0, 100% 0, 50% 100%)" }} />
        <span className="absolute left-1/2 top-[42%] grid h-9 w-9 -translate-x-1/2 place-items-center rounded-full bg-[#C6A36A] font-script text-lg text-[#7A2432] shadow">
          A
        </span>
      </div>
      <p className="mt-4 font-script text-[28px] leading-none text-[#B99A62]">From two hearts</p>
      <p className="mt-2 font-playfair text-lg leading-tight">An &amp; Minh</p>
      <p className="mt-auto text-[10px] tracking-[0.16em] text-[#49382D]/45">MỞ PHONG BÌ</p>
    </div>
  );
}

function VintageBurgundyFace() {
  return (
    <div className="relative flex h-full flex-col overflow-hidden bg-[#4D1417] text-center text-[#FCF6EF]">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/invitations/mau-1/envelope-background.webp" alt="" className="absolute inset-0 h-full w-full object-cover opacity-90" />
      <BurgundyFaceHearts />
      <BurgundyFaceCard />
    </div>
  );
}

function BurgundyFaceHearts() {
  return (
    <div className="pointer-events-none absolute inset-0 opacity-30" aria-hidden="true">
      <span className="absolute left-2 top-6 text-[8px] text-[#B99A72]">♥</span>
      <span className="absolute right-4 top-10 text-[6px] text-[#7E5956]">♥</span>
      <span className="absolute bottom-8 left-6 text-[7px] text-[#B99A72]">♥</span>
    </div>
  );
}

function BurgundyFaceCard() {
  return (
    <div className="relative z-10 mx-auto mt-3 flex aspect-[4/3] w-[82%] flex-col items-center justify-center rounded-md border border-white/60 bg-[#FDF8F5] px-2 pb-2 pt-3 shadow-[0_8px_20px_rgb(0_0_0/0.35)]">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/invitations/mau-1/flower2-decoration.webp" alt="" className="pointer-events-none absolute -bottom-2 -left-3 h-14 w-9 object-contain" />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/invitations/mau-1/flower2-decoration.webp" alt="" className="pointer-events-none absolute -bottom-1 -right-3 h-14 w-9 scale-x-[-1] object-contain" />
      <span className="relative mb-1 grid h-5 w-5 place-items-center rounded-full bg-[#4D1417] text-[7px] text-white">♥</span>
      <p className="relative font-cormorant text-[11px] leading-tight text-[#4D1417]">
        An
        <span className="block text-[9px] italic text-[#B99A72]">&amp;</span>
        Minh
      </p>
      <p className="relative mt-0.5 font-cormorant text-[7px] text-[#7E5956]">20 tháng 12, 2026</p>
      <p className="relative mt-1 font-lora text-[5px] uppercase tracking-[0.28em] text-[#7E5956]">Thân Mời</p>
      <span className="relative mt-1 rounded-full bg-[#4D1417] px-2 py-0.5 font-lora text-[5px] text-[#FCF6EF]">Mở thiệp</span>
    </div>
  );
}

function TraditionalFace() {
  return (
    <div className="flex h-full flex-col bg-[#F8F3EC] text-center text-[#3C2A22]">
      <p className="px-4 pt-5 text-[9px] font-semibold tracking-[0.28em] text-[#C6A36A]">THIỆP CƯỚI</p>
      <p className="mt-1 font-script text-[34px] leading-none text-[#7C1E2B]">An &amp; Minh</p>
      <p className="mx-4 mt-3 rounded-md bg-[#C6A36A] px-2 py-1.5 font-cormorant text-[12px] leading-4">Trân trọng kính mời tới dự lễ thành hôn</p>
      <div className="mx-4 mt-3 grid h-24 grid-cols-2 gap-1.5">
        <div className="bg-[linear-gradient(180deg,#E7D3C2,#C4A48A)]" />
        <div className="bg-[linear-gradient(180deg,#D9C3B2,#A9846A)]" />
      </div>
      <p className="mt-auto py-3 font-script text-[22px] leading-none text-[#7C1E2B]">Happy Wedding</p>
    </div>
  );
}

export function TemplateFace({ id }: { id: string }) {
  if (id === "golden-letter") return <LetterFace />;
  if (id === "traditional-wedding") return <TraditionalFace />;
  if (id === "vintage-burgundy") return <VintageBurgundyFace />;
  return <ClassicFace />;
}
