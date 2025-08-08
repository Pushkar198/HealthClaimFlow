import { sql } from 'drizzle-orm';
import {
  index,
  jsonb,
  pgTable,
  timestamp,
  varchar,
  text,
  boolean,
  integer,
  decimal,
  pgEnum,
} from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Session storage table (mandatory for Replit Auth)
export const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
  (table) => [index("IDX_session_expire").on(table.expire)],
);

// User storage table (mandatory for Replit Auth)
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: varchar("email").unique(),
  firstName: varchar("first_name"),
  lastName: varchar("last_name"),
  profileImageUrl: varchar("profile_image_url"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Agent types
export const agentTypeEnum = pgEnum('agent_type', ['regular', 'medical']);

// Agents table
export const agents = pgTable("agents", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id),
  fullName: varchar("full_name").notNull(),
  email: varchar("email").notNull().unique(),
  phoneNumber: varchar("phone_number"),
  agentType: agentTypeEnum("agent_type").notNull().default('regular'),
  medicalLicenseNumber: varchar("medical_license_number"),
  specialization: varchar("specialization"),
  experienceYears: integer("experience_years"),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Claim status and types
export const claimStatusEnum = pgEnum('claim_status', ['pending', 'under_review', 'approved', 'rejected', 'more_info_required']);
export const claimTypeEnum = pgEnum('claim_type', ['reimbursement', 'cashless']);
export const hospitalizationReasonEnum = pgEnum('hospitalization_reason', ['injury', 'illness', 'maternity']);
export const roomCategoryEnum = pgEnum('room_category', ['daycare', 'single', 'twin', 'general']);
export const systemOfMedicineEnum = pgEnum('system_of_medicine', ['allopathy', 'ayurveda', 'homeopathy', 'unani', 'other']);

// Claims table
export const claims = pgTable("claims", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  claimNumber: varchar("claim_number").notNull().unique(),
  
  // Primary Insured Details
  policyNumber: varchar("policy_number").notNull(),
  certificateNumber: varchar("certificate_number"),
  companyId: varchar("company_id"),
  surname: varchar("surname").notNull(),
  firstName: varchar("first_name").notNull(),
  middleName: varchar("middle_name"),
  address: text("address").notNull(),
  city: varchar("city").notNull(),
  state: varchar("state").notNull(),
  pinCode: varchar("pin_code").notNull(),
  phoneNumber: varchar("phone_number").notNull(),
  emailAddress: varchar("email_address").notNull(),
  
  // Insurance History
  hasOtherInsurance: boolean("has_other_insurance"),
  firstInsuranceDate: timestamp("first_insurance_date"),
  hadPreviousHospitalization: boolean("had_previous_hospitalization"),
  
  // Patient Details
  patientSurname: varchar("patient_surname").notNull(),
  patientFirstName: varchar("patient_first_name").notNull(),
  patientMiddleName: varchar("patient_middle_name"),
  patientGender: varchar("patient_gender").notNull(),
  patientAgeYears: integer("patient_age_years").notNull(),
  patientAgeMonths: integer("patient_age_months"),
  patientDateOfBirth: timestamp("patient_date_of_birth"),
  relationshipToInsured: varchar("relationship_to_insured").notNull(),
  patientOccupation: varchar("patient_occupation"),
  
  // Hospitalization Details
  hospitalName: varchar("hospital_name").notNull(),
  roomCategory: roomCategoryEnum("room_category").notNull(),
  hospitalizationReason: hospitalizationReasonEnum("hospitalization_reason").notNull(),
  diseaseDetectionDate: timestamp("disease_detection_date"),
  admissionDate: timestamp("admission_date").notNull(),
  admissionTime: varchar("admission_time"),
  dischargeDate: timestamp("discharge_date").notNull(),
  dischargeTime: varchar("discharge_time"),
  systemOfMedicine: systemOfMedicineEnum("system_of_medicine"),
  
  // Claim Details
  preHospitalizationExpenses: decimal("pre_hospitalization_expenses", { precision: 10, scale: 2 }).default('0'),
  hospitalizationExpenses: decimal("hospitalization_expenses", { precision: 10, scale: 2 }).notNull(),
  postHospitalizationExpenses: decimal("post_hospitalization_expenses", { precision: 10, scale: 2 }).default('0'),
  healthCheckupCost: decimal("health_checkup_cost", { precision: 10, scale: 2 }).default('0'),
  ambulanceCharges: decimal("ambulance_charges", { precision: 10, scale: 2 }).default('0'),
  otherExpenses: decimal("other_expenses", { precision: 10, scale: 2 }).default('0'),
  totalAmount: decimal("total_amount", { precision: 10, scale: 2 }).notNull(),
  preHospitalizationPeriod: integer("pre_hospitalization_period").default(0),
  postHospitalizationPeriod: integer("post_hospitalization_period").default(0),
  claimType: claimTypeEnum("claim_type").notNull(),
  
  // Document Checklist
  hasClaimForm: boolean("has_claim_form").default(false),
  hasHospitalMainBill: boolean("has_hospital_main_bill").default(false),
  hasBreakupBill: boolean("has_breakup_bill").default(false),
  hasPaymentReceipt: boolean("has_payment_receipt").default(false),
  hasDischargeSummary: boolean("has_discharge_summary").default(false),
  hasPharmacyBill: boolean("has_pharmacy_bill").default(false),
  hasOperationNotes: boolean("has_operation_notes").default(false),
  hasECG: boolean("has_ecg").default(false),
  hasInvestigationRequest: boolean("has_investigation_request").default(false),
  hasInvestigationReports: boolean("has_investigation_reports").default(false),
  hasPrescriptions: boolean("has_prescriptions").default(false),
  hasOtherDocs: boolean("has_other_docs").default(false),
  
  // Hospital specific fields
  hospitalRegistrationNumber: varchar("hospital_registration_number"),
  nabhAccreditation: varchar("nabh_accreditation"),
  hospitalContactPerson: varchar("hospital_contact_person"),
  
  // Status and Assignment
  status: claimStatusEnum("status").notNull().default('pending'),
  assignedAgentId: varchar("assigned_agent_id").references(() => agents.id),
  submittedBy: varchar("submitted_by").notNull(), // 'customer' or 'hospital'
  submittedAt: timestamp("submitted_at").defaultNow(),
  reviewedAt: timestamp("reviewed_at"),
  notes: text("notes"),
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Documents table
export const documents = pgTable("documents", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  claimId: varchar("claim_id").references(() => claims.id).notNull(),
  fileName: varchar("file_name").notNull(),
  filePath: varchar("file_path").notNull(),
  fileSize: integer("file_size").notNull(),
  mimeType: varchar("mime_type").notNull(),
  documentType: varchar("document_type").notNull(),
  extractedData: jsonb("extracted_data"),
  uploadedAt: timestamp("uploaded_at").defaultNow(),
});

// Schemas for validation
export const insertUserSchema = createInsertSchema(users).pick({
  email: true,
  firstName: true,
  lastName: true,
  profileImageUrl: true,
});

export const insertAgentSchema = createInsertSchema(agents).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertClaimSchema = createInsertSchema(claims).omit({
  id: true,
  claimNumber: true,
  submittedAt: true,
  createdAt: true,
  updatedAt: true,
});

export const insertDocumentSchema = createInsertSchema(documents).omit({
  id: true,
  uploadedAt: true,
});

// Types
export type UpsertUser = typeof users.$inferInsert;
export type User = typeof users.$inferSelect;
export type InsertAgent = z.infer<typeof insertAgentSchema>;
export type Agent = typeof agents.$inferSelect;
export type InsertClaim = z.infer<typeof insertClaimSchema>;
export type Claim = typeof claims.$inferSelect;
export type InsertDocument = z.infer<typeof insertDocumentSchema>;
export type Document = typeof documents.$inferSelect;
