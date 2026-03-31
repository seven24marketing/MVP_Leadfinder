import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, decimal, timestamp, jsonb, boolean } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const companies = pgTable("companies", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  industry: text("industry").notNull(),
  location: text("location").notNull(),
  employeeCount: text("employee_count").notNull(),
  revenue: text("revenue"), // Annual revenue range
  fundingStage: text("funding_stage"), // Seed, Series A, etc.
  technologies: text("technologies").array(), // Technologies they use
  businessModel: text("business_model"), // B2B, B2C, etc.
  founded: integer("founded"),
  tagline: text("tagline"),
  website: text("website"),
  linkedinUrl: text("linkedin_url"),
  phoneNumber: text("phone_number"),
  leadScore: integer("lead_score").notNull().default(0),
  createdAt: timestamp("created_at").defaultNow(),
});

export const contacts = pgTable("contacts", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  companyId: varchar("company_id").notNull().references(() => companies.id),
  name: text("name").notNull(),
  title: text("title").notNull(),
  email: text("email").notNull(),
  linkedinUrl: text("linkedin_url"),
  phone: text("phone"),
  officeLocation: text("office_location"),
  hierarchyLevel: integer("hierarchy_level").notNull().default(1), // 1-5 scale (5 being CEO)
  purchaseProbability: decimal("purchase_probability", { precision: 5, scale: 2 }).notNull().default("0.00"),
  bestContactTime: text("best_contact_time"), // e.g., "9:00 AM - 11:00 AM PST"
  bestContactMethod: text("best_contact_method"), // email, phone, linkedin
  matchScore: integer("match_score").notNull().default(0),
  isDecisionMaker: integer("is_decision_maker").notNull().default(0), // 0 or 1 (boolean)
  aiAnalysis: text("ai_analysis"),
  aiVerified: integer("ai_verified").notNull().default(0), // 0 or 1 (boolean)
  createdAt: timestamp("created_at").defaultNow(),
});

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  credits: integer("credits").notNull().default(100),
});

export const insertCompanySchema = createInsertSchema(companies).omit({
  id: true,
  createdAt: true,
});

export const insertContactSchema = createInsertSchema(contacts).omit({
  id: true,
  createdAt: true,
});

export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
});

export type InsertCompany = z.infer<typeof insertCompanySchema>;
export type Company = typeof companies.$inferSelect;
export type InsertContact = z.infer<typeof insertContactSchema>;
export type Contact = typeof contacts.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

export const searchFiltersSchema = z.object({
  query: z.string().optional(),
  industry: z.string().optional(),
  companySize: z.string().optional(),
  location: z.string().optional(),
  revenue: z.string().optional(),
  fundingStage: z.string().optional(),
  businessModel: z.string().optional(),
  technologies: z.string().optional(),
  leadScore: z.string().optional(),
});

export type SearchFilters = z.infer<typeof searchFiltersSchema>;

// CRM Tables
export const crmLeads = pgTable("crm_leads", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  companyId: varchar("company_id").references(() => companies.id).notNull(),
  contactId: varchar("contact_id").references(() => contacts.id),
  userId: varchar("user_id").references(() => users.id).notNull(),
  status: text("status", { enum: ["new", "contacted", "qualified", "proposal", "negotiation", "closed-won", "closed-lost", "on-hold"] }).default("new").notNull(),
  priority: text("priority", { enum: ["low", "medium", "high", "urgent"] }).default("medium").notNull(),
  source: text("source").default("search"),
  value: integer("estimated_value"), // in dollars
  probability: integer("close_probability").default(0), // percentage 0-100
  expectedCloseDate: timestamp("expected_close_date"),
  actualCloseDate: timestamp("actual_close_date"),
  notes: text("notes"),
  tags: text("tags").array(),
  customFields: jsonb("custom_fields"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const crmActivities = pgTable("crm_activities", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  leadId: varchar("lead_id").references(() => crmLeads.id).notNull(),
  userId: varchar("user_id").references(() => users.id).notNull(),
  type: text("type", { enum: ["call", "email", "meeting", "task", "note", "linkedin", "demo", "proposal"] }).notNull(),
  subject: text("subject").notNull(),
  description: text("description"),
  outcome: text("outcome", { enum: ["positive", "neutral", "negative", "no-response"] }),
  contactMethod: text("contact_method", { enum: ["phone", "email", "in-person", "video-call", "linkedin", "text"] }),
  duration: integer("duration_minutes"),
  scheduledAt: timestamp("scheduled_at"),
  completedAt: timestamp("completed_at"),
  isCompleted: boolean("is_completed").default(false).notNull(),
  attachments: text("attachments").array(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const crmTasks = pgTable("crm_tasks", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  leadId: varchar("lead_id").references(() => crmLeads.id).notNull(),
  userId: varchar("user_id").references(() => users.id).notNull(),
  title: text("title").notNull(),
  description: text("description"),
  type: text("type", { enum: ["follow-up", "call", "email", "meeting", "demo", "proposal", "research"] }).notNull(),
  priority: text("priority", { enum: ["low", "medium", "high", "urgent"] }).default("medium").notNull(),
  status: text("status", { enum: ["pending", "in-progress", "completed", "cancelled"] }).default("pending").notNull(),
  dueDate: timestamp("due_date").notNull(),
  completedAt: timestamp("completed_at"),
  reminder: timestamp("reminder_at"),
  relatedActivityId: varchar("related_activity_id").references(() => crmActivities.id),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const crmNotes = pgTable("crm_notes", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  leadId: varchar("lead_id").references(() => crmLeads.id).notNull(),
  userId: varchar("user_id").references(() => users.id).notNull(),
  content: text("content").notNull(),
  type: text("type", { enum: ["general", "call-summary", "meeting-notes", "research", "strategy"] }).default("general").notNull(),
  isPrivate: boolean("is_private").default(false).notNull(),
  tags: text("tags").array(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// Relations for CRM
export const crmLeadsRelations = relations(crmLeads, ({ one, many }) => ({
  company: one(companies, { fields: [crmLeads.companyId], references: [companies.id] }),
  contact: one(contacts, { fields: [crmLeads.contactId], references: [contacts.id] }),
  user: one(users, { fields: [crmLeads.userId], references: [users.id] }),
  activities: many(crmActivities),
  tasks: many(crmTasks),
  notes: many(crmNotes),
}));

export const crmActivitiesRelations = relations(crmActivities, ({ one }) => ({
  lead: one(crmLeads, { fields: [crmActivities.leadId], references: [crmLeads.id] }),
  user: one(users, { fields: [crmActivities.userId], references: [users.id] }),
}));

export const crmTasksRelations = relations(crmTasks, ({ one }) => ({
  lead: one(crmLeads, { fields: [crmTasks.leadId], references: [crmLeads.id] }),
  user: one(users, { fields: [crmTasks.userId], references: [users.id] }),
  relatedActivity: one(crmActivities, { fields: [crmTasks.relatedActivityId], references: [crmActivities.id] }),
}));

export const crmNotesRelations = relations(crmNotes, ({ one }) => ({
  lead: one(crmLeads, { fields: [crmNotes.leadId], references: [crmLeads.id] }),
  user: one(users, { fields: [crmNotes.userId], references: [users.id] }),
}));

// CRM Insert Schemas
export const insertCrmLeadSchema = createInsertSchema(crmLeads).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertCrmActivitySchema = createInsertSchema(crmActivities).omit({
  id: true,
  createdAt: true,
});

export const insertCrmTaskSchema = createInsertSchema(crmTasks).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertCrmNoteSchema = createInsertSchema(crmNotes).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

// CRM Types
export type CrmLead = typeof crmLeads.$inferSelect;
export type InsertCrmLead = z.infer<typeof insertCrmLeadSchema>;
export type CrmActivity = typeof crmActivities.$inferSelect;
export type InsertCrmActivity = z.infer<typeof insertCrmActivitySchema>;
export type CrmTask = typeof crmTasks.$inferSelect;
export type InsertCrmTask = z.infer<typeof insertCrmTaskSchema>;
export type CrmNote = typeof crmNotes.$inferSelect;
export type InsertCrmNote = z.infer<typeof insertCrmNoteSchema>;
