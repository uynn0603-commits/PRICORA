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

function HoaBanTrangFace() {
  return (
    <div
      className="relative flex h-full flex-col overflow-hidden text-center text-[#FAF6EF]"
      style={{ background: "linear-gradient(to bottom right, #404A1D, #5a6628, #404A1D)" }}
    >
      <div className="pointer-events-none absolute inset-0 opacity-30" aria-hidden="true">
        <span className="absolute left-2 top-6 text-[8px] text-[#e8b4b8]">♥</span>
        <span className="absolute right-4 top-10 text-[6px] text-[#d9a3a8]">♥</span>
        <span className="absolute bottom-8 left-6 text-[7px] text-[#e8b4b8]">♥</span>
      </div>
      <div className="relative z-10 mx-auto my-auto flex aspect-[26/21] w-[86%] flex-col items-center justify-center overflow-hidden rounded-md border border-white/60 bg-[#FAF6EF] px-6 pb-2 pt-2.5 shadow-[0_10px_24px_rgb(0_0_0/0.35)]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/invitations/mau-2/hoa.webp" alt="" className="pointer-events-none absolute -left-[5%] -top-[6%] w-[30%] max-w-none rotate-180 object-contain" />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/invitations/mau-2/hoa.webp" alt="" className="pointer-events-none absolute -bottom-[6%] -right-[5%] w-[30%] max-w-none object-contain" />
        <span className="relative mb-0.5 grid h-5 w-5 place-items-center rounded-full bg-[#4f5c45] text-[7px] text-white">♥</span>
        <p className="relative font-cormorant text-[10px] leading-[1.05] text-[#3d4535]">
          An
          <span className="block text-[7px] leading-none">&amp;</span>
          Minh
        </p>
        <p className="relative mt-0.5 font-cormorant text-[6px] text-[#5c6650]">26 tháng 04, 2026</p>
        <p className="relative mt-1 font-cormorant text-[6px] text-[#5c6650]">Thân Mời</p>
        <span className="relative mt-1 rounded-full bg-[#5a6849] px-2 py-0.5 font-lora text-[5px] text-[#FAF6EF]">Mở thiệp</span>
      </div>
    </div>
  );
}

function VintageBurgundyFace() {
  return (
    <div
      className="relative flex h-full flex-col overflow-hidden text-center text-[#FCF6EF]"
      style={{
        backgroundImage:
          "radial-gradient(ellipse 130% 90% at 50% -10%, rgb(122 38 46 / 0.65), transparent 52%), linear-gradient(165deg, #5c181c 0%, #4a0e0e 38%, #3a080c 100%)",
      }}
    >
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
    <div className="relative z-10 mx-auto my-auto flex aspect-[26/21] w-[86%] flex-col items-center justify-center overflow-hidden rounded-md border border-white/50 bg-[#FFFAF1] px-6 pb-2 pt-2.5 shadow-[0_10px_24px_rgb(0_0_0/0.4)]">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/invitations/mau-1/flower2-decoration.webp" alt="" className="pointer-events-none absolute -left-1 top-[2%] h-[66%] w-auto max-w-none translate-x-[6%] rotate-[25deg] object-contain opacity-80" />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/invitations/mau-1/flower2-decoration.webp" alt="" className="pointer-events-none absolute -right-1 bottom-[35%] h-[66%] w-auto max-w-none -translate-x-[6%] -rotate-[25deg] -scale-x-100 object-contain opacity-80" />
      <span className="relative mb-0.5 grid h-5 w-5 place-items-center rounded-full bg-[#4D1417] text-[7px] text-white">♥</span>
      <p className="relative font-cormorant text-[10px] leading-[1.05] text-[#4D1417]">
        An
        <span className="block text-[7px] leading-none">&amp;</span>
        Minh
      </p>
      <p className="relative mt-0.5 font-cormorant text-[6px] text-[#7E5956]">20 tháng 12, 2026</p>
      <p className="relative mt-1 font-cormorant text-[6px] text-[#7E5956]">Thân Mời</p>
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
  if (id === "hoa-ban-trang") return <HoaBanTrangFace />;
  return <ClassicFace />;
}
