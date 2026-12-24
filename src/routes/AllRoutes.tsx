import { Suspense, lazy } from "react";
import { Routes, Route, Outlet, Navigate, useParams } from "react-router-dom";
import ErrorBoundary from "../componnents/ErrorBoundary";
import PageLoader from "../componnents/PageLoader";
import Hero from "../componnents/Main/Hero";
import HowItWorks from "../componnents/Main/HowItworks";
import WhyItMatters from "../componnents/Main/WhyItMatters";
import WhatYouGet from "../componnents/Main/WhatYouGet";
import FAQ from "../componnents/Main/FAQ";
import Navbar from "../componnents/navbar/Navbar";
import Footer from "../componnents/Main/Footer";
import OpeningPost from "../componnents/Main/OpeningPost";
import ScrollToTop from "../componnents/ScrollToTop";

// Each page is downloaded when it is first opened; the home page is in the main file.
const InstrumentList = lazy(() => import("../componnents/Pages/Instrumentlist"));
const InstrumentDetailsPage = lazy(() => import("../componnents/Pages/Instrumentdetailspage"));
const Result = lazy(() => import("../componnents/Pages/Result"));
const Quiz = lazy(() => import("../componnents/Pages/Quiz"));
const AuthPage = lazy(() => import("../componnents/Auth/AuthPage"));
const AdminHome = lazy(() => import("../componnents/ADMIN/AdminHome"));
const AdminDashboard = lazy(() => import("../componnents/ADMIN/AdminDashboard"));
const AmBatteryList = lazy(() => import("../componnents/ADMIN/AmBattery/Ambatterylist"));
const AmBatteryCreate = lazy(() => import("../componnents/ADMIN/AmBattery/Ambatterycreate"));
const AmItemManager = lazy(() => import("../componnents/ADMIN/AmBattery/Amitemmanager"));
const AmBatteryQuiz = lazy(() => import("../componnents/Pages/AmBatteryQuiz"));
const AmBatteryResult = lazy(() => import("../componnents/Pages/Ambatteryresult"));
const AmBatteryListPublic = lazy(() => import("../componnents/Pages/Ambatterylistpublic"));
const AmBatteryDetailsPublic = lazy(() => import("../componnents/Pages/AmBatteryDetailsPublic"));
const ImageQuizList = lazy(() => import("../componnents/ADMIN/ImageQuizList"));
const ImageQuizCreate = lazy(() => import("../componnents/ADMIN/ImageQuizCreate"));
const ImageQuizItemManager = lazy(() => import("../componnents/ADMIN/ImageQuizItemManager"));
const ImageQuizListPublic = lazy(() => import("../componnents/Pages/ImageQuizListPublic"));
const SampleReport = lazy(() => import("../componnents/Pages/SampleReport"));
const TestFees = lazy(() => import("../componnents/ADMIN/TestFees"));
const PaymentComplete = lazy(() => import("../componnents/Pages/PaymentComplete"));
const Sales = lazy(() => import("../componnents/ADMIN/Sales"));
const ImageQuizDetailsPublic = lazy(() => import("../componnents/Pages/ImageQuizDetailsPublic"));
const ImageQuizTake = lazy(() => import("../componnents/Pages/ImageQuizTake"));
const ImageQuizResult = lazy(() => import("../componnents/Pages/ImageQuizResult"));
const OnlineCounselling = lazy(() => import("../componnents/Pages/OnlineCounselling"));
const YoungGeneration = lazy(() => import("../componnents/Pages/YoungGenaration"));
const PsychologicalAwareness = lazy(() => import("../componnents/Pages/PsychologicalAwareness"));
const AboutUs = lazy(() => import("../componnents/Pages/AboutUs"));
const ArtTherapy = lazy(() => import("../componnents/Pages/ArtTherapy"));
const StandaloneMcrrReport = lazy(() => import("../componnents/Pages/StandaloneMcrrReport"));
const StandaloneRrsReport = lazy(() => import("../componnents/Pages/StandaloneRrsReport"));
const StandaloneMhsReport = lazy(() => import("../componnents/Pages/StandaloneMhsReport"));
const CfiBdStandalone = lazy(() => import("../componnents/CfiBdReport/CfiBdStandalone"));
const TermsOfService = lazy(() => import("../componnents/Legal/TermsOfService"));
const PrivacyPolicy = lazy(() => import("../componnents/Legal/PrivacyPolicy"));
const RefundPolicy = lazy(() => import("../componnents/Legal/RefundPolicy"));
const SelectionSubmissions = lazy(() => import("../componnents/ADMIN/SelectionSubmissions"));
const IntelligenceSubmissions = lazy(() => import("../componnents/ADMIN/IntelligenceSubmissions"));
const Bookings = lazy(() => import("../componnents/ADMIN/Bookings"));
const ComingSoonList = lazy(() => import("../componnents/ADMIN/ComingSoon/ComingSoonList"));
const ComingSoonEditor = lazy(() => import("../componnents/ADMIN/ComingSoon/ComingSoonEditor"));
const CustomAssessmentDetails = lazy(() => import("../componnents/CustomAssessment/CustomAssessmentDetails"));
const CustomAssessmentQuiz = lazy(() => import("../componnents/CustomAssessment/CustomAssessmentQuiz"));
const CustomAssessmentResult = lazy(() => import("../componnents/CustomAssessment/CustomAssessmentResult"));
const NotFound = lazy(() => import("../componnents/Pages/NotFound"));

const OldAgeGroupRedirect = () => {
  const { band = "" } = useParams();
  return <Navigate to={`/image-quiz?age=${encodeURIComponent(band.replace(/-plus$/, "+"))}`} replace />;
};

const MainLayout = () => {
  return (
    // পুরো লেআউটটিকে একটি ফ্লেক্স কন্টেইনারে রাখা হয়েছে এবং নেভি ব্লু ব্যাকগ্রাউন্ড দেওয়া হয়েছে
    <div className="relative min-h-screen bg-[#F9F6F0] print:bg-white w-full flex flex-col">
      
      {/* Navbar/footer are left out of printed and emailed PDF reports */}
      <div className="print:hidden">
        <Navbar />
      </div>

      <div className="flex-1 flex flex-col lg:pl-80 w-full pt-[130px] lg:pt-0 print:pl-0 print:pt-0">
        <ScrollToTop/>
        
        <main className="flex-1 w-full min-h-screen relative">
          <ErrorBoundary>
            <Suspense fallback={<PageLoader />}>
              <Outlet />
            </Suspense>
          </ErrorBoundary>
        </main>

        <div className="print:hidden">
          <Footer />
        </div>
        
      </div>
</div>
  );
};

const AllRoutes = () => {
  return (
    <ErrorBoundary>
    <Suspense fallback={<PageLoader />}>
    <Routes>
      <Route element={<MainLayout />}>
        <Route
          path="/"
          element={
            <>
              <Hero />
              <OpeningPost/>
              <HowItWorks />
              <WhyItMatters />
              <WhatYouGet />
              <FAQ />
            </>
          }
        />
        <Route path="/counselling" element={<OnlineCounselling />} />
        <Route path="/young-generation" element={<YoungGeneration />} />
        <Route path="/awareness" element={<PsychologicalAwareness />} />
        <Route path="/contact" element={<AboutUs />} />
        <Route path="/about" element={<Navigate to="/contact" replace />} />
        <Route path="/arttherapy" element={<ArtTherapy/>} />

        {/* Legal & policy pages */}
        <Route path="/terms" element={<TermsOfService />} />
        <Route path="/privacy" element={<PrivacyPolicy />} />
        <Route path="/refunds" element={<RefundPolicy />} />
        {/* Sakib Start */}
        <Route path="/tests" element={<InstrumentList />} />
        <Route path="/tests/:slug" element={<InstrumentDetailsPage />} />
        <Route path="/tests/:slug/quiz" element={<Quiz />} />
        <Route path="/tests/:slug/result/:responseId" element={<Result />} />
        <Route path="/assessment/:slug" element={<CustomAssessmentDetails />} />
        <Route path="/assessment/:slug/quiz" element={<CustomAssessmentQuiz />} />
        <Route path="/assessment/:slug/result/:responseId" element={<CustomAssessmentResult />} />
        
        {/* AuthPage সাধারণত Navbar ছাড়াই দেখানো হয়, তাই চাইলে একে MainLayout এর বাইরে রাখতে পারেন।
            তবে আপনি যদি চান AuthPage এও Navbar থাকুক, তবে এখানেই ঠিক আছে। */}
        <Route path="/authpage" element={<AuthPage />} />
        
        <Route path="/selection" element={<AmBatteryListPublic />} />
        <Route path="/selection/:slug" element={<AmBatteryDetailsPublic />} />
        <Route path="/selection/:slug/quiz" element={<AmBatteryQuiz />} />
        <Route path="/image-quiz" element={<ImageQuizListPublic />} />
        {/* Old age-group pages: now a filter on the list */}
        <Route path="/image-quiz/age/:band" element={<OldAgeGroupRedirect />} />
        <Route path="/sample-report/:type/:slug" element={<SampleReport />} />
        <Route path="/payment/complete" element={<PaymentComplete />} />
        <Route path="/image-quiz/:slug" element={<ImageQuizDetailsPublic />} />
        <Route path="/image-quiz/:slug/quiz" element={<ImageQuizTake />} />
        <Route
          path="/image-quiz/:slug/result/:responseId"
          element={<ImageQuizResult />}
        />
        <Route
          path="/selection/:slug/result/:responseId"
          element={<AmBatteryResult />}
        />

        {/* Dedicated Standalone MCRR-BD Reporting Routes */}
        <Route path="/mcrr-report" element={<StandaloneMcrrReport />} />
        <Route path="/mcrr-report/:responseId" element={<StandaloneMcrrReport />} />

        {/* Dedicated Standalone RRS-24 Reporting Routes */}
        <Route path="/rrs-report" element={<StandaloneRrsReport />} />
        <Route path="/rrs-report/:responseId" element={<StandaloneRrsReport />} />

        {/* Dedicated Standalone MHS-BD Reporting Routes */}
        <Route path="/mhs-report" element={<StandaloneMhsReport />} />
        <Route path="/mhs-report/:responseId" element={<StandaloneMhsReport />} />
        <Route path="*" element={<NotFound />} />
      </Route>

      {/* Completely Isolated Fullscreen MCRR-BD Report Routes */}
      <Route path="/report/mcrr-bd" element={<StandaloneMcrrReport />} />
      <Route path="/report/mcrr-bd/:responseId" element={<StandaloneMcrrReport />} />

      {/* Completely Isolated Fullscreen RRS-24 Report Routes */}
      <Route path="/report/rrs-24" element={<StandaloneRrsReport />} />
      <Route path="/report/rrs-24/:responseId" element={<StandaloneRrsReport />} />

      {/* Completely Isolated Fullscreen MHS-BD Report Routes */}
      <Route path="/report/mhs-bd" element={<StandaloneMhsReport />} />
      <Route path="/report/mhs-bd/:responseId" element={<StandaloneMhsReport />} />

      {/* Completely Isolated Fullscreen CFI-BD Report Routes */}
      <Route path="/report/cfi-bd" element={<CfiBdStandalone />} />
      <Route path="/report/cfi-bd/:responseId" element={<CfiBdStandalone />} />

      {/* Admin Routes */}
      <Route path="dashboard/admin/why-not-you" element={<AdminHome />}>
        <Route index element={<AdminDashboard />} />
        <Route path="sales" element={<Sales />} />
        <Route path="fees" element={<TestFees />} />
        <Route path="bookings" element={<Bookings />} />
        <Route path="selection-submissions" element={<SelectionSubmissions />} />
        <Route path="intelligence-submissions" element={<IntelligenceSubmissions />} />
        <Route path="am-battery" element={<AmBatteryList />} />
        <Route path="am-battery/create" element={<AmBatteryCreate />} />
        <Route path="am-battery/:slug/items" element={<AmItemManager />} />
        <Route path="image-quiz" element={<ImageQuizList />} />
        <Route path="image-quiz/create" element={<ImageQuizCreate />} />
        <Route
          path="image-quiz/:slug/items"
          element={<ImageQuizItemManager />}
        />
        <Route path="coming-soon" element={<ComingSoonList />} />
        <Route path="coming-soon/create" element={<ComingSoonEditor />} />
        <Route path="coming-soon/:slug" element={<ComingSoonEditor />} />
      </Route>

      {/* Sakib end */}

    </Routes>
    </Suspense>
    </ErrorBoundary>
  );
};

export default AllRoutes;