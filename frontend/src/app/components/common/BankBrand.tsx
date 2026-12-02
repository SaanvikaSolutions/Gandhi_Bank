import logo from "../../../assets/banklogo.jpeg";
import "./BankBrand.css";

export function BankBrand({ headings = false }: { headings?: boolean }) {
  const Name = headings ? "h1" : "span";
  const Title = headings ? "h2" : "span";

  return (
    <div className="bank-brand flex min-w-0 items-center gap-2 md:gap-3">
      <span className="bank-brand-emblem relative shrink-0">
        <span className="relative block overflow-hidden rounded-sm">
          <img src={logo} alt="" className="bank-brand-logo size-10 object-contain sm:size-12 md:size-16" />
          <span className="bank-brand-sweep" aria-hidden="true" />
        </span>
        <span className="bank-brand-sparkle bank-brand-sparkle-top" aria-hidden="true">✦</span>
        <span className="bank-brand-sparkle bank-brand-sparkle-bottom" aria-hidden="true">✦</span>
      </span>
      <div className="bank-brand-wordmark flex min-w-0 flex-col">
        <Name className="bank-brand-name whitespace-nowrap text-[clamp(11px,3.3vw,13px)] font-bold leading-tight text-[#0A2342] md:text-xl lg:text-lg xl:text-xl">
          Gandhi Co-Operative
        </Name>
        <Title className="bank-brand-title whitespace-nowrap text-[clamp(13px,4vw,16px)] font-bold leading-tight md:text-2xl lg:text-xl xl:text-2xl">
          Urban Bank Ltd.
        </Title>
        <span className="bank-brand-since hidden text-[10px] text-gray-400 md:block">Since 1928</span>
      </div>
    </div>
  );
}
