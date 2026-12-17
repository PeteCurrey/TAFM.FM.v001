import type { SlaPriority } from '../operations/sla-engine';

const ATTENDANCE_MINUTES: Record<SlaPriority, number> = {
  P1_EMERGENCY: 240,
  P2_URGENT: 1440,
  P3_ROUTINE: 1200,
  P4_PLANNED: 3000,
};

export interface EnhancedTriageOutput {
  faultCategory: string;
  trade: string;
  priority: SlaPriority;
  slaTarget: string;
  safetyConcerns: string[];
  containmentAdvice: string;
  diagnosticQuestions: string[];
  relevantAssetTags: string[];
  uncertaintyFlag: boolean;
  uncertaintyReason?: string;
  requiresHumanApproval: true;
  confidence: number;
}

export function runStructuredFaultTriage(params: {
  prompt: string;
  availableAssets?: Array<{ assetTag: string; name: string; siteId: string }>;
}): EnhancedTriageOutput {
  const lower = params.prompt.toLowerCase();
  const trimmed = params.prompt.trim();

  let faultCategory = 'Building Fabric & General';
  let trade = 'Building Fabric & General';
  const safetyConcerns: string[] = [];
  let containmentAdvice = 'Restrict immediate area if slip/trip hazard exists and notify reception.';
  const diagnosticQuestions: string[] = [
    'Which floor, zone, or room is affected?',
    'Is the issue affecting building occupancy or life-safety systems?',
  ];

  if (/(gas|smell of gas|carbon monoxide|boiler leak)/i.test(lower)) {
    faultCategory = 'Gas & Combustion Safety';
    trade = 'Gas & Heating';
    safetyConcerns.push('Potential gas escape or combustion hazard — evacuate area & isolate emergency valve if safe.');
    containmentAdvice = 'Evacuate affected zone, extinguish ignition sources, call National Gas Emergency if smell persists.';
    diagnosticQuestions.push('Has the plant room gas solenoid shut-off activated?');
  } else if (/(spark|smoke|burn|electrical|breaker|db-|eicr|no power|tripped)/i.test(lower)) {
    faultCategory = 'Electrical Distribution & LV';
    trade = 'Electrical Engineering';
    safetyConcerns.push('Electrical arc/shock hazard — only qualified NICEIC persons may open switchgear.');
    containmentAdvice = 'Isolate local circuit if safe without opening live panels. Keep staff clear of switchroom.';
    diagnosticQuestions.push('Is the outage isolated to one DB circuit or the main incomer?');
  } else if (/(chiller|hvac|ahu|air con|cooling|heating|thermostat|vent)/i.test(lower)) {
    faultCategory = 'HVAC & Refrigeration';
    trade = 'HVAC & Refrigeration';
    containmentAdvice = 'Do not reset plant breakers more than once. Record BMS fault code.';
    diagnosticQuestions.push('What fault code is displayed on the BMS or local controller?');
  } else if (/(leak|water|pipe|calorifier|tap|drain|flood|pump)/i.test(lower)) {
    faultCategory = 'Water Hygiene & Plumbing';
    trade = 'Water Hygiene & Plumbing';
    safetyConcerns.push('Slip hazard and potential electrical ingress if water is near distribution boards.');
    containmentAdvice = 'Close local isolation valve if accessible and deploy bunding/wet-floor signage.';
    diagnosticQuestions.push('Is the leak clean mains water, heated LTHW, or foul drainage?');
  } else if (/(fire|alarm|smoke|sprinkler|emergency light)/i.test(lower)) {
    faultCategory = 'Fire & Life Safety';
    trade = 'Fire & Life Safety';
    safetyConcerns.push('Life-safety system impairment — notify building Responsible Person and maintain fire watch if zoned out.');
    containmentAdvice = 'Do not silence or disable panel without Responsible Person sign-off.';
  } else if (/(gate|door|access|cctv|security|barrier|lock)/i.test(lower)) {
    faultCategory = 'Security & Access Control';
    trade = 'Security & Access Control';
    containmentAdvice = 'Switch lane/door to supervised manual override via reception security.';
  }

  let priority: SlaPriority = 'P3_ROUTINE';
  if (/(flood|smoke|fire|gas|spark|server|critical|emergency|no power|total loss|danger)/i.test(lower)) {
    priority = 'P1_EMERGENCY';
  } else if (/(leak|urgent|alarm|fault|broken|offline|hot|cold|blocked)/i.test(lower)) {
    priority = 'P2_URGENT';
  }

  const attendanceMins = ATTENDANCE_MINUTES[priority];
  const slaTarget =
    priority === 'P1_EMERGENCY'
      ? `${attendanceMins / 60}h Emergency`
      : priority === 'P2_URGENT'
      ? `${attendanceMins / 60}h Urgent`
      : priority === 'P3_ROUTINE'
      ? '5d Routine'
      : '14d Planned';

  const relevantAssetTags = (params.availableAssets ?? [])
    .filter(
      (a) =>
        lower.includes(a.assetTag.toLowerCase()) ||
        lower.includes(a.name.toLowerCase().split(' ')[0])
    )
    .map((a) => a.assetTag)
    .slice(0, 3);

  const uncertaintyFlag = trimmed.length < 20 || faultCategory === 'Building Fabric & General';
  const confidence = uncertaintyFlag ? 62 : 91;

  return {
    faultCategory,
    trade,
    priority,
    slaTarget,
    safetyConcerns,
    containmentAdvice,
    diagnosticQuestions,
    relevantAssetTags,
    uncertaintyFlag,
    uncertaintyReason: uncertaintyFlag
      ? 'Description is brief or generic — human review recommended before dispatch.'
      : undefined,
    requiresHumanApproval: true,
    confidence,
  };
}
