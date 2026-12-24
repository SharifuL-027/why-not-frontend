import type { McrrReportData } from "../componnents/McrrReport/types";
import type { RrsReportData } from "../componnents/RrsReport/types";
import { SAMPLE_RRS_DATA } from "../componnents/RrsReport/sampleData";

/**
 * Turns a saved result into the data the report pages read. Only the person's
 * own data goes in; anything missing stays empty and the page leaves it out.
 */

const NOT_GIVEN = "—";

/** Cover-page details from the form the person filled in. */
export const coverDetails = (personal: any) => ({
  age: personal?.age,
  sex: personal?.gender,
  role: personal?.role || personal?.parental_role || personal?.family_role,
  childrenInfo: personal?.children || personal?.num_children,
  marriageDuration: personal?.duration_band,
  ageRange: personal?.age,
});

/** null: too few answers for a result. */
export function mcrrReportData(r: any, responseId: string, personal: any, date?: string): McrrReportData | null {
  if (!r?.total || !r.domainResults) return null;
  return {
    ...r,
    metadata: {
      referenceCode: `MC-${responseId.slice(-8).toUpperCase()}`,
      version: "Pilot Edition 1.0-P",
      formType: r.form || "M",
      ageBand: personal?.age || NOT_GIVEN,
      relationshipDuration: personal?.duration_band || NOT_GIVEN,
      division: personal?.division || NOT_GIVEN,
      referenceSource: personal?.referralOrganisation || personal?.referral || NOT_GIVEN,
      dateCompleted: date || NOT_GIVEN,
      participantName: personal?.name,
      participantEmail: personal?.email,
      gender: personal?.gender,
    },
    referralResources: (r.referralResources || []).map((res: any) => ({
      ...res,
      need_en: res.need_en || res.need_bn,
      hours_en: res.hours_en || res.hours_bn,
    })),
  };
}

/** English for the three readings the server sends in Bangla (rrs-24 gapAnalysis bands). */
function gapReadingEn(gap: number): string {
  if (gap < 0.5) return "An even profile. All three areas are held to about the same standard.";
  if (gap < 0.75) return "A noticeable difference. One area is stronger than the others, which is normal and worth noting.";
  return "A markedly uneven profile. The standard kept in one part of life has not reached another. The weakest area is where there is most to gain.";
}

/** null: too few answers for a result. */
export function rrsReportData(r: any, responseId: string, personal: any, date?: string): RrsReportData | null {
  if (!r?.total || !r.gap || !r.domainResults?.PR || !r.domainResults?.MR || !r.domainResults?.SR) return null;
  return {
    scoringType: "domain_mean_average",
    metadata: {
      ...SAMPLE_RRS_DATA.metadata, // author, affiliation and scale title: the same on every report
      reportNumber: `RRS-${responseId.slice(-8).toUpperCase()}`,
      name: personal?.name || NOT_GIVEN,
      date: date || NOT_GIVEN,
      reference: personal?.referralOrganisation || personal?.referral || NOT_GIVEN,
    },
    domainResults: r.domainResults,
    total: r.total,
    gap: { ...r.gap, reading_en: r.gap.reading_en || gapReadingEn(r.gap.value) },
    highestDomain: r.highestDomain,
    lowestDomain: r.lowestDomain,
  };
}
