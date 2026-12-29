import { integer, sqliteTable, text, index } from "drizzle-orm/sqlite-core";

export const registrationStates = [
  "received", // interest registered (no payment step yet)
  "pending_payment", // place held until the payment deadline
  "confirmed", // paid
  "failed", // payment failed or deadline passed
  "unmatched", // a transfer that can't yet be tied to a registration
  "waitlisted", // no places left when they registered
  "cancelled",
] as const;
export type RegistrationState = (typeof registrationStates)[number];

export const registrations = sqliteTable(
  "registrations",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    reference: text("reference").notNull().unique(),
    state: text("state", { enum: registrationStates }).notNull(),

    fullName: text("full_name").notNull(),
    phone: text("phone").notNull(),
    email: text("email").notNull(),
    city: text("city"),
    umrahExperience: text("umrah_experience", { enum: ["first", "returning"] }).notNull(),

    partySize: integer("party_size").notNull().default(1),
    companions: text("companions"),
    roomingPreference: text("rooming_preference"),

    emergencyName: text("emergency_name"),
    emergencyRelationship: text("emergency_relationship"),
    emergencyPhone: text("emergency_phone"),

    /** Sensitive: collected only with explicit consent, shown to admins only. */
    accessibilityNeeds: text("accessibility_needs"),
    dietaryNeeds: text("dietary_needs"),
    healthConsent: integer("health_consent", { mode: "boolean" }).notNull().default(false),

    consentInterest: integer("consent_interest", { mode: "boolean" }).notNull(),
    /** Booking terms and cancellation policy. */
    consentTerms: integer("consent_terms", { mode: "boolean" }).notNull().default(false),
    consentPrivacy: integer("consent_privacy", { mode: "boolean" }).notNull(),
    consentUpdates: integer("consent_updates", { mode: "boolean" }).notNull().default(false),

    paymentDeadline: integer("payment_deadline", { mode: "timestamp_ms" }),
    source: text("source").notNull().default("web"),
    createdAt: integer("created_at", { mode: "timestamp_ms" })
      .notNull()
      .$defaultFn(() => new Date()),
    updatedAt: integer("updated_at", { mode: "timestamp_ms" })
      .notNull()
      .$defaultFn(() => new Date()),
  },
  (t) => [index("registrations_state_idx").on(t.state)],
);

export const auditLog = sqliteTable("audit_log", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  registrationId: integer("registration_id").references(() => registrations.id),
  actor: text("actor").notNull(), // "system", "registrant" or an admin email
  action: text("action").notNull(),
  detail: text("detail"),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

export type Registration = typeof registrations.$inferSelect;
export type NewRegistration = typeof registrations.$inferInsert;

export const adminRoles = ["admin", "viewer"] as const;
export type AdminRole = (typeof adminRoles)[number];

export const adminUsers = sqliteTable("admin_users", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  email: text("email").notNull().unique(),
  name: text("name").notNull(),
  passwordHash: text("password_hash").notNull(),
  role: text("role", { enum: adminRoles }).notNull(),
  active: integer("active", { mode: "boolean" }).notNull().default(true),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
  lastLoginAt: integer("last_login_at", { mode: "timestamp_ms" }),
});

export const adminSessions = sqliteTable(
  "admin_sessions",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    /** SHA-256 of the cookie token; the token itself is never stored. */
    tokenHash: text("token_hash").notNull().unique(),
    userId: integer("user_id")
      .notNull()
      .references(() => adminUsers.id, { onDelete: "cascade" }),
    expiresAt: integer("expires_at", { mode: "timestamp_ms" }).notNull(),
    createdAt: integer("created_at", { mode: "timestamp_ms" })
      .notNull()
      .$defaultFn(() => new Date()),
  },
  (t) => [index("admin_sessions_user_idx").on(t.userId)],
);

export type AdminUser = typeof adminUsers.$inferSelect;

export const paymentMethods = ["paystack", "transfer"] as const;
export const paymentStatuses = [
  "initialized", // Paystack checkout started, not paid yet
  "claimed", // the registrant says they made a transfer; the team checks it
  "success", // money received (Paystack verified, or a transfer the team confirmed)
  "failed", // Paystack reported failure
  "rejected", // a claimed transfer the team could not find
  "unmatched", // a transfer received that isn't tied to a registration yet
] as const;
export type PaymentStatus = (typeof paymentStatuses)[number];

export const payments = sqliteTable(
  "payments",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    registrationId: integer("registration_id").references(() => registrations.id),
    method: text("method", { enum: paymentMethods }).notNull(),
    status: text("status", { enum: paymentStatuses }).notNull(),
    /** Amount in kobo (₦1 = 100 kobo). */
    amountKobo: integer("amount_kobo").notNull(),
    currency: text("currency").notNull().default("NGN"),
    /** Paystack transaction reference (unique). Null for transfers. */
    providerReference: text("provider_reference").unique(),
    payerName: text("payer_name"),
    /** For transfers: the narration or bank reference as seen on the statement. */
    narration: text("narration"),
    paidAt: integer("paid_at", { mode: "timestamp_ms" }),
    /** Paystack's verification response, kept for reconciliation. Never contains card numbers. */
    raw: text("raw"),
    recordedBy: text("recorded_by"),
    createdAt: integer("created_at", { mode: "timestamp_ms" })
      .notNull()
      .$defaultFn(() => new Date()),
    updatedAt: integer("updated_at", { mode: "timestamp_ms" })
      .notNull()
      .$defaultFn(() => new Date()),
  },
  (t) => [index("payments_registration_idx").on(t.registrationId), index("payments_status_idx").on(t.status)],
);

export type Payment = typeof payments.$inferSelect;
