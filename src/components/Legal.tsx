import { SUPPORT_EMAIL } from "@/data/restaurants";

type Section = { title: string; body: string[] };

// DRAFT starter text in plain English. Have a lawyer review before launch.
// Replace every [PLACEHOLDER] with real business details.
const terms: Section[] = [
  {
    title: "1. Who we are",
    body: [
      "NomOut is operated by [BUSINESS LEGAL NAME], [ADDRESS], Ontario, Canada. Contact: " +
        SUPPORT_EMAIL +
        ".",
    ],
  },
  {
    title: "2. What NomOut is",
    body: [
      "NomOut gives you a 4-digit member code that restaurants accept for a discount on your bill. It is not a table reservation. If the restaurant is full, you may be placed on its normal waitlist.",
      "Restaurants set their own offers and apply the discount at their till. NomOut does not control the food, service or prices.",
    ],
  },
  {
    title: "3. Fees and NomOut+",
    body: [
      "Standard users pay a booking fee shown before payment. NomOut+ members pay no booking fee.",
      "NomOut+ is $9.99 CAD per month, or an annual plan priced 30% below 12 monthly payments. Plans renew automatically until you cancel in Account Settings. No HST is added to this price.",
    ],
  },
  {
    title: "4. Discounts",
    body: [
      "Standard users receive the restaurant's discount minus 5%, up to a maximum of 15%. NomOut+ members receive the restaurant's full discount.",
      "Each offer has a minimum spend (before tax, tip and discount). Discounts apply to food and non-alcoholic drinks only. One offer per visit, per table. You can hold one active pass at a time.",
    ],
  },
  {
    title: "5. Refunds",
    body: [
      "The booking fee is non-refundable unless the restaurant cannot honour your code. Contact " +
        SUPPORT_EMAIL +
        " if there is a problem. Nothing here limits your rights under Ontario law.",
    ],
  },
  {
    title: "6. Alcohol",
    body: [
      "NomOut discounts do not apply to alcohol. Venues may ask for valid photo ID. You must be 19 or older to be served alcohol in Ontario.",
    ],
  },
  {
    title: "7. Your account",
    body: [
      "You must give accurate information and keep your phone number secure. We may suspend accounts that break these terms or misuse offers.",
    ],
  },
  {
    title: "8. Changes",
    body: [
      "We will tell you before changing fees or these terms in a way that affects you. [LAWYER TO CONFIRM CHANGE AND GOVERNING-LAW WORDING.]",
    ],
  },
];

const privacy: Section[] = [
  {
    title: "1. What we collect",
    body: [
      "Phone number, name, email, optional birthday and anniversary (month and day only), booking history, payment status, approximate or precise location if you allow it, and device information.",
    ],
  },
  {
    title: "2. Why we collect it",
    body: [
      "Phone: to verify your account. Name and email: to run your account and send receipts. Location: to show nearby restaurants. Birthday and anniversary: only to offer you promotions, and only if you choose to give them.",
    ],
  },
  {
    title: "3. What restaurants see",
    body: [
      "Restaurants see only your first name and last initial, party size, discount and minimum spend. They never see your phone number or email.",
    ],
  },
  {
    title: "4. Who we share data with",
    body: [
      "Service providers that help us run NomOut: payments (Stripe), SMS verification (Twilio), push notifications ([PROVIDER]) and hosting ([HOST]). Some are located outside Canada, so your data may be processed in other countries. We do not sell your personal information.",
    ],
  },
  {
    title: "5. Marketing messages",
    body: [
      "We send marketing only if you agree. You can withdraw consent anytime in Settings or with the unsubscribe link. Account and booking messages are not marketing.",
    ],
  },
  {
    title: "6. Keeping and deleting your data",
    body: [
      "We keep your data while your account is active and as required for tax and legal reasons. You can delete your account in Settings. [LAWYER TO CONFIRM RETENTION PERIODS.]",
    ],
  },
  {
    title: "7. Your rights",
    body: [
      "Under Canadian privacy law (PIPEDA) you can ask to see, correct or delete your personal information, and withdraw consent. Contact our privacy officer: [NAME], " +
        SUPPORT_EMAIL +
        ". You may also contact the Office of the Privacy Commissioner of Canada.",
    ],
  },
];

const Legal = ({ kind }: { kind: "terms" | "privacy" }) => {
  const sections = kind === "terms" ? terms : privacy;
  return (
    <main className="min-h-screen bg-background text-foreground px-6 py-10 max-w-2xl mx-auto">
      <p className="rounded-xl border border-gold/40 bg-surface p-3 text-xs text-gold">
        DRAFT for review. Replace placeholders and have a lawyer check this text before launch.
      </p>
      <h1 className="font-display font-black text-3xl mt-6">
        {kind === "terms" ? "Terms of Service" : "Privacy Policy"}
      </h1>
      <p className="text-xs text-muted-foreground mt-1">Last updated: [DATE]</p>
      {sections.map((s) => (
        <section key={s.title} className="mt-6">
          <h2 className="font-display font-bold text-lg">{s.title}</h2>
          {s.body.map((b, i) => (
            <p key={i} className="text-sm text-muted-foreground leading-relaxed mt-2">
              {b}
            </p>
          ))}
        </section>
      ))}
    </main>
  );
};

export default Legal;
