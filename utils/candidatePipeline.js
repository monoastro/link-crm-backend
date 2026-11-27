// Shared SQL definitions for the candidate pipeline. The dashboard counts and
// the candidate list filters both use these so they can never disagree.
// Keep in sync with link-crm-frontend/src/app/(admin)/dashboard/stages.js.
import { sql } from "drizzle-orm";

import { candidates } from "#/schema/index.js";

const normalised = (column) => sql`coalesce(lower(trim(${column})), '')`;

const flight = normalised(candidates.flightStatus);
export const isFlown = sql`${flight} in ('flown', 'deployed')`;
const interview = normalised(candidates.interviewStatus);
export const isActive = sql`${interview} = 'selected' and not (${isFlown})`;
export const isPendingInterview = sql`${interview} = 'pending' and not (${isFlown})`;
export const isDatabank = sql`${interview} = 'not selected' and not (${isFlown})`;

const dofe = normalised(candidates.dofeStatus);
export const dofeBuckets = {
  "Not entered": sql`${dofe} in ('', 'not entered')`,
  Pending: sql`${dofe} = 'pending'`,
  Entered: sql`not (${dofe} in ('', 'not entered')) and not (${dofe} = 'pending')`,
};

const labour = normalised(candidates.labourStatus);
const labourDone = sql`${labour} in ('done', 'approved', 'attested', 'completed', 'cleared', 'received')`;
const labourNotEntered = sql`${labour} in ('', 'not entered')`;
const labourRejected = sql`${labour} in ('rejected', 'refused', 'declined')`;
export const labourBuckets = {
  "Not entered": labourNotEntered,
  Pending: sql`not (${labourNotEntered}) and not (${labourDone}) and not (${labourRejected})`,
  Rejected: labourRejected,
  Approved: labourDone,
};

const visa = normalised(candidates.visaStatus);
const visaReceived = sql`${visa} in ('received', 'approved', 'visa approved')`;
const visaRejected = sql`${visa} in ('rejected', 'refused', 'declined')`;
const visaNotApplied = sql`${visa} in ('', 'not applied', 'not approved')`;
export const visaBuckets = {
  "Not applied": visaNotApplied,
  Waiting: sql`not (${visaNotApplied}) and not (${visaReceived}) and not (${visaRejected})`,
  Received: visaReceived,
  Rejected: visaRejected,
};

const mofa = normalised(candidates.mofaStatus);
const mofaAttested = sql`${mofa} in ('attested', 'approved', 'done', 'completed', 'cleared', 'received')`;
const mofaRejected = sql`${mofa} in ('rejected', 'refused', 'declined')`;
const mofaNotEntered = sql`${mofa} in ('', 'not entered')`;
export const mofaBuckets = {
  "Not entered": mofaNotEntered,
  Pending: sql`not (${mofaNotEntered}) and not (${mofaAttested}) and not (${mofaRejected})`,
  Attested: mofaAttested,
  Rejected: mofaRejected,
};

const qvc = normalised(candidates.qvcStatus);
const qvcCleared = sql`${qvc} in ('cleared', 'received', 'done', 'approved')`;
const qvcRevisit = sql`${qvc} in ('revisit required', 'revisit', 'revisit needed')`;
const qvcUnfit = sql`${qvc} in ('unfit', 'rejected', 'refused')`;
export const qvcBuckets = {
  Cleared: qvcCleared,
  Pending: sql`not (${qvcCleared}) and not (${qvcRevisit}) and not (${qvcUnfit})`,
  "Revisit Required": qvcRevisit,
  Unfit: qvcUnfit,
};

const mol = normalised(candidates.molStatus);
const molApproved = sql`${mol} in ('approved', 'done', 'attested', 'completed', 'cleared', 'received')`;
const molRejected = sql`${mol} in ('rejected', 'refused', 'declined')`;
const molNotEntered = sql`${mol} in ('', 'not entered')`;
export const molBuckets = {
  "Not entered": molNotEntered,
  Pending: sql`not (${molNotEntered}) and not (${molApproved}) and not (${molRejected})`,
  Approved: molApproved,
  Rejected: molRejected,
};

export const STAGE_BUCKETS = {
  dofe: dofeBuckets,
  labour: labourBuckets,
  visa: visaBuckets,
  mofa: mofaBuckets,
  qvc: qvcBuckets,
  mol: molBuckets,
};

export function stageCondition(stage, option) {
  return STAGE_BUCKETS[stage]?.[option];
}
