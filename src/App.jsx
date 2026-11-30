import { useCallback, useState } from "react";
import { HomeEasyHero } from "./hero/HomeEasyHero.jsx";
import { Header } from "./components/Header.jsx";
import { Recommender } from "./components/Recommender.jsx";
import { Products } from "./components/Products.jsx";
import { Wallpaper } from "./components/Wallpaper.jsx";
import { ProcessSection } from "./components/ProcessSection.jsx";
import { ContactSection } from "./components/ContactSection.jsx";
import { MotionDebugPanel } from "./components/MotionDebugPanel.jsx";
import { AdvisorDialog } from "./components/AdvisorDialog.jsx";
import { normalizeAdvisorRequest } from "./advisor/request.js";

export function App() {
  const [advisorOpen, setAdvisorOpen] = useState(false);
  const [advisorRequest, setAdvisorRequest] = useState(null);
  const [answers, setAnswers] = useState({});
  const [selectionRequest, setSelectionRequest] = useState(null);
  const openAdvisorFor = useCallback((context) => {
    setAdvisorRequest(normalizeAdvisorRequest(context, answers));
    setAdvisorOpen(true);
  }, [answers]);
  const openAdvisor = useCallback(() => openAdvisorFor("Cotizar proyecto"), [openAdvisorFor]);
  const closeAdvisor = useCallback(() => setAdvisorOpen(false), []);
  const selectRecommendedProduct = useCallback((productId) => {
    setSelectionRequest({ productId, requestedAt: Date.now() });
  }, []);

  return (
    <>
      <a className="skip-link" href="#contenido">Ir al contenido</a>
      <Header openAdvisor={openAdvisor} />
      <main id="contenido" tabIndex={-1}>
        <HomeEasyHero openAdvisorFor={openAdvisorFor} />
        <Recommender onAnswersChange={setAnswers} onSelectProduct={selectRecommendedProduct} />
        <Products openAdvisorFor={openAdvisorFor} selectionRequest={selectionRequest} />
        <Wallpaper openAdvisorFor={openAdvisorFor} />
        <ProcessSection openAdvisorFor={openAdvisorFor} />
      </main>
      <ContactSection openAdvisorFor={openAdvisorFor} />
      <AdvisorDialog open={advisorOpen} request={advisorRequest} onClose={closeAdvisor} />
      <MotionDebugPanel />
    </>
  );
}
