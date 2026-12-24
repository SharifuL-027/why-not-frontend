import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { coverDetails } from "../../data/realReports";
import { fetchResult } from "../api/instruments";
import CfiBdReportPage from "./CfiBdReportPage";
import { sampleCfiBdReportData } from "./sampleData";
import type { CfiBdReportData } from "./types";
import ReportCover from "../ReportCover";

const EMPTY_REPORT: CfiBdReportData = {
  instrumentSlug: "cfi-bd",
  reportNumber: "CFI-BD",
  participantName: "Participant",
  date: "N/A",
  hollandCode: [],
  typeLabels: {},
  interest: {},
  confidence: {},
  values: {},
  occupations: [],
  training: [],
  crossCuttingSkills: [],
  pathways: [],
  subjects: [],
  resources: { courses: [], youtube: [] },
  activities: [],
  preferences: [],
  international: [],
  scholarships: [],
  gaps: [],
  clarity: 0,
  consistency: 0,
  clarityVerdict: "N/A",
  strengthenNow: { en: [], bn: [] },
  occupationCount: 0,
  partAConfigured: 0,
  partATotal: 0,
  matchWeights: { interest: 45, confidence: 30, values: 25 },
};

function list<T>(value: unknown): T[] {
  return Array.isArray(value) ? value : [];
}

function normalizeResult(result: Record<string, any>, response: Record<string, any> | undefined, responseId: string): CfiBdReportData {
  const personal = response?.personalInfo || {};
  const types = ["R", "I", "A", "S", "E", "C"];
  const typeLabels = Object.fromEntries(types.map((code) => [code, {
    en: result.typeLabels_en?.[code] || code,
    bn: result.typeLabels_bn?.[code] || code,
  }]));
  const occupations = list<Record<string, any>>(result.matches).map((item) => ({
    name: item.name_en || item.name_bn || "Occupation",
    nameBn: item.name_bn || item.name_en || "পেশা",
    score: Math.round(Number(item.match) || 0),
    band: item.band?.label_en || "Worth exploring",
    bandBn: item.band?.label_bn || "অন্বেষণযোগ্য",
    cluster: item.cluster || "N/A",
  }));
  const training = list<Record<string, any>>(result.training).flatMap((section) =>
    list<Record<string, any>>(section.entries).map((entry) => ({
      title: entry.en || entry.bn || section.cluster || "N/A",
      titleBn: entry.bn || entry.en || section.cluster || "N/A",
      provider: entry.provider || "N/A",
      duration: entry.dur || "N/A",
    }))
  );
  const pathways = list<Record<string, any>>(result.pathways).map((item) => ({
    step: item.step_en || item.step || "N/A",
    stepBn: item.step_bn || item.step_en || "N/A",
    route: item.route_en || item.route || "N/A",
    routeBn: item.route_bn || item.route_en || "N/A",
    institution: item.institution_en || item.institution || "N/A",
    institutionBn: item.institution_bn || item.institution_en || "N/A",
  }));
  const subjects = list<Record<string, any>>(result.subjects).map((item) => ({
    subject: item.subject_en || item.subject || "N/A",
    subjectBn: item.subject_bn || item.subject_en || "N/A",
    entry: item.entry_en || item.entry || "N/A",
    entryBn: item.entry_bn || item.entry_en || "N/A",
    leads: item.leads_en || item.leads || "N/A",
    leadsBn: item.leads_bn || item.leads_en || "N/A",
  }));
  const rawResources = result.resources || result.online || {};
  const mapResource = (item: Record<string, any>) => ({
    name: item.name || "N/A",
    access: item.access_en || item.access || "N/A",
    accessBn: item.access_bn || item.access_en || "N/A",
    use: item.use_en || item.use || "N/A",
    useBn: item.use_bn || item.use_en || "N/A",
  });
  const preferences = list<Record<string, any>>(result.preferences).map((item) => ({
    trait: item.trait_en || item.trait || "N/A",
    traitBn: item.trait_bn || item.trait_en || "N/A",
    tendency: item.tendency_en || item.tendency || "N/A",
    tendencyBn: item.tendency_bn || item.tendency_en || "N/A",
  }));
  const activities = list<Record<string, any>>(result.activities).map((item) => ({
    type: item.type_en || item.type || "N/A",
    typeBn: item.type_bn || item.type_en || "N/A",
    recommendation: item.recommendation_en || item.recommendation || "N/A",
    recommendationBn: item.recommendation_bn || item.recommendation_en || "N/A",
  }));
  const international = list<Record<string, any>>(result.overseas?.sections).flatMap((section) =>
    list<Record<string, any>>(section.routes).map((route) => ({
      title: route.t || section.cluster || "N/A",
      titleBn: route.t || section.cluster || "N/A",
      authority: route.auth || "N/A",
      scope: route.scope || "N/A",
      scopeBn: route.scope || "N/A",
    }))
  );
  const scholarships = list<Record<string, any>>(result.overseas?.scholarships).map((item) => ({
    name: item.name_en || item.name || "N/A",
    nameBn: item.name_bn || item.name || "N/A",
    where: item.where_en || item.where || "N/A",
    whereBn: item.where_bn || item.where || "N/A",
    note: item.note_en || item.note || "N/A",
    noteBn: item.note_bn || item.note || "N/A",
  }));
  const resourceCourses = list<Record<string, any>>(rawResources.courses).map(mapResource);
  const resourceYoutube = list<Record<string, any>>(rawResources.youtube).map(mapResource);
  const strengthen = result.strengthenNow || { en: [], bn: [] };

  return {
    ...EMPTY_REPORT,
    reportNumber: `CFI-${responseId.slice(-8).toUpperCase()}`,
    participantName: personal.name || "Participant",
    date: response?.submittedAt ? new Date(response.submittedAt).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" }) : "N/A",
    typeLabels,
    hollandCode: list<string>(result.hollandCode),
    interest: result.interest && typeof result.interest === "object" ? result.interest : {},
    confidence: result.confidence && typeof result.confidence === "object" ? result.confidence : {},
    values: result.values && typeof result.values === "object" ? result.values : {},
    occupations,
    training,
    crossCuttingSkills: list<Record<string, any>>(result.crossCuttingSkills).map((item) => ({
      ...item,
      en: item.en || item.name_en || item.key || "N/A",
      bn: item.bn || item.name_bn || item.key || "N/A",
    })),
    pathways,
    subjects,
    resources: { courses: resourceCourses, youtube: resourceYoutube },
    activities,
    preferences,
    international,
    scholarships,
    gaps: list(result.gaps),
    clarity: Number.isFinite(result.clarity) ? result.clarity : 0,
    consistency: Number.isFinite(result.coherence) ? result.coherence : 0,
    clarityVerdict: result.clarityVerdict || "N/A",
    strengthenNow: { en: list<string>(strengthen.en), bn: list<string>(strengthen.bn) },
    occupationCount: Number.isFinite(result.occupationCount) ? result.occupationCount : 0,
    partAConfigured: Number.isFinite(result.partAConfigured) ? result.partAConfigured : 0,
    partATotal: Number.isFinite(result.partATotal) ? result.partATotal : 0,
  };
}

export default function CfiBdStandalone() {
  const { responseId } = useParams<{ responseId?: string }>();
  const [data, setData] = useState<CfiBdReportData | null>(responseId ? null : sampleCfiBdReportData);
  const [error, setError] = useState("");
  const [personal, setPersonal] = useState<any>();

  useEffect(() => {
    setData(responseId ? null : sampleCfiBdReportData);
    setError("");
    if (!responseId) return;
    fetchResult(responseId).then((res) => {
      const instrumentSlug = res.response?.instrumentSlug ?? res.instrumentSlug;
      if (instrumentSlug !== "cfi-bd") throw new Error("This response does not belong to CFI-BD.");
      if (!res.result) throw new Error("CFI-BD result is unavailable.");
      setPersonal(res.response?.personalInfo);
      setData(normalizeResult(res.result, res.response, responseId));
    }).catch((err) => setError(err instanceof Error ? err.message : "Unable to load the CFI-BD report."));
  }, [responseId]);

  if (error) return <div className="flex min-h-screen items-center justify-center bg-stone-100 p-6"><div className="rounded-xl bg-white p-5 sm:p-8 text-center shadow"><h1 className="text-xl font-bold text-red-800">CFI BD report unavailable</h1><p className="mt-2 text-sm text-stone-600">{error}</p><Link className="mt-5 inline-block text-sm font-bold text-amber-700" to="/tests">Return to assessments</Link></div></div>;
  if (!data) return <div className="flex min-h-screen items-center justify-center bg-stone-100 text-sm text-stone-600">Generating CFI BD report…</div>;
  return <ReportCover {...coverDetails(personal)} isSample={!responseId} reportType="cfi" name={data.participantName} date={data.date} reportId={data.reportNumber}><div><div className="mx-auto flex max-w-[210mm] justify-between px-4 py-3 text-xs print:hidden"><Link to="/tests" className="font-bold text-stone-500">← Return to assessments</Link><span className="font-mono text-stone-400">Standalone Engine: CFI BD</span></div><CfiBdReportPage data={data} /></div></ReportCover>;
}
