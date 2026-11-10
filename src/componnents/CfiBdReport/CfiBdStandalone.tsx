import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { fetchResult } from "../api/instruments";
import CfiBdReportPage from "./CfiBdReportPage";
import { sampleCfiBdReportData } from "./sampleData";
import type { CfiBdReportData } from "./types";

const EMPTY_REPORT: CfiBdReportData = {
  instrumentSlug: "cfi-bd",
  reportNumber: "CFI-BD",
  participantName: "Participant",
  date: "—",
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
  clarityVerdict: "—",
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
    cluster: item.cluster || "—",
  }));
  const training = list<Record<string, any>>(result.training).flatMap((section) =>
    list<Record<string, any>>(section.entries).map((entry) => ({
      title: entry.en || entry.bn || section.cluster || "—",
      titleBn: entry.bn || entry.en || section.cluster || "—",
      provider: entry.provider || "—",
      duration: entry.dur || "—",
    }))
  );
  const pathways = list<Record<string, any>>(result.pathways).map((item) => ({
    step: item.step_en || item.step || "—",
    stepBn: item.step_bn || item.step_en || "—",
    route: item.route_en || item.route || "—",
    routeBn: item.route_bn || item.route_en || "—",
    institution: item.institution_en || item.institution || "—",
    institutionBn: item.institution_bn || item.institution_en || "—",
  }));
  const subjects = list<Record<string, any>>(result.subjects).map((item) => ({
    subject: item.subject_en || item.subject || "—",
    subjectBn: item.subject_bn || item.subject_en || "—",
    entry: item.entry_en || item.entry || "—",
    entryBn: item.entry_bn || item.entry_en || "—",
    leads: item.leads_en || item.leads || "—",
    leadsBn: item.leads_bn || item.leads_en || "—",
  }));
  const rawResources = result.resources || result.online || {};
  const mapResource = (item: Record<string, any>) => ({
    name: item.name || "—",
    access: item.access_en || item.access || "—",
    accessBn: item.access_bn || item.access_en || "—",
    use: item.use_en || item.use || "—",
    useBn: item.use_bn || item.use_en || "—",
  });
  const preferences = list<Record<string, any>>(result.preferences).map((item) => ({
    trait: item.trait_en || item.trait || "—",
    traitBn: item.trait_bn || item.trait_en || "—",
    tendency: item.tendency_en || item.tendency || "—",
    tendencyBn: item.tendency_bn || item.tendency_en || "—",
  }));
  const activities = list<Record<string, any>>(result.activities).map((item) => ({
    type: item.type_en || item.type || "—",
    typeBn: item.type_bn || item.type_en || "—",
    recommendation: item.recommendation_en || item.recommendation || "—",
    recommendationBn: item.recommendation_bn || item.recommendation_en || "—",
  }));
  const international = list<Record<string, any>>(result.overseas?.sections).flatMap((section) =>
    list<Record<string, any>>(section.routes).map((route) => ({
      title: route.t || section.cluster || "—",
      titleBn: route.t || section.cluster || "—",
      authority: route.auth || "—",
      scope: route.scope || "—",
      scopeBn: route.scope || "—",
    }))
  );
  const scholarships = list<Record<string, any>>(result.overseas?.scholarships).map((item) => ({
    name: item.name_en || item.name || "—",
    nameBn: item.name_bn || item.name || "—",
    where: item.where_en || item.where || "—",
    whereBn: item.where_bn || item.where || "—",
    note: item.note_en || item.note || "—",
    noteBn: item.note_bn || item.note || "—",
  }));
  const resourceCourses = list<Record<string, any>>(rawResources.courses).map(mapResource);
  const resourceYoutube = list<Record<string, any>>(rawResources.youtube).map(mapResource);
  const strengthen = result.strengthenNow || { en: [], bn: [] };

  return {
    ...EMPTY_REPORT,
    reportNumber: `CFI-${responseId.slice(-8).toUpperCase()}`,
    participantName: personal.name || "Participant",
    date: response?.submittedAt ? new Date(response.submittedAt).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" }) : "—",
    typeLabels,
    hollandCode: list<string>(result.hollandCode),
    interest: result.interest && typeof result.interest === "object" ? result.interest : {},
    confidence: result.confidence && typeof result.confidence === "object" ? result.confidence : {},
    values: result.values && typeof result.values === "object" ? result.values : {},
    occupations,
    training,
    crossCuttingSkills: list<Record<string, any>>(result.crossCuttingSkills).map((item) => ({
      ...item,
      en: item.en || item.name_en || item.key || "—",
      bn: item.bn || item.name_bn || item.key || "—",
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
    clarityVerdict: result.clarityVerdict || "—",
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

  useEffect(() => {
    setData(responseId ? null : sampleCfiBdReportData);
    setError("");
    if (!responseId) return;
    fetchResult(responseId).then((res) => {
      const instrumentSlug = res.response?.instrumentSlug ?? res.instrumentSlug;
      if (instrumentSlug !== "cfi-bd") throw new Error("This response does not belong to CFI-BD.");
      if (!res.result) throw new Error("CFI-BD result is unavailable.");
      setData(normalizeResult(res.result, res.response, responseId));
    }).catch((err) => setError(err instanceof Error ? err.message : "Unable to load the CFI-BD report."));
  }, [responseId]);

  if (error) return <div className="flex min-h-screen items-center justify-center bg-stone-100 p-6"><div className="rounded-xl bg-white p-8 text-center shadow"><h1 className="text-xl font-bold text-red-800">CFI BD report unavailable</h1><p className="mt-2 text-sm text-stone-600">{error}</p><Link className="mt-5 inline-block text-sm font-bold text-amber-700" to="/tests">Return to assessments</Link></div></div>;
  if (!data) return <div className="flex min-h-screen items-center justify-center bg-stone-100 text-sm text-stone-600">Generating CFI BD report…</div>;
  return <><div className="mx-auto flex max-w-[210mm] justify-between px-4 py-3 text-xs print:hidden"><Link to="/tests" className="font-bold text-stone-500">← Return to assessments</Link><span className="font-mono text-stone-400">Standalone Engine: CFI BD</span></div><CfiBdReportPage data={data} /></>;
}
