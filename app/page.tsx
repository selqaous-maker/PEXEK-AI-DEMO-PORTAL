"use client";

import { FormEvent, useEffect, useMemo, useRef, useState } from "react";

type IndustryKey = "dentaire" | "immobilier" | "restaurant" | "beaute" | "auto";

type IndustryContent = {
  label: string;
  headline: string;
  useCases: [string, string, string];
  roi: string;
};

type LandingParams = {
  agentId: string;
  client: string;
  biz: string;
  industry: IndustryKey;
  trial: number;
  lang: string;
  wa: string;
};

type TrialFormState = {
  firstName: string;
  business: string;
  email: string;
  whatsapp: string;
  industry: IndustryKey;
};

type MetricItem = {
  label: string;
  value: number;
  prefix?: string;
  suffix?: string;
};

declare global {
  interface Window {
    VG_CONFIG?: {
      ID: string;
      region: "na";
      render: "bottom-right";
      stylesheets: string[];
    };
  }
}

const INDUSTRIES: Record<IndustryKey, IndustryContent> = {
  dentaire: {
    label: "Dentaire",
    headline: "Ne perdez plus les appels pour urgences et devis dentaires",
    useCases: [
      "Réponse automatique aux demandes d'urgence 24/7",
      "Qualification des patients avant rappel du cabinet",
      "Prise de rendez-vous et suivi WhatsApp instantané"
    ],
    roi: "ROI moyen: +31 rendez-vous/mois récupérés"
  },
  immobilier: {
    label: "Immobilier",
    headline: "Transformez les demandes de biens en visites planifiées",
    useCases: [
      "Qualification budget, zone et type de bien en moins de 60 secondes",
      "Relance automatique des prospects inactifs",
      "Transmission des leads chauds à votre équipe commerciale"
    ],
    roi: "ROI moyen: +2.4 ventes qualifiées par mois"
  },
  restaurant: {
    label: "Restaurant",
    headline: "Convertissez les messages en réservations confirmées",
    useCases: [
      "Gestion instantanée des réservations et demandes spéciales",
      "Réponses automatiques pour menus, horaires et événements",
      "Collecte de préférences clients pour fidélisation"
    ],
    roi: "ROI moyen: +18 tables/semaine récupérées"
  },
  beaute: {
    label: "Beauté",
    headline: "Ne laissez plus filer aucune demande de prestation",
    useCases: [
      "Réservation de soins avec disponibilité en direct",
      "Qualification du besoin avant mise en relation",
      "Relances automatiques pour promotions et rappels"
    ],
    roi: "ROI moyen: +42% de créneaux remplis"
  },
  auto: {
    label: "Auto",
    headline: "Capturez chaque demande de devis ou rendez-vous atelier",
    useCases: [
      "Qualification du type de véhicule et du besoin",
      "Réponse instantanée aux demandes de devis",
      "Prise de rendez-vous atelier sans attente téléphonique"
    ],
    roi: "ROI moyen: +27 interventions/mois ajoutées"
  }
};

const INDUSTRY_OPTIONS = Object.keys(INDUSTRIES) as IndustryKey[];

const SOCIAL_MESSAGES = [
  "• +87% de leads captés dès le 1er mois",
  "• Réponse instantanée en moins de 2 secondes",
  "• Activation en 24h, sans intégration lourde",
  "• Test gratuit 3 jours sans engagement",
  "• Déjà utilisé par des équipes commerciales au Maroc"
];

const TIMELINE = [
  {
    title: "1. Activez votre agent Convocore",
    text: "PEXEK connecte SARA à votre point de contact en quelques minutes."
  },
  {
    title: "2. Personnalisez vos scénarios",
    text: "Messages, qualification et transfert sont adaptés à votre activité."
  },
  {
    title: "3. SARA répond instantanément",
    text: "Chaque prospect reçoit une réponse et passe au bon niveau de priorité."
  },
  {
    title: "4. Recevez des leads qualifiés",
    text: "Votre équipe récupère uniquement les conversations prêtes à convertir."
  }
];

const TESTIMONIALS = [
  {
    quote:
      "\"En 2 semaines, SARA a rattrapé des prospects qu'on perdait chaque soir. Nos visites ont bondi.\"",
    author: "Nadia, agence immobilière"
  },
  {
    quote:
      "\"Avant, on manquait les demandes après 19h. Maintenant, chaque message reçoit une réponse directe.\"",
    author: "Youssef, clinique dentaire"
  },
  {
    quote:
      "\"Le test gratuit nous a convaincus en 48h: plus de réservations sans augmenter le staff.\"",
    author: "Salma, restaurant premium"
  }
];

const formatMAD = (value: number) =>
  new Intl.NumberFormat("fr-MA", {
    maximumFractionDigits: 0
  }).format(Math.round(value));

const normalizeIndustry = (value: string | null): IndustryKey => {
  const raw = (value || "").toLowerCase().trim();
  if (raw.includes("dent")) return "dentaire";
  if (raw.includes("rest")) return "restaurant";
  if (raw.includes("beaut") || raw.includes("beauté")) return "beaute";
  if (raw.includes("auto")) return "auto";
  return "immobilier";
};

const sanitizeWhatsApp = (value: string) => value.replace(/[^\d]/g, "");

const defaults = (): LandingParams => ({
  agentId: process.env.NEXT_PUBLIC_DEFAULT_AGENT_ID || "DEFAULT_AGENT_ID",
  client: "vous",
  biz: "votre entreprise",
  industry: "immobilier",
  trial: 0,
  lang: "fr",
  wa: "212600000000"
});

function useCountUp(target: number, start: boolean, duration = 1200) {
  const [value, setValue] = useState(0);

  useEffect(() => {
    if (!start) return;

    let raf = 0;
    const startTs = performance.now();

    const tick = (now: number) => {
      const progress = Math.min((now - startTs) / duration, 1);
      setValue(Math.round(target * progress));
      if (progress < 1) {
        raf = requestAnimationFrame(tick);
      }
    };

    raf = requestAnimationFrame(tick);

    return () => cancelAnimationFrame(raf);
  }, [duration, start, target]);

  return value;
}

function MetricCard({ item }: { item: MetricItem }) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [visible, setVisible] = useState(false);
  const count = useCountUp(item.value, visible);

  useEffect(() => {
    if (!ref.current) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.35 }
    );

    observer.observe(ref.current);

    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className="fade-up rounded-2xl border border-[var(--border)] bg-[rgba(10,22,40,0.86)] p-5 text-center"
    >
      <div className="text-3xl font-extrabold text-[var(--cyan)]">
        {item.prefix}
        {count}
        {item.suffix}
      </div>
      <p className="mt-2 text-sm text-[var(--muted)]">{item.label}</p>
    </div>
  );
}

export default function Page() {
  const [landingParams, setLandingParams] = useState<LandingParams>(defaults);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [selectedIndustry, setSelectedIndustry] = useState<IndustryKey>("immobilier");

  const [volume, setVolume] = useState(300);
  const [missedRate, setMissedRate] = useState(40);
  const [averageValue, setAverageValue] = useState(3000);

  const [trialForm, setTrialForm] = useState<TrialFormState>({
    firstName: "",
    business: "",
    email: "",
    whatsapp: "",
    industry: "immobilier"
  });
  const [submitState, setSubmitState] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [submitMessage, setSubmitMessage] = useState("");

  const [countdownMs, setCountdownMs] = useState<number | null>(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const parsed: LandingParams = {
      agentId: params.get("id") || process.env.NEXT_PUBLIC_DEFAULT_AGENT_ID || "DEFAULT_AGENT_ID",
      client: params.get("client") || "vous",
      biz: params.get("biz") || "votre entreprise",
      industry: normalizeIndustry(params.get("industry")),
      trial: Number(params.get("trial") || 0),
      lang: params.get("lang") || "fr",
      wa: sanitizeWhatsApp(params.get("wa") || "212600000000") || "212600000000"
    };

    setLandingParams(parsed);
    setSelectedIndustry(parsed.industry);
    setTrialForm((current) => ({ ...current, industry: parsed.industry }));
  }, []);

  useEffect(() => {
    const elements = Array.from(document.querySelectorAll<HTMLElement>(".fade-up"));
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("in-view");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.2 }
    );

    elements.forEach((el) => observer.observe(el));

    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    window.VG_CONFIG = {
      ID:
        new URLSearchParams(window.location.search).get("id") ||
        process.env.NEXT_PUBLIC_DEFAULT_AGENT_ID ||
        "DEFAULT_AGENT_ID",
      region: "na",
      render: "bottom-right",
      stylesheets: ["https://vg-bunny-cdn.b-cdn.net/vg_live_build/styles.css"]
    };

    if (!document.getElementById("vg-convocore-script")) {
      const script = document.createElement("script");
      script.id = "vg-convocore-script";
      script.src = "https://vg-bunny-cdn.b-cdn.net/vg_live_build/vg_bundle.js";
      script.defer = true;
      document.body.appendChild(script);
    }
  }, []);

  useEffect(() => {
    if (landingParams.trial <= 0 || !landingParams.agentId) {
      setCountdownMs(null);
      return;
    }

    const key = `pexek-countdown-${landingParams.agentId}`;
    const now = Date.now();
    const durationMs = landingParams.trial * 60 * 1000;
    const saved = Number(localStorage.getItem(key) || 0);
    const finalTs = saved > now ? saved : now + durationMs;

    localStorage.setItem(key, String(finalTs));
    setCountdownMs(Math.max(finalTs - now, 0));

    const interval = window.setInterval(() => {
      const left = Math.max(finalTs - Date.now(), 0);
      setCountdownMs(left);
      if (left <= 0) {
        window.clearInterval(interval);
      }
    }, 1000);

    return () => window.clearInterval(interval);
  }, [landingParams.agentId, landingParams.trial]);

  const openWidget = () => {
    setTimeout(() => {
      const btn =
        document.querySelector("#VG_OVERLAY_CONTAINER button") ||
        document.querySelector('[class*="vg"] button');
      if (btn) (btn as HTMLButtonElement).click();
    }, 300);
  };

  const openDemoAndWidget = () => {
    const demo = document.getElementById("demo");
    demo?.scrollIntoView({ behavior: "smooth", block: "start" });
    setTimeout(() => openWidget(), 800);
  };

  const whatsappLink = (context: string) =>
    `https://wa.me/${landingParams.wa}?text=${encodeURIComponent(`Bonjour PEXEK, ${context}`)}`;

  const leadsMissed = Math.round(volume * (missedRate / 100));
  const lostRevenue = leadsMissed * averageValue;
  const recoveredRevenue = lostRevenue * 0.7;
  const roiFactor = recoveredRevenue / 497;

  const formattedCountdown = useMemo(() => {
    if (!countdownMs || countdownMs <= 0) return null;
    const total = Math.floor(countdownMs / 1000);
    const hours = Math.floor(total / 3600);
    const minutes = Math.floor((total % 3600) / 60);
    const seconds = total % 60;
    return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
  }, [countdownMs]);

  const handleTrialSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitState("loading");
    setSubmitMessage("");

    try {
      const response = await fetch("/api/trial", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          ...trialForm,
          agentId: landingParams.agentId,
          source: "pexek-single-page"
        })
      });

      const result = (await response.json()) as { message?: string };

      if (!response.ok) {
        throw new Error(result.message || "Envoi impossible pour le moment.");
      }

      setSubmitState("success");
      setSubmitMessage("✓ Demande reçue! Salah vous contacte dans l'heure sur WhatsApp.");

      window.open(
        whatsappLink(`je viens de demander mon essai gratuit pour ${trialForm.business}.`),
        "_blank",
        "noopener,noreferrer"
      );

      setTrialForm((current) => ({ ...current, firstName: "", business: "", email: "", whatsapp: "" }));
    } catch (error) {
      setSubmitState("error");
      setSubmitMessage(error instanceof Error ? error.message : "Erreur inattendue.");
    }
  };

  return (
    <main className="pb-16">
      <header className="fixed inset-x-0 top-0 z-40 border-b border-[var(--border)] bg-[rgba(5,14,31,0.74)] backdrop-blur-xl">
        <nav className="mx-auto flex h-14 w-full max-w-6xl items-center justify-between px-4 md:px-6" aria-label="Navigation principale">
          <a href="#top" className="flex items-center gap-2" aria-label="PEXEK accueil">
            <svg width="28" height="28" viewBox="0 0 28 28" fill="none" aria-hidden="true">
              <rect x="2" y="2" width="24" height="24" rx="7" stroke="var(--cyan)" strokeWidth="2" />
              <path d="M8 19V9h6.8c2.5 0 4.2 1.2 4.2 3.4 0 2.2-1.7 3.5-4.2 3.5h-3.2V19H8Z" fill="var(--white)" />
            </svg>
            <span className="font-bold tracking-wide">PEXEK</span>
          </a>

          <button
            type="button"
            className="rounded-md border border-[var(--border)] p-2 text-[var(--white)] md:hidden"
            aria-label="Ouvrir le menu"
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((prev) => !prev)}
          >
            <span className="block h-0.5 w-5 bg-current" />
            <span className="mt-1 block h-0.5 w-5 bg-current" />
            <span className="mt-1 block h-0.5 w-5 bg-current" />
          </button>

          <div className="hidden items-center gap-5 text-sm md:flex">
            <a href="#demo" className="text-[var(--muted)] transition hover:text-[var(--white)]">
              Voir la démo
            </a>
            <a
              href={whatsappLink("je veux activer SARA pour mon équipe.")}
              target="_blank"
              rel="noreferrer"
              className="shimmer-btn rounded-xl bg-[var(--cyan)] px-4 py-2 font-semibold text-[#04243a] transition hover:brightness-110"
            >
              Activer SARA
            </a>
          </div>
        </nav>
        {mobileOpen && (
          <div className="border-t border-[var(--border)] bg-[rgba(5,14,31,0.96)] px-4 py-3 md:hidden">
            <a href="#demo" onClick={() => setMobileOpen(false)} className="block py-2 text-[var(--muted)]">
              Voir la démo
            </a>
            <a
              href={whatsappLink("je veux activer SARA pour mon équipe.")}
              target="_blank"
              rel="noreferrer"
              className="mt-2 block rounded-lg bg-[var(--cyan)] px-3 py-2 text-center font-semibold text-[#04243a]"
              onClick={() => setMobileOpen(false)}
            >
              Activer SARA
            </a>
          </div>
        )}
      </header>

      <section id="top" className="mx-auto max-w-6xl px-4 pt-28 md:px-6 md:pt-32">
        <div className="fade-up inline-flex items-center gap-2 rounded-full border border-[var(--border)] bg-[rgba(10,22,40,0.9)] px-4 py-2 text-sm text-[var(--white)]">
          <span className="pulse-dot" aria-hidden="true" />
          Bonjour {landingParams.client} — SARA est prête pour {landingParams.biz}
        </div>

        <p className="fade-up mt-5 text-sm text-[var(--cyan)]">SARA pour {landingParams.biz} est prête.</p>

        <h1 className="fade-up mt-3 text-4xl font-extrabold leading-[1.05] md:text-6xl">
          Ne Perdez Plus
          <br />
          <span className="text-[var(--cyan)]">Aucun Lead.</span>
        </h1>

        <p className="fade-up mt-4 max-w-3xl text-base text-[var(--muted)] md:text-lg">
          Vos prospects écrivent, appellent, puis disparaissent. SARA répond instantanément, qualifie, relance et envoie
          les conversations à forte intention directement à votre équipe.
        </p>

        <div className="fade-up mt-7 flex flex-col gap-3 sm:flex-row">
          <button
            type="button"
            onClick={openDemoAndWidget}
            className="shimmer-btn rounded-xl bg-[var(--cyan)] px-6 py-3 text-base font-semibold text-[#04243a] transition hover:brightness-110"
          >
            Tester SARA Maintenant
          </button>
          <a
            href={whatsappLink("je veux un plan stratégique pour activer SARA rapidement.")}
            target="_blank"
            rel="noreferrer"
            className="rounded-xl border border-[var(--border)] bg-[rgba(10,22,40,0.8)] px-6 py-3 text-base font-medium text-[var(--white)] transition hover:border-[var(--cyan)]"
          >
            Demander un plan stratégique sur WhatsApp
          </a>
        </div>

        <div className="fade-up mt-10 grid grid-cols-2 gap-4 rounded-2xl border border-[var(--border)] bg-[rgba(10,22,40,0.65)] p-4 md:grid-cols-4 md:gap-0 md:p-6">
          {[
            { label: "Leads captés", value: "87%" },
            { label: "Temps réponse", value: "<2s" },
            { label: "Disponibilité", value: "24/7" },
            { label: "Test gratuit", value: "3 jours" }
          ].map((stat, index) => (
            <div
              key={stat.label}
              className={`text-center ${index < 3 ? "md:border-r md:border-[var(--border)]" : ""} ${index % 2 === 0 ? "border-r border-[var(--border)] md:border-r-0" : ""}`}
            >
              <div className="text-2xl font-bold text-[var(--gold)]">{stat.value}</div>
              <p className="text-sm text-[var(--muted)]">{stat.label}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-12 border-y border-[var(--border)] bg-[rgba(0,212,255,0.1)] py-3">
        <div className="marquee text-sm font-medium text-[#022330]">
          <div className="marquee-track">
            {SOCIAL_MESSAGES.map((message) => (
              <span key={`a-${message}`}>{message}</span>
            ))}
          </div>
          <div className="marquee-track" aria-hidden="true">
            {SOCIAL_MESSAGES.map((message) => (
              <span key={`b-${message}`}>{message}</span>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto mt-16 max-w-6xl px-4 md:px-6">
        <div className="fade-up text-center">
          <h2 className="text-3xl font-bold md:text-4xl">Choisissez votre secteur</h2>
          <p className="mt-3 text-[var(--muted)]">SARA s'adapte à vos cas d'usage en quelques clics.</p>
        </div>

        <div className="mt-7 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {INDUSTRY_OPTIONS.map((key) => {
            const selected = selectedIndustry === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => setSelectedIndustry(key)}
                className={`fade-up rounded-xl border px-4 py-4 text-left transition ${
                  selected
                    ? "border-[var(--cyan)] bg-[rgba(0,212,255,0.1)] shadow-[0_0_24px_rgba(0,212,255,0.15)]"
                    : "border-[var(--border)] bg-[rgba(10,22,40,0.75)] hover:border-[rgba(0,212,255,0.4)]"
                }`}
              >
                <p className="text-base font-semibold">{INDUSTRIES[key].label}</p>
              </button>
            );
          })}
        </div>

        <article
          key={selectedIndustry}
          className="fade-up mt-6 rounded-2xl border border-[var(--border)] bg-[rgba(10,22,40,0.82)] p-6 transition-all duration-300"
        >
          <h3 className="text-2xl font-bold">{INDUSTRIES[selectedIndustry].headline}</h3>
          <ul className="mt-4 space-y-2 text-[var(--muted)]">
            {INDUSTRIES[selectedIndustry].useCases.map((point) => (
              <li key={point} className="flex items-start gap-2">
                <span className="mt-2 h-1.5 w-1.5 rounded-full bg-[var(--cyan)]" />
                <span>{point}</span>
              </li>
            ))}
          </ul>
          <p className="mt-5 inline-flex rounded-lg bg-[rgba(245,200,66,0.13)] px-3 py-1 text-sm font-semibold text-[var(--gold)]">
            {INDUSTRIES[selectedIndustry].roi}
          </p>
        </article>
      </section>

      <section id="demo" className="mx-auto mt-16 max-w-6xl px-4 md:px-6">
        <div className="fade-up inline-flex items-center gap-2 rounded-full border border-[rgba(245,200,66,0.4)] bg-[rgba(245,200,66,0.08)] px-4 py-2 text-sm text-[var(--gold)]">
          <span className="pulse-dot" aria-hidden="true" />
          SARA EST EN LIGNE
        </div>
        <h2 className="fade-up mt-4 text-3xl font-bold md:text-4xl">Testez la conversation en direct</h2>
        <p className="fade-up mt-3 max-w-3xl text-[var(--muted)]">
          Lancez la démo pour simuler une vraie interaction client. En moins d'une minute, vous voyez exactement comment
          SARA convertit vos demandes entrantes.
        </p>

        <div className="fade-up mx-auto mt-8 w-full max-w-[800px] rounded-3xl border border-[var(--border)] bg-[rgba(10,22,40,0.88)] p-6 shadow-[0_24px_60px_rgba(1,8,16,0.45)] demo-glow">
          <div className="mb-6 flex items-center justify-between rounded-xl border border-[var(--border)] bg-[rgba(5,14,31,0.7)] px-4 py-3">
            <span className="text-sm text-[var(--muted)]">Statut du moteur conversationnel</span>
            <span className="text-sm font-semibold text-[var(--gold)]">Connecté • Prêt</span>
          </div>

          <button
            type="button"
            onClick={openWidget}
            className="shimmer-btn w-full rounded-2xl bg-[var(--cyan)] px-6 py-5 text-lg font-bold text-[#052033] transition hover:brightness-110"
          >
            Lancer la conversation avec SARA 🚀
          </button>

          <div className="mt-5 flex flex-wrap justify-center gap-2 text-sm">
            {[
              "Aucune installation",
              "Gratuit 3 jours",
              "Réponse immédiate"
            ].map((chip) => (
              <span
                key={chip}
                className="rounded-full border border-[var(--border)] bg-[rgba(5,14,31,0.7)] px-3 py-1 text-[var(--muted)]"
              >
                {chip}
              </span>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto mt-16 max-w-6xl px-4 md:px-6">
        <div className="fade-up">
          <h2 className="text-3xl font-bold md:text-4xl">Calculez votre revenu récupérable</h2>
          <p className="mt-2 text-[var(--muted)]">Ajustez vos chiffres, voyez instantanément ce que SARA peut sauver.</p>
        </div>

        <div className="mt-6 grid gap-6 lg:grid-cols-[1.2fr_1fr]">
          <div className="fade-up rounded-2xl border border-[var(--border)] bg-[rgba(10,22,40,0.82)] p-5">
            <label className="mb-2 block text-sm font-medium" htmlFor="volume">
              Appels / messages par mois: <span className="text-[var(--cyan)]">{volume}</span>
            </label>
            <input
              id="volume"
              className="range-base"
              type="range"
              min={50}
              max={2000}
              step={10}
              value={volume}
              onChange={(event) => setVolume(Number(event.target.value))}
            />

            <label className="mb-2 mt-6 block text-sm font-medium" htmlFor="missedRate">
              Taux de leads manqués (%): <span className="text-[var(--cyan)]">{missedRate}%</span>
            </label>
            <input
              id="missedRate"
              className="range-base"
              type="range"
              min={10}
              max={80}
              step={1}
              value={missedRate}
              onChange={(event) => setMissedRate(Number(event.target.value))}
            />

            <label className="mb-2 mt-6 block text-sm font-medium" htmlFor="avgValue">
              Valeur moyenne par lead (MAD): <span className="text-[var(--cyan)]">{formatMAD(averageValue)}</span>
            </label>
            <input
              id="avgValue"
              className="range-base"
              type="range"
              min={500}
              max={50000}
              step={100}
              value={averageValue}
              onChange={(event) => setAverageValue(Number(event.target.value))}
            />
          </div>

          <div className="fade-up rounded-2xl border border-[var(--border)] bg-[rgba(10,22,40,0.82)] p-5">
            <div className="space-y-4 text-sm">
              <p className="flex items-center justify-between border-b border-[var(--border)] pb-3">
                <span className="text-[var(--muted)]">Leads manqués</span>
                <span className="font-semibold">{formatMAD(leadsMissed)}</span>
              </p>
              <p className="flex items-center justify-between border-b border-[var(--border)] pb-3">
                <span className="text-[var(--muted)]">Revenu perdu</span>
                <span className="font-semibold text-red-400">{formatMAD(lostRevenue)} MAD</span>
              </p>
              <p className="flex items-center justify-between border-b border-[var(--border)] pb-3">
                <span className="text-[var(--muted)]">Récupérable avec SARA</span>
                <span className="font-semibold text-[var(--gold)]">{formatMAD(recoveredRevenue)} MAD</span>
              </p>
              <p className="flex items-center justify-between">
                <span className="text-[var(--muted)]">ROI estimé</span>
                <span className="text-xl font-bold text-[var(--cyan)]">×{roiFactor.toFixed(1)}</span>
              </p>
            </div>

            <p className="mt-5 text-xs text-[var(--muted)]">497 MAD/mois — moins qu'une secrétaire à temps partiel</p>
            <a
              href="#trial"
              className="mt-5 inline-flex rounded-xl bg-[var(--gold)] px-4 py-2 text-sm font-semibold text-[#2c2203] transition hover:brightness-110"
            >
              Activer mon essai gratuit
            </a>
          </div>
        </div>
      </section>

      <section className="mx-auto mt-16 max-w-6xl px-4 md:px-6">
        <div className="fade-up text-center">
          <h2 className="text-3xl font-bold md:text-4xl">Comment ça marche</h2>
        </div>

        <div className="mt-8 grid gap-4 md:grid-cols-4">
          {TIMELINE.map((step) => (
            <article
              key={step.title}
              className="fade-up rounded-2xl border border-[var(--border)] bg-[rgba(10,22,40,0.8)] p-5"
            >
              <h3 className="text-lg font-bold">{step.title}</h3>
              <p className="mt-2 text-sm text-[var(--muted)]">{step.text}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="mx-auto mt-16 max-w-6xl px-4 md:px-6">
        <div className="fade-up text-center">
          <h2 className="text-3xl font-bold md:text-4xl">Des résultats mesurables dès le premier mois</h2>
        </div>

        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { label: "Leads récupérés", value: 87, prefix: "+", suffix: "%" },
            { label: "Plus de conversions", value: 3, suffix: "×" },
            { label: "Temps de réponse", value: 2, prefix: "<", suffix: "s" },
            { label: "Disponibilité continue", value: 24, suffix: "/7" }
          ].map((item) => (
            <MetricCard key={item.label} item={item} />
          ))}
        </div>

        <div className="mt-8 grid gap-4 md:grid-cols-3">
          {TESTIMONIALS.map((testimonial) => (
            <blockquote
              key={testimonial.author}
              className="fade-up rounded-2xl border border-[var(--border)] bg-[rgba(10,22,40,0.8)] p-5"
            >
              <p className="text-sm text-[var(--white)]">{testimonial.quote}</p>
              <footer className="mt-3 text-xs text-[var(--muted)]">{testimonial.author}</footer>
            </blockquote>
          ))}
        </div>
      </section>

      <section id="trial" className="mx-auto mt-16 max-w-3xl px-4 md:px-6">
        <div className="fade-up rounded-3xl border border-[var(--border)] bg-[rgba(10,22,40,0.88)] p-6 md:p-8">
          <h2 className="text-3xl font-bold">Essayez SARA gratuitement pendant 3 jours</h2>
          <p className="mt-2 text-[var(--muted)]">Remplissez ce formulaire, on active votre essai guidé rapidement.</p>

          <form className="mt-6 space-y-4" onSubmit={handleTrialSubmit}>
            <div>
              <label htmlFor="firstName" className="mb-1 block text-sm">
                Prénom
              </label>
              <input
                id="firstName"
                className="input-base"
                value={trialForm.firstName}
                onChange={(event) => setTrialForm((prev) => ({ ...prev, firstName: event.target.value }))}
                required
                autoComplete="given-name"
              />
            </div>

            <div>
              <label htmlFor="business" className="mb-1 block text-sm">
                Business
              </label>
              <input
                id="business"
                className="input-base"
                value={trialForm.business}
                onChange={(event) => setTrialForm((prev) => ({ ...prev, business: event.target.value }))}
                required
                autoComplete="organization"
              />
            </div>

            <div>
              <label htmlFor="email" className="mb-1 block text-sm">
                Email
              </label>
              <input
                id="email"
                className="input-base"
                value={trialForm.email}
                onChange={(event) => setTrialForm((prev) => ({ ...prev, email: event.target.value }))}
                type="email"
                required
                autoComplete="email"
              />
            </div>

            <div>
              <label htmlFor="whatsapp" className="mb-1 block text-sm">
                WhatsApp
              </label>
              <input
                id="whatsapp"
                className="input-base"
                value={trialForm.whatsapp}
                onChange={(event) => setTrialForm((prev) => ({ ...prev, whatsapp: event.target.value }))}
                type="tel"
                required
                autoComplete="tel"
              />
            </div>

            <div>
              <label htmlFor="industry" className="mb-1 block text-sm">
                Secteur
              </label>
              <select
                id="industry"
                className="input-base"
                value={trialForm.industry}
                onChange={(event) =>
                  setTrialForm((prev) => ({ ...prev, industry: event.target.value as IndustryKey }))
                }
              >
                {INDUSTRY_OPTIONS.map((key) => (
                  <option key={key} value={key}>
                    {INDUSTRIES[key].label}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="submit"
              disabled={submitState === "loading"}
              className="shimmer-btn w-full rounded-xl bg-[var(--gold)] px-4 py-3 font-semibold text-[#352903] transition hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-70"
            >
              {submitState === "loading" ? "Activation en cours..." : "Activer mon essai SARA maintenant"}
            </button>
          </form>

          {submitMessage && (
            <p className={`mt-4 text-sm ${submitState === "error" ? "text-red-300" : "text-emerald-300"}`}>
              {submitMessage}
            </p>
          )}

          <div className="mt-6 flex flex-wrap gap-2 text-xs text-[var(--muted)]">
            {[
              "Sans carte bancaire",
              "Activation accompagnée",
              "Support WhatsApp dédié"
            ].map((badge) => (
              <span key={badge} className="rounded-full border border-[var(--border)] px-3 py-1">
                {badge}
              </span>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto mt-16 max-w-5xl px-4 md:px-6">
        <div className="fade-up rounded-3xl border border-[var(--border)] bg-[rgba(10,22,40,0.9)] p-7 text-center md:p-10">
          <h2 className="text-3xl font-bold md:text-4xl">Prêt à capter chaque lead dès aujourd'hui ?</h2>
          <p className="mt-3 text-[var(--muted)]">
            Lancez SARA maintenant et laissez votre équipe se concentrer sur la conversion, pas sur les appels manqués.
          </p>

          {formattedCountdown && (
            <p className="mt-4 inline-flex rounded-full bg-[rgba(245,200,66,0.15)] px-4 py-1 text-sm font-semibold text-[var(--gold)]">
              Offre essai prioritaire se termine dans {formattedCountdown}
            </p>
          )}

          <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
            <a
              href={whatsappLink("je souhaite activer SARA immédiatement.")}
              target="_blank"
              rel="noreferrer"
              className="shimmer-btn rounded-xl bg-[var(--cyan)] px-6 py-3 font-semibold text-[#032437] transition hover:brightness-110"
            >
              Parler à PEXEK sur WhatsApp
            </a>
            <a
              href="#demo"
              className="rounded-xl border border-[var(--border)] px-6 py-3 font-medium transition hover:border-[var(--cyan)]"
            >
              Revoir la démo
            </a>
          </div>
        </div>
      </section>

      <footer className="mx-auto mt-16 max-w-6xl border-t border-[var(--border)] px-4 pt-8 md:px-6">
        <div className="grid gap-6 md:grid-cols-3 md:items-center">
          <div className="flex items-center gap-2">
            <svg width="24" height="24" viewBox="0 0 28 28" fill="none" aria-hidden="true">
              <rect x="2" y="2" width="24" height="24" rx="7" stroke="var(--cyan)" strokeWidth="2" />
              <path d="M8 19V9h6.8c2.5 0 4.2 1.2 4.2 3.4 0 2.2-1.7 3.5-4.2 3.5h-3.2V19H8Z" fill="var(--white)" />
            </svg>
            <div>
              <p className="font-semibold">PEXEK</p>
              <p className="text-xs text-[var(--muted)]">Automatisation conversationnelle premium</p>
            </div>
          </div>

          <div className="flex flex-wrap gap-4 text-sm text-[var(--muted)] md:justify-center">
            <a href="#top" className="hover:text-[var(--white)]">
              Accueil
            </a>
            <a href="#demo" className="hover:text-[var(--white)]">
              Démo
            </a>
            <a href={whatsappLink("je souhaite contacter l'équipe PEXEK.")} target="_blank" rel="noreferrer" className="hover:text-[var(--white)]">
              Contact
            </a>
            <a href="#top" className="hover:text-[var(--white)]">
              Politique de confidentialité
            </a>
          </div>

          <div className="md:text-right">
            <a
              href={whatsappLink("je souhaite échanger avec un conseiller.")}
              target="_blank"
              rel="noreferrer"
              className="inline-flex rounded-xl bg-[var(--gold)] px-4 py-2 text-sm font-semibold text-[#382b05]"
            >
              WhatsApp PEXEK
            </a>
          </div>
        </div>

        <p className="mt-8 border-t border-[var(--border)] py-4 text-center text-xs text-[var(--muted)]">
          © 2026 PEXEK. Tous droits réservés.
        </p>
      </footer>
    </main>
  );
}
