import type {
  CareerPath,
  CareerProgressState,
  CareerReport,
  MarketCitation,
  ShareableCareerCard,
} from '../types/career';

export type CareerCardFormat = 'resume' | 'linkedin' | 'mentor-pitch';

export interface CareerCardTransformOptions {
  targetPathRank: number;
  format: CareerCardFormat;
}

export interface TransformedCareerCard extends ShareableCareerCard {
  format: CareerCardFormat;
  sourcePathRank: number;
  completedTaskCount: number;
  totalTaskCount: number;
  bridgedSkillsCount: number;
  phaseMilestones: {
    day: 30 | 60 | 90;
    phaseTitle: string;
    deliverable: string;
  }[];
  relevantCitations: MarketCitation[];
  demandSignal: string;
  firstWeekAction: string;
}

function selectTargetPath(report: CareerReport, rank: number): CareerPath {
  return (
    report.careerPaths.find((p) => p.rank === rank) ??
    report.careerPaths[0] ?? {
      rank: 1,
      title: report.careerCard.targetRole,
      roleCategory: 'Career Track',
      fitScore: report.matchScore,
      whyItFits: report.matchRationale,
      marketDemandSignal: 'Aligned with active market demand.',
      demandTrend: 'rising',
      coreSkillsRequired: report.careerCard.topVerifiedSkills,
      firstMilestone: report.roadmap[30]?.milestoneDeliverable ?? 'Ship initial portfolio project.',
    }
  );
}

function buildHeadline(
  report: CareerReport,
  path: CareerPath,
  format: CareerCardFormat
): string {
  const namePrefix = report.intakeSnapshot.name?.trim()
    ? `${report.intakeSnapshot.name.trim()} — `
    : '';
  const skillsSnippet = report.intakeSnapshot.currentSkills.slice(0, 3).join(' · ');

  if (format === 'resume' && path.rank === report.careerPaths[0]?.rank && report.careerCard.headline) {
    return report.careerCard.headline;
  }

  if (format === 'linkedin') {
    return `${path.title} Track | Building with ${skillsSnippet} (${report.intakeSnapshot.weeklyHoursAvailable}h/wk 90-Day Sprint)`;
  }

  if (format === 'mentor-pitch') {
    return `${namePrefix}Targeting ${path.title} (${path.fitScore}% baseline fit) via a 90-day proof-of-work roadmap`;
  }

  return `${namePrefix}${path.title} | ${skillsSnippet}`;
}

function buildBullets(
  report: CareerReport,
  path: CareerPath,
  format: CareerCardFormat,
  completedDeliverables: string[]
): [string, string, string] {
  const isPrimaryResume =
    format === 'resume' &&
    path.rank === report.careerPaths[0]?.rank &&
    report.careerCard.resumeBullets.length === 3;

  if (isPrimaryResume && completedDeliverables.length === 0) {
    return report.careerCard.resumeBullets;
  }

  const userSkills = report.intakeSnapshot.currentSkills;
  const normalizedUser = new Set(userSkills.map((s) => s.trim().toLowerCase()));
  const matchedRequired = path.coreSkillsRequired.filter((s) =>
    normalizedUser.has(s.trim().toLowerCase())
  );
  const topSkillsText = (
    matchedRequired.length > 0 ? matchedRequired : userSkills
  )
    .slice(0, 4)
    .join(', ');

  const topGap = report.skillGaps[0];
  const day30Deliverable =
    completedDeliverables[0] ||
    report.roadmap[30]?.milestoneDeliverable ||
    path.firstMilestone;
  const day60Deliverable =
    completedDeliverables[1] ||
    report.roadmap[60]?.milestoneDeliverable ||
    'Production-grade capstone prototype';
  const day90Deliverable =
    report.roadmap[90]?.milestoneDeliverable ||
    'End-to-end portfolio case study';

  if (format === 'linkedin') {
    return [
      `Currently leveraging ${topSkillsText} to transition into ${path.title} (${path.fitScore}% Market Mirror fit score).`,
      `Executing a ${report.intakeSnapshot.weeklyHoursAvailable} hr/week 90-day sprint: shipping ${day30Deliverable} and ${day60Deliverable}.`,
      `Closing high-leverage ${topGap ? topGap.skill : 'core technical'} gaps aligned with live hiring demand: ${path.marketDemandSignal}`,
    ];
  }

  if (format === 'mentor-pitch') {
    return [
      `Starting baseline: ${userSkills.join(', ')} with ${report.intakeSnapshot.weeklyHoursAvailable} hrs/week committed over 90 days.`,
      `Immediate 7-day proof-of-work target: ${path.firstMilestone} (building toward ${day60Deliverable}).`,
      `Key bottleneck to review: accelerating ${topGap ? `${topGap.skill} (${topGap.estimatedHoursToBridge}h estimated)` : 'portfolio depth'} to reach ${day90Deliverable}.`,
    ];
  }

  if (completedDeliverables.length > 0) {
    const shippedSummary = completedDeliverables.slice(0, 2).join(' and ');
    return [
      `Applied ${topSkillsText} toward ${path.roleCategory} workflows, establishing a ${path.fitScore}/100 baseline fit for ${path.title}.`,
      `Completed ${shippedSummary} while actively closing ${topGap ? topGap.skill : 'production tooling'} requirements.`,
      `Executing a structured ${report.intakeSnapshot.weeklyHoursAvailable} hr/week technical roadmap toward ${day90Deliverable}.`,
    ];
  }

  return [
    `Applied ${topSkillsText} toward ${path.roleCategory} workflows, establishing a ${path.fitScore}/100 baseline fit for ${path.title}.`,
    `In-progress 90-day target: building ${day30Deliverable} and ${day60Deliverable} to bridge ${topGap ? topGap.skill : 'production tooling'} gaps.`,
    `Committed ${report.intakeSnapshot.weeklyHoursAvailable} hr/week toward verifiable milestones culminating in ${day90Deliverable}.`,
  ];
}

function buildRoadmapSummary(
  report: CareerReport,
  path: CareerPath,
  format: CareerCardFormat,
  completedCount: number,
  totalCount: number
): string {
  const progressNote =
    completedCount > 0
      ? ` (${completedCount} of ${totalCount} sprint tasks already completed)`
      : '';

  if (format === 'resume' && path.rank === report.careerPaths[0]?.rank && completedCount === 0) {
    return report.careerCard.roadmapSummary;
  }

  if (format === 'mentor-pitch') {
    return `${report.intakeSnapshot.weeklyHoursAvailable * 13} total upskilling hours over 90 days focused on ${path.title}${progressNote}. Prioritizes verifiable artifacts over passive tutorials.`;
  }

  return `90-day execution plan calibrated to ${report.intakeSnapshot.weeklyHoursAvailable} hrs/week for ${path.title}${progressNote}: Foundation (${report.roadmap[30].phaseTitle}) -> Depth (${report.roadmap[60].phaseTitle}) -> Launch (${report.roadmap[90].phaseTitle}).`;
}

/**
 * Pure deterministic transform of a CareerReport JSON + local progress state
 * into a tailored, shippable ShareableCareerCard view model.
 */
export function transformReportToCareerCard(
  report: CareerReport,
  options: CareerCardTransformOptions,
  progress?: CareerProgressState
): TransformedCareerCard {
  const targetPath = selectTargetPath(report, options.targetPathRank);

  const allTasks = [
    ...report.roadmap[30].tasks,
    ...report.roadmap[60].tasks,
    ...report.roadmap[90].tasks,
  ];
  const completedSet = new Set(progress?.completedTaskIds ?? []);
  const completedTasks = allTasks.filter((t) => completedSet.has(t.id));
  const completedDeliverables = completedTasks.map((t) => t.deliverable);

  const normalizedUser = new Set(
    report.intakeSnapshot.currentSkills.map((s) => s.trim().toLowerCase())
  );
  const matchingPathSkills = targetPath.coreSkillsRequired.filter((s) =>
    normalizedUser.has(s.trim().toLowerCase())
  );

  const verifiedSkills = Array.from(
    new Set([
      ...matchingPathSkills,
      ...report.intakeSnapshot.currentSkills,
      ...(progress?.bridgedSkills ?? []),
    ])
  ).slice(0, 10);

  const pathTitleLower = targetPath.title.toLowerCase();
  const pathLinkedCitations = report.citations.filter(
    (c) => c.linkedPathTitle && c.linkedPathTitle.toLowerCase() === pathTitleLower
  );
  const relevantCitations =
    pathLinkedCitations.length > 0 ? pathLinkedCitations : report.citations.slice(0, 4);

  return {
    targetRole: targetPath.title,
    headline: buildHeadline(report, targetPath, options.format),
    resumeBullets: buildBullets(report, targetPath, options.format, completedDeliverables),
    roadmapSummary: buildRoadmapSummary(
      report,
      targetPath,
      options.format,
      completedTasks.length,
      allTasks.length
    ),
    topVerifiedSkills: verifiedSkills,
    matchScore: targetPath.fitScore,
    format: options.format,
    sourcePathRank: targetPath.rank,
    completedTaskCount: completedTasks.length,
    totalTaskCount: allTasks.length,
    bridgedSkillsCount: progress?.bridgedSkills.length ?? 0,
    phaseMilestones: [
      {
        day: 30,
        phaseTitle: report.roadmap[30].phaseTitle,
        deliverable: report.roadmap[30].milestoneDeliverable,
      },
      {
        day: 60,
        phaseTitle: report.roadmap[60].phaseTitle,
        deliverable: report.roadmap[60].milestoneDeliverable,
      },
      {
        day: 90,
        phaseTitle: report.roadmap[90].phaseTitle,
        deliverable: report.roadmap[90].milestoneDeliverable,
      },
    ],
    relevantCitations,
    demandSignal: targetPath.marketDemandSignal,
    firstWeekAction: targetPath.firstMilestone,
  };
}
