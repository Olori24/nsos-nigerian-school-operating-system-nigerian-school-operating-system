import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Route, Switch, useLocation } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import { BiodataThemeToggle } from "./components/BiodataThemeToggle";
import type { BiodataAutofillProposal } from "./components/BiodataDocumentAutofill";
import { lazy, Suspense, useEffect, useState } from "react";
import EcosystemHome from "./pages/EcosystemHome";
import { isNsosPlatformHost } from "./lib/hostRouting";

// Landing first: the public home page must not download the whole school
// dashboard before it can paint. Every other route and heavy global widget
// loads on demand in its own chunk.
const Home = lazy(() => import("./pages/Home"));
const PlatformAdmin = lazy(() => import("./pages/PlatformAdmin"));
const PublicAdmissions = lazy(() => import("./pages/PublicAdmissions"));
const SchoolWebsite = lazy(() => import("./pages/SchoolWebsite"));
const DomainSchoolWebsite = lazy(() => import("./pages/DomainSchoolWebsite"));
const LeadCapture = lazy(() => import("./pages/LeadCapture"));
const NotFoundLazy = lazy(() => import("./pages/NotFound"));
const PrivacyPolicy = lazy(() =>
  import("./pages/LegalPages").then(m => ({ default: m.PrivacyPolicy }))
);
const TermsOfService = lazy(() =>
  import("./pages/LegalPages").then(m => ({ default: m.TermsOfService }))
);
const ContactPage = lazy(() =>
  import("./pages/LegalPages").then(m => ({ default: m.ContactPage }))
);
const SupportPage = lazy(() =>
  import("./pages/LegalPages").then(m => ({ default: m.SupportPage }))
);
const BiodataDocumentAutofill = lazy(() =>
  import("./components/BiodataDocumentAutofill").then(m => ({
    default: m.BiodataDocumentAutofill,
  }))
);
const InstallNSOSPrompt = lazy(() =>
  import("./components/InstallNSOSPrompt").then(m => ({
    default: m.InstallNSOSPrompt,
  }))
);
const NSOSUpdatePrompt = lazy(() =>
  import("./components/NSOSUpdatePrompt").then(m => ({
    default: m.NSOSUpdatePrompt,
  }))
);

function RouteFallback() {
  return (
    <main
      aria-busy="true"
      style={{
        minHeight: "100vh",
        display: "grid",
        placeItems: "center",
        background: "#041610",
        color: "#bbdbd0",
        fontFamily: "system-ui, sans-serif",
      }}
    >
      <p>Loading NSOS, Nigeria School Operating System...</p>
    </main>
  );
}

function Router() {
  const [location] = useLocation();
  useEffect(() => {
    if ("scrollRestoration" in window.history) window.history.scrollRestoration = "manual";
    window.scrollTo({ top: 0, left: 0, behavior: "instant" as ScrollBehavior });
  }, [location]);
  if (
    typeof window !== "undefined" &&
    !isNsosPlatformHost(window.location.hostname)
  )
    return (
      <Suspense fallback={<RouteFallback />}>
        <DomainSchoolWebsite />
      </Suspense>
    );
  return (
    <Suspense fallback={<RouteFallback />}>
    <Switch>
      <Route path="/" component={EcosystemHome} />
      <Route path="/admin" component={PlatformAdmin} />
      <Route path="/app" component={Home} />
      <Route path="/start" component={LeadCapture} />
      <Route path="/privacy" component={PrivacyPolicy} />
      <Route path="/terms" component={TermsOfService} />
      <Route path="/contact" component={ContactPage} />
      <Route path="/support" component={SupportPage} />
      <Route path="/apply/:shortCode" component={PublicAdmissions} />
      <Route path="/school/:shortCode" component={SchoolWebsite} />
      <Route path="/404" component={NotFoundLazy} />
      <Route component={NotFoundLazy} />
    </Switch>
    </Suspense>
  );
}

type InternalAutofillTarget = "admission" | "student";

function InternalBiodataAutofillLauncher() {
  const [target, setTarget] = useState<InternalAutofillTarget | null>(null);
  useEffect(() => {
    const onTarget = (event: Event) =>
      setTarget(
        (event as CustomEvent<{ target: InternalAutofillTarget | null }>).detail
          ?.target ?? null
      );
    window.addEventListener("nsos:biodata-autofill-target", onTarget);
    return () =>
      window.removeEventListener("nsos:biodata-autofill-target", onTarget);
  }, []);
  if (!target) return null;
  const allowedKeys = (
    target === "admission"
      ? [
          "firstName",
          "lastName",
          "guardianName",
          "guardianPhone",
          "guardianEmail",
          "stateOfOrigin",
          "localGovernmentOfOrigin",
        ]
      : ["firstName", "lastName", "stateOfOrigin", "localGovernmentOfOrigin"]
  ) as Array<keyof BiodataAutofillProposal>;
  return (
    <div className="fixed bottom-5 left-5 z-[70] w-[min(28rem,calc(100vw-2.5rem))]">
      <Suspense fallback={null}>
      <BiodataDocumentAutofill
        allowedKeys={allowedKeys}
        onApply={values =>
          window.dispatchEvent(
            new CustomEvent("nsos:biodata-autofill-apply", {
              detail: { target, values },
            })
          )
        }
      />
      </Suspense>
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="light" switchable>
        <TooltipProvider>
          <Toaster />
          <Router />
          <Suspense fallback={null}>
            <InstallNSOSPrompt />
            <NSOSUpdatePrompt />
          </Suspense>
          <InternalBiodataAutofillLauncher />
          {/* Keep day and night clear of the mobile tab bar and landing CTA. Both bottom bars are about 5rem tall, so on phones and tablets the toggle sits above them and More stays fully tappable. */}
          <div className="fixed bottom-[calc(max(0.75rem,env(safe-area-inset-bottom))_+_5.75rem)] right-[max(1rem,env(safe-area-inset-right))] z-50 lg:bottom-5 lg:right-5 lg:z-[70]">
            <BiodataThemeToggle />
          </div>
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}
