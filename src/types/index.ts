export type Role = "SUPER_ADMIN" | "ADMIN" | "STUDENT" | "PROFESSOR" | "EXTERNAL";
export type ExternalRequestStatus = "PENDING" | "APPROVED" | "REJECTED";
// PROFESSOR accounts only — ME = this department's faculty, CU = Chula faculty from another department.
export type ProfessorType = "ME" | "CU";
export type NameTitle ="PROF_DR" | "ASSOC_PROF_DR" | "ASST_PROF_DR" | "ASST_PROF" | "LECTURER_DR" | "DR" | "MR" | "MISS" | "MRS";

export type FormType = "B1" | "B1A" | "B1B" | "B1C" | "B1D" | "B2" | "B3" | "B4" | "THESIS" | "SIGNED" | "FINANCE_DOC" | "FINANCE_ATTACH" | "EXAM_RESULT" | "INVITE_LETTER" | "VERY_GOOD_EVAL" | "COVER_PAGE" | "LESSPAPER_RECEIPT" | "GRADUATION_DOCS" | "GRADUATION_MEMO";
export type ProgramType = "PHD" | "ME_MECH" | "ME_CPS";
export type SubmissionType = "PROPOSAL" | "THESIS_DEFENSE";
export type StepStatus = "PENDING" | "APPROVED" | "REJECTED" | "SKIPPED";
export type SubmissionStatus = "DRAFT" | "IN_PROGRESS" | "COMPLETED" | "REJECTED" | "CANCELLED";

export interface MockUser {
  id: string;
  // Thai honorific/academic prefix split out of the name — null/undefined means none set.
  title?: NameTitle | null;
  name: string;
  email: string;
  roles: Role[];
  role: Role; // primary role = roles[0]
  studentId?: string;
  // Every program this user chairs — a professor may chair more than one at once.
  programChairFor?: ProgramType[];
  isFinanceContact?: boolean;
  // Admin-designated หัวหน้าภาควิชา — at most one PROFESSOR account system-wide.
  isDepartmentChair?: boolean;
  // Admin-designated ผู้รับผิดชอบหลัก — the one ADMIN named where a specific staff member is needed.
  isMainAdmin?: boolean;
  affiliation?: string | null;
  phone?: string | null;
  professorType?: ProfessorType | null;
  // Admin-only display order code ("A001"/"B002"/"C003"/"D004") — only present when the viewer
  // is ADMIN (see GET /api/users). Never sent to any other viewer, never directly editable —
  // changed only by an ADMIN dragging a row in AdminUsersPanel's user list.
  rankCode?: string | null;
}

export interface MockExternalRequest {
  id: string;
  title?: NameTitle | null;
  name: string;
  email: string;
  affiliation?: string | null;
  phone?: string | null;
  status: ExternalRequestStatus;
  reviewNote?: string | null;
  requestedById: string;
  createdUserId?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface MockUpload {
  id: string;
  formType: FormType;
  fileName: string;
  fileSize: number;
  uploadedAt: string;
  fileUrl?: string | null;
  /** committee member this copy belongs to — only for per-member forms (THESIS_DEFENSE บ.3) */
  memberId?: string | null;
}

export interface CommitteeAction {
  userId: string;
  name: string;
  decision: "APPROVED" | "REJECTED";
  notes?: string;
  actedAt: string;
}

export interface MockWorkflowStep {
  id: string;
  stepOrder: number;
  role: string; // step role strings (ADVISOR, PROGRAM_CHAIR, etc.) — not same as user Role
  status: StepStatus;
  notes?: string;
  actedAt?: string;
  actedByName?: string;
  actedById?: string;
  committeeMembers?: string[];
  committeeActions?: CommitteeAction[];
}

export type NotificationType = "pending" | "approved" | "rejected" | "info" | "warning";

export interface MockNotification {
  id: string;
  recipientId: string;
  message: string;
  detail: string;
  submissionId: string | null;
  isRead: boolean;
  createdAt: string;
  type: NotificationType;
}

export interface MockSubmission {
  id: string;
  title: string;
  submissionType?: SubmissionType;
  studentId: string;
  advisorId?: string;
  status: SubmissionStatus;
  sourceProposalId?: string | null;
  // Raw committee entries while status === "DRAFT" — some person named here has no account yet.
  // Student-requested cancellation pending ADMIN accept/decline — `status` itself is unchanged
  // until then, and normal workflow actions are frozen while this is true.
  cancelRequested?: boolean;
  cancelRequestedAt?: string | null;
  createdAt: string;
  uploads: MockUpload[];
  workflowSteps: MockWorkflowStep[];
  adminNote?: string;
  studentFullName?: string;
  studentCode?: string;
  program?: ProgramType;
  studentEmail?: string;
  studentPhone?: string;
  headCommitteeId?: string;
  committeeIds?: string[];
  coAdvisorIds?: string[];
  invitedCommitteeIds?: string[];
  programChairId?: string;
  examDate?: string;
  examTime?: string;
  roomNeeded?: boolean;
  parkingNeeded?: boolean;
  carPlate?: string;
}
