export type User = {
  can_coordinate?: boolean;
  display_name?: string;
  username: string;
  role: string;
  access_token: string;
};

export type SessionUser = {
  can_coordinate?: boolean;
  display_name?: string;
  username: string;
  role: string;
};

export type Account = {
  can_coordinate?: number;
  id: number; username: string; display_name: string; role: string; active: number;
  created_at: string; account_revision: number; version: string;
};
export type AccountChange = {
  id: number; user_id: number; actor: string; action: string; old_value: string;
  new_value: string; reason: string; created_at: string;
};
export type AccountsData = { accounts: Account[]; changes: AccountChange[]; requested_by: string };

export type StaffArea = { id: number; name: string; active: number; revision: number; version: string };
export type StaffShift = { id: number; name: string; starts_at: string; ends_at: string;
  coordinator_id: number; coordinator_username: string; coordinator_name: string;
  coordinator_active: number; coordinator_permission: number;
  status: "PLANNED" | "ACTIVE" | "CLOSED" | "CANCELLED"; version: string };
export type StaffAssignment = { id: number; shift_id: number; user_id: number; area_id: number;
  username: string; display_name: string; role: string; area_name: string; account_active: number;
  shift_name: string; starts_at: string; ends_at: string; shift_status: StaffShift["status"];
  status: "PLANNED" | "AVAILABLE" | "UNAVAILABLE" | "FINISHED" | "CANCELLED";
  effective_available: boolean; version: string };
export type StaffPerson = { id: number; username: string; display_name: string; role: string };
export type StaffChange = { id: number; resource: string; target_id: number; actor: string;
  action: string; reason: string; old_value: string; new_value: string; created_at: string };
export type StaffingData = { areas: StaffArea[]; shifts: StaffShift[]; assignments: StaffAssignment[];
  professionals: StaffPerson[]; coordinators: StaffPerson[]; changes: StaffChange[]; changes_has_more?: boolean; requested_by: string };

export type CarePerson = { id: number; username: string; display_name: string; role: string; active: number };
export type CareCandidate = { id: number; username: string; display_name: string; high_priority: number;
  pending_tasks: number; total: number; by_priority: Record<string, number>; incoming: number;
  last_assignment_at: string | null; last_assignment_order: number };
export type CareSlot = { discipline: "DOCTOR" | "NURSE"; user_id: number | null; pending_user_id: number | null;
  owner: CarePerson | null; proposed: CarePerson | null; started_at: string | null; first_started_at: string | null;
  covered: boolean; needs_coverage: boolean; candidates: CareCandidate[]; waiting_minutes?: number | null };
export type CareEpisode = { medication_summary?: { pending: number; review_required: number; overdue: number; next_due_at: string | null }; reevaluations?: Reevaluation[]; episode_id: number; name: string; status: string; priority: number; location: string;
  legacy_assigned_to: string | null; area_id: number | null; area_name: string | null; ready_at: string | null;
  arrival_at: string; historical: number | null; version: string; slots: CareSlot[];
  since_arrival_minutes?: number | null; since_ready_minutes?: number | null; lab_pending?: number; open_alert_count?: number;
  changes?: { id: number; action: string; discipline: string | null; actor: string; reason: string;
    created_at: string; old_value: string; new_value: string }[] };
export type CareQueue = { episodes: CareEpisode[]; areas: { id: number; name: string; active: number }[]; requested_by: string };

export type VitalSigns = {
  id: number;
  episode_id: number;
  temperature: number;
  heart_rate: number;
  systolic: number;
  diastolic: number;
  spo2: number;
  respiratory_rate: number;
  created_at?: string;
  at?: string;
};

export type AlertHistoryEntry = {
  id: number;
  alert_id: number;
  old_status: string | null;
  new_status: string;
  username: string;
  created_at?: string;
  at?: string;
};

export type ClinicalAlert = {
  version?: string;
  id: number;
  episode_id: number;
  reason: string;
  severity: string;
  status: string;
  responsible: string | null;
  created_at: string;
  updated_at: string;
  history?: AlertHistoryEntry[];
};

export type ClinicalTask = {
  medication_order_id?: number; medication_state?: string;
  management?: { cancel_version: string; note_version: string; doctor_username: string | null; doctor_name: string | null; doctor_active: boolean; doctor_role: string | null; original_result: string | null };
  completion?: { version: string; owner_username: string | null; owner_name: string | null; owner_active: boolean; owner_role: string | null; completed_by: string | null; completed_at: string | null };
  version?: string;
  last_change_id?: number | null;
  id: number;
  episode_id: number;
  title: string;
  service: string;
  status: string;
  result: string | null;
  created_at?: string;
  due_at?: string | null;
  reevaluation_group_id?: number;
};

export type TimelineEvent = {
  version?: string;
  current_note?: string | null;
  annulled?: boolean;
  id: number;
  episode_id: number;
  type: string;
  username: string;
  note: string | null;
  created_at: string;
  at?: string;
};

export type Episode = {
  nursing_note_count?: number;
  discharge_instruction_count?: number;
  medication_orders?: MedicationOrders;
  laboratory?: LaboratoryEpisodeState;
  lab_followups?: (Pick<LaboratoryFollowup, "current_cycle" | "scope"> & Partial<LaboratoryFollowup>)[];
  reevaluations?: Reevaluation[];
  reevaluation_changes?: ReevaluationChange[];
  care?: CareEpisode;
  patient_id?: number;
  identity_status?: "REGISTERED" | "PROVISIONAL" | "VERIFIED";
  identity_version?: string;
  identity_changes?: IdentityChange[];
  triage_version?: string;
  clinical_version?: string;
  id: number;
  name: string;
  birth_date: string | null;
  document: string | null;
  qr_token: string;
  status: string;
  priority: number;
  location: string;
  assigned_to?: string | null;
  consultation_reason?: string | null;
  consultation_reason_version?: string;
  started_at: string;
  closed_at?: string | null;
  vitals: VitalSigns[];
  alerts: ClinicalAlert[];
  tasks: ClinicalTask[];
  events: TimelineEvent[];
  record_changes?: RecordChange[];
};

export type RecordChange = {
  id: number;
  episode_id: number;
  target_type: "TASK" | "EVENT" | "EPISODE";
  target_id: number;
  action: string;
  old_value: string | null;
  new_value: string | null;
  reason: string;
  username: string;
  created_at: string;
};

export type IdentityChange = {
  id: number; patient_id: number; episode_id: number; old_value: string;
  new_value: string; reason: string; verification_source: string;
  username: string; created_at: string;
};

export type PendingIdentity = {
  patient_id: number; episode_id: number | null; name: string;
  birth_date: string | null; document: string | null;
};

export type DashboardPatient = Pick<Episode, "id" | "name" | "identity_status" | "priority" | "location"> & {
  open_alert_count: number;
  pending_task_count: number;
};

export type DashboardData = {
  laboratory_enabled?: boolean;
  active: number;
  open_alerts: number;
  patients: DashboardPatient[];
  requested_by: string;
};

export type DemoSeedResponse = {
  created: number;
  existing: number;
  message: string;
  requested_by: string;
};

export type ClosedEpisode = {
  identity_status?: string;
  id: number;
  name: string;
  document: string | null;
  status: string;
  priority: number;
  location: string;
  assigned_to: string | null;
  started_at: string;
  closed_at: string | null;
  event_count: number;
  alert_count: number;
  task_count: number;
};

export type HistoryData = {
  limit: number;
  offset: number;
  total: number;
  episodes: ClosedEpisode[];
  requested_by: string;
};

export type PatientEpisodeHistoryData = {
  source_episode_id: number;
  patient_id: number;
  total: number;
  limit: number;
  offset: number;
  requested_by: string;
  episodes: {
    id: number;
    status: "CLOSED" | "ANNULLED";
    priority: number;
    location: string;
    started_at: string;
    closed_at: string | null;
    consultation_reason: string | null;
  }[];
};

export type DelayStage = "TRIAGE" | "DOCTOR" | "NURSE" | "LAB_COLLECTION" | "LAB_DELIVERY" | "LAB_RECEIPT" | "LAB_SUITABILITY" | "LAB_REPLACEMENT" | "LAB_RESULT" | "LAB_REVIEW" | "LAB_LEGACY" | "MEDICATION_DUE" | "MEDICATION_REVIEW";
export type CommunicationEvent = { id: number; kind: "ATTEMPT" | "EXPLAIN" | "RECTIFY"; actor: string; own: boolean; created_at: string; voided: boolean; reason: string | null;
  payload: { channel?: "PHONE" | "IN_PERSON" | "WHATSAPP"; outcome?: "NO_RESPONSE" | "SENT" | "READ" | "CONFIRMED"; transmitted?: boolean; identity_verified?: boolean; notify_doctor?: boolean; next_attempt_at?: string | null }; rectifies_id: number | null };
export type CommunicationCase = { followup_id: number; episode_id: number; patient_name: string; owner_name: string | null; version: string; current_cycle: boolean;
  notice_id: number | null; valid: boolean; contacted: boolean; explained: boolean; can_authorize: boolean; can_explain: boolean; can_attempt: boolean; historical_message?: string; authorization_reason?: string;
  mode: "CONTACT_ONLY" | "MESSAGE" | null; message: string | null; authorized_at: string | null; next_attempt_at: string | null; history: CommunicationEvent[]; history_count: number };
export type CommunicationQueue = { enabled: boolean; total: number; has_more: boolean; items: CommunicationCase[] };
export type DelayClock = { state: "PENDING" | "COMPLETED" | "BEFORE_TRIAGE"; since: string | null; until: string | null; minutes: number | null };
export type OperationalDelays = {
  generated_at: string; requested_by: string;
  patients: { episode_id: number; name: string; identity_status: string; priority: number; location: string;
    area_name: string | null; started_at: string; stay_minutes: number | null; triage: DelayClock;
    attention: { discipline: "DOCTOR" | "NURSE"; owner: { username: string; display_name: string } | null; wait: DelayClock }[];
    medications?: { stage: DelayStage; order_id: number; resource_id: number; title: string; since: string | null; minutes: number | null }[];
    laboratory: { stage: DelayStage; order_id: number; resource_id: number; title: string; since: string | null; minutes: number | null }[];
  }[];
};

export type SupervisorPatient = Episode & {
  waiting_minutes: number;
  open_alert_count: number;
  pending_task_count: number;
  at_risk: boolean;
};

export type SupervisorData = {
  metrics: {
    active_patients: number;
    high_priority_patients: number;
    patients_at_risk: number;
    open_alerts: number;
    pending_tasks: number;
  };
  rules: {
    evaluated_episodes: number;
    generated_alerts: number;
  };
  patients: SupervisorPatient[];
  generated_at: string;
  requested_by: string;
};

export type TimeRulesEvaluationResponse = {
  evaluated_episodes: number;
  generated_alerts: number;
  evaluated_at: string;
  requested_by: string;
};

export type LaboratoryResultVersion = {
  id: number; sequence: number; action: string; result: string | null; reason?: string; published_at: string;
  reviewed_at: string | null;
};
export type LaboratorySummary = {
  status: "PENDING" | "PARTIAL" | "COMPLETED" | "COMPLETED_WITH_CANCELLATIONS" | "CANCELLED";
  processing_context: "ACTIVE" | "FOLLOWUP" | "UNAVAILABLE";
  published_results: number;
  pending_results: number;
  pending_reviews: number;
  cancelled_analyses: number;
  analyses: {
    reinstatement_requires_plan?: boolean;
    version?: string; reviewer_username?: string | null;
    required_specimens?: { id: number; received_at: string | null; suitability: string }[];
    versions?: LaboratoryResultVersion[];
    id: number; title: string; cancelled_at: string | null; cancellation_reason: string | null;
    has_result: boolean; current_result: string | null; result_annulled: boolean;
    result_sequence: number | null; needs_medical_review: boolean; reviewed_at: string | null;
    satisfies_current_samples: boolean;
  }[];
  specimens: {
    id: number; version?: string; kind: string; kind_description: string | null; collected_at: string | null;
    delivered_at: string | null; received_at: string | null; suitability: string;
    assessed_at: string | null; analysis_ids: number[]; historical_analysis_ids: number[];
  }[];
  repeats?: LaboratoryRepeat[];
};
export type LaboratoryRepeat = {
  id: number; analysis_id: number; previous_specimen_id: number; new_specimen_id: number;
  requested_at: string; requested_by_username: string; reason: string;
};
export type FollowupPerson = { id: number; username: string; display_name: string; role: string; active: number };
export type LaboratoryFollowup = {
  id: number; episode_id: number; patient_name: string; episode_status: string; current_cycle: boolean; version: string;
  owner_user_id: number; pending_user_id: number | null; owner: FollowupPerson | null; proposed: FollowupPerson | null;
  review_due_at: string | null; communication_plan: string | null; reason: string;
  pending_results: number; pending_reviews: number; clinical_work_pending: boolean; requires_plan: boolean;
  coverage_pending: boolean; overdue: boolean; scope: { analysis_id: number }[];
  analyses?: LaboratoryAnalysisDetail[];
};
export type LaboratoryFollowupQueue = { total: number; items: LaboratoryFollowup[]; limit: number; offset: number };
export type FollowupHistorySnapshot = Pick<LaboratoryFollowup, "owner" | "proposed" | "review_due_at" | "communication_plan">;
export type LaboratoryFollowupHistory = { items: { id: number; action: string; created_at: string; reason: string;
  username: string; previous: FollowupHistorySnapshot | null; next: FollowupHistorySnapshot | null }[];
  has_more: boolean; offset: number; limit: number };

export type LaboratoryOrder = {
  workflow?: "LEGACY" | "STRUCTURED";
  laboratory?: LaboratorySummary;
  patient_identity_status?: string;
  version?: string;
  last_change_id?: number | null;
  record_changes?: RecordChange[];
  id: number;
  episode_id: number;
  title: string;
  service: string;
  status: string;
  result: string | null;
  created_at: string;
  patient_name: string;
  priority: number;
  location: string;
  episode_status: string;
};

export type LaboratorySpecimen = LaboratorySummary["specimens"][number];
export type LaboratoryAnalysisDetail = {
  id: number; title: string; version: string; cancelled_at: string | null; cancellation_reason: string | null;
  medical_owner: { username: string; role: string; active: number } | null;
  required_specimens: { id: number; received_at: string | null; suitability: string }[];
  has_published_result: boolean; needs_medical_review: boolean; satisfies_current_samples: boolean;
  current_version: (Omit<LaboratoryResultVersion, "reviewed_at"> & { review: { reviewed_at: string } | null }) | null;
  versions: (Omit<LaboratoryResultVersion, "reviewed_at"> & { review: { reviewed_at: string } | null })[];
};
export type LaboratoryEpisodeState = {
  legacy_order_ids?: number[];
  orders: { task_id: number; task_status: string; specimens: LaboratorySpecimen[];
    results?: LaboratoryAnalysisDetail[];
    repeats?: LaboratoryRepeat[];
  }[];
};
export type LaboratoryOrderRequest = {
  title: string; reason: string;
  analyses: { key: string; title: string }[];
  specimens: { key: string; kind: string; kind_description?: string; analysis_keys: string[] }[];
};
export type SampleProfessional = { id: number; username: string; display_name: string; role: string };

export type LaboratoryQueue = {
  status_filter: string;
  total: number;
  orders: LaboratoryOrder[];
  requested_by: string;
};

export type LogoutResponse = {
  message: string;
  username: string;
};

export type EpisodePresenceData = {
  active: boolean;
  ttl_seconds: number;
  members: { username: string; role: string; tabs: number; sessions: number; editing_tabs: number }[];
};

export type AdmissionCandidate = {
  id: number;
  name: string;
  birth_date: string | null;
  document: string | null;
  matches: boolean;
  active_episode_ids: number[];
};

export type StaffHistoryData = { changes: StaffChange[]; total: number; page: number; page_size: number; has_more: boolean;
  shifts: { id: number; name: string }[]; professionals: { id: number; username: string; display_name: string }[]; requested_by: string };

export type Reevaluation = { id: number; episode_id: number; group_id: number; group_title: string; title: string;
  service: "MEDICAL" | "NURSING"; status: string; due_at: string; result: string | null; revision: number;
  owner_username: string | null; owner_name: string | null; owner_id: number | null; version: string; created_by: string };
export type ReevaluationChange = { id: number; task_id: number; action: string; actor: string; reason: string;
  created_at: string; old_value: string; new_value: string };

export type HandoverData = { generated_at: string; requested_by: string; patients: {
  episode_id: number; name: string; identity_status: "REGISTERED" | "PROVISIONAL" | "VERIFIED";
  priority: number; location: string; area_id: number | null; area_name: string | null;
  owners: { discipline: string; username: string | null; display_name: string | null; active: number | null;
    proposed_username: string | null; proposed_name: string | null }[];
  reevaluations: { service: string; title: string; due_at: string }[];
  tasks: { MEDICAL: number; NURSING: number }; open_alerts: number;
  legacy_lab_orders: number; lab_results: number; lab_reviews: number;
}[] };

export type MedicationItem = { name: string; amount: string; frequency: string; note: string };
export type MedicationValues = { status: "UNKNOWN" | "NONE_REPORTED" | "REPORTED"; items: MedicationItem[]; source: string };
export type PatientMedicationData = Omit<ClinicalRecordData, "profile" | "history"> & {
  profile: MedicationValues & { reviewed_by: string | null; reviewed_at: string | null; episode_id: number | null; revision: number };
  history: { id: number; episode_id: number; username: string; created_at: string; reason: string; before: MedicationValues; after: MedicationValues }[];
};

export type AllergyStatus = "UNKNOWN" | "NONE_KNOWN" | "REPORTED";
export type ClinicalRecordValues<Status extends string = string> = { status: Status; description: string; source: string };
export type ClinicalRecordData<Status extends string = string> = {
  episode_id: number; patient_id: number; category?: string; version: string; can_edit: boolean; responsible: string | null;
  profile: ClinicalRecordValues<Status> & { reviewed_by: string | null; reviewed_at: string | null; episode_id: number | null; revision: number };
  history: { id: number; episode_id: number; username: string; created_at: string; reason: string;
    before: ClinicalRecordValues<Status>; after: ClinicalRecordValues<Status> }[];
  total: number; limit: number; offset: number;
};
export type AllergyValues = ClinicalRecordValues<AllergyStatus>;
export type PatientAllergyData = ClinicalRecordData<AllergyStatus>;
export type BackgroundCategory = "MEDICAL" | "SURGICAL";
export type BackgroundStatus = "UNKNOWN" | "NONE_REPORTED" | "REPORTED";
export type PatientBackgroundData = ClinicalRecordData<BackgroundStatus> & { category: BackgroundCategory };

export type IdentityReview = {
  patient_id: number;
  identity_version: string;
  review_version: string;
  proposed: { name: string; birth_date: string | null; document: string | null };
  candidates: { id: number; name: string; birth_date: string | null; document: string | null; can_confirm_distinct: boolean; resolved: boolean }[];
  history?: { id: number; current: boolean; episode_id: number; reason: string; verification_source: string; username: string; created_at: string;
    identities: { patient_id: number; name: string; birth_date: string | null; document: string | null }[] }[];
};

export type MedicationOwner = { user_id: number | null; username: string | null; display_name: string | null; active: number | null; role: string | null; revision: number };
export type MedicationDose = { task_id: number; order_id: number; position: number; due_at: string; state: "PENDING" | "REVIEW_REQUIRED" | "ADMINISTERED" | "CANCELLED";
  resolution?: { reason: string; actor: string; created_at: string } | null;
  task_status: string; actual_at: string | null; recorded_at: string | null; recorded_by: string | null; note: string | null; revision: number; version: string };
export type MedicationOrder = { id: number; episode_id: number; medication: string; dose: string; route: string; instructions: string;
  created_by: string; created_at: string; stopped_by: string | null; stopped_at: string | null; stop_reason: string | null; pending_count: number; version: string; doses: MedicationDose[] };
export type MedicationHistory = { changes: { id: number; order_id: number; dose_id: number | null; action: string; actor: string; reason: string; created_at: string;
  old_value: { state?: string; due_at?: string; actual_at?: string | null; note?: string; medication?: string } | null; new_value: { state?: string; due_at?: string; actual_at?: string | null; note?: string; medication?: string } }[];
  total: number; limit: number; offset: number };
export type MedicationOrders = { context: { doctor: MedicationOwner | null; nurse: MedicationOwner | null };
  version: string; pending: number; review_required: number; overdue: number; next_due_at: string | null; orders: MedicationOrder[]; history: MedicationHistory };

export type NursingNoteChange = { id: number; note_id: number; old_value: string; new_value: string; reason: string; username: string; created_at: string };
export type NursingNote = { id: number; episode_id: number; note: string; current_note: string; username: string; created_at: string; version: string; can_rectify: boolean; changes: NursingNoteChange[] };
export type NursingNotesData = { episode_id: number; version: string; can_create: boolean;
  owner: { username: string | null; display_name: string | null; active: boolean; role: string | null };
  items: NursingNote[]; total: number; limit: number; offset: number };

export type DischargeInstruction = { id: number; episode_id: number; cycle_id: number; previous_id: number | null;
  care_instructions: string; followup_instructions: string; return_instructions: string;
  patient: { patient_id: number; name: string; birth_date: string | null; document: string | null };
  username: string; author_name: string; created_at: string; reason: string | null; after_discharge: boolean };
export type DischargeInstructionsData = { episode_id: number; status: string; version: string; can_write: boolean;
  current: DischargeInstruction | null; history: DischargeInstruction[]; identity_matches: boolean; owner: string | null;
  issue: { discharge_event_id: number; episode_id: number; version_id: number | null; discharged_at: string } | null };
