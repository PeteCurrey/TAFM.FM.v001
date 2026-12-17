export interface EngineerCandidate {
  id: string;
  userId: string;
  fullName: string;
  trades: string[];
  certifications: string[];
  homeRegion: string;
  latitude: number | null;
  longitude: number | null;
  availabilityStatus: 'AVAILABLE' | 'ON_JOB' | 'OFF_SHIFT' | 'ON_LEAVE';
  activeJobCount: number;
  maxConcurrentJobs: number;
}

export interface AllocationRequirement {
  trade: string;
  requiredCertification?: string;
  siteRegion: string;
  siteLatitude?: number | null;
  siteLongitude?: number | null;
  priority: 'P1_EMERGENCY' | 'P2_URGENT' | 'P3_ROUTINE' | 'P4_PLANNED';
}

export interface RankedCandidate {
  candidate: EngineerCandidate;
  score: number;
  eligible: boolean;
  reasons: string[];
}

function approxKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export function rankEngineersForWorkOrder(
  candidates: EngineerCandidate[],
  req: AllocationRequirement
): RankedCandidate[] {
  return candidates
    .map((c) => {
      const reasons: string[] = [];
      let score = 0;
      let eligible = true;

      if (c.availabilityStatus === 'OFF_SHIFT' || c.availabilityStatus === 'ON_LEAVE') {
        eligible = false;
        reasons.push(`Unavailable (${c.availabilityStatus})`);
      } else if (c.availabilityStatus === 'AVAILABLE') {
        score += 30;
        reasons.push('Immediately available');
      } else {
        score += 10;
        reasons.push('Currently on job');
      }

      if (c.activeJobCount >= c.maxConcurrentJobs) {
        eligible = false;
        reasons.push(`At capacity (${c.activeJobCount}/${c.maxConcurrentJobs})`);
      } else {
        score += Math.max(0, (c.maxConcurrentJobs - c.activeJobCount) * 5);
      }

      const tradeMatch = c.trades.some(
        (t) => t.toLowerCase() === req.trade.toLowerCase()
      );
      if (tradeMatch) {
        score += 35;
        reasons.push(`Trade match: ${req.trade}`);
      } else {
        eligible = false;
        reasons.push(`Missing trade: ${req.trade}`);
      }

      if (req.requiredCertification) {
        const hasCert = c.certifications.some(
          (cert) => cert.toLowerCase() === req.requiredCertification!.toLowerCase()
        );
        if (hasCert) {
          score += 20;
          reasons.push(`Certified: ${req.requiredCertification}`);
        } else {
          eligible = false;
          reasons.push(`Missing certification: ${req.requiredCertification}`);
        }
      }

      if (c.homeRegion.toLowerCase() === req.siteRegion.toLowerCase()) {
        score += 20;
        reasons.push(`Same region (${c.homeRegion})`);
      } else if (
        c.latitude != null &&
        c.longitude != null &&
        req.siteLatitude != null &&
        req.siteLongitude != null
      ) {
        const km = Math.round(approxKm(c.latitude, c.longitude, req.siteLatitude, req.siteLongitude));
        const travelBonus = Math.max(0, 20 - Math.floor(km / 15));
        score += travelBonus;
        reasons.push(`Travel distance ~${km} km`);
      }

      return { candidate: c, score, eligible, reasons };
    })
    .sort((a, b) => {
      if (a.eligible !== b.eligible) return a.eligible ? -1 : 1;
      return b.score - a.score;
    });
}
