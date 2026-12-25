import { CheckList } from "@/components/landing/CheckList";
import { PlanLink } from "@/components/landing/actions";
import { landingOffers } from "@/lib/landing";
import { cn } from "@/lib/format";

export function Pricing() {
  const offers = landingOffers();
  return (
    <section className="ld-section is-soft" id="bang-gia">
      <div className="ld-wrap">
        <h2 className="ld-title ld-reveal">Một nền tảng. Ba lựa chọn phù hợp với studio.</h2>
        <p className="ld-lead ld-reveal">Bắt đầu miễn phí và nâng cấp khi studio cần nhiều hơn.</p>
        <div className="ld-price-grid">
          {offers.map((offer) => {
            const [amount, period] = offer.priceLabel.split("/");
            return (
              <article key={offer.id} className={cn("ld-price ld-reveal", offer.popular && "is-popular")}>
                <div className="ld-price-head">
                  <h3>{offer.name}</h3>
                  {offer.popular ? <span className="ld-badge">Phổ biến</span> : null}
                </div>
                <p className="ld-amount">
                  {amount}
                  {period ? <small>/{period}</small> : null}
                </p>
                <p className="ld-price-note">{offer.description}</p>
                <CheckList items={offer.features} />
                <PlanLink planId={offer.id} className={cn("ld-btn is-large", offer.popular ? "ld-btn-spark" : "ld-btn-line")}>
                  {offer.cta}
                </PlanLink>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
