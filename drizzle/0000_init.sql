CREATE TABLE `audit_log` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`registration_id` integer,
	`actor` text NOT NULL,
	`action` text NOT NULL,
	`detail` text,
	`created_at` integer NOT NULL,
	FOREIGN KEY (`registration_id`) REFERENCES `registrations`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE TABLE `registrations` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`reference` text NOT NULL,
	`state` text NOT NULL,
	`full_name` text NOT NULL,
	`phone` text NOT NULL,
	`email` text NOT NULL,
	`city` text,
	`umrah_experience` text NOT NULL,
	`party_size` integer DEFAULT 1 NOT NULL,
	`companions` text,
	`rooming_preference` text,
	`emergency_name` text,
	`emergency_relationship` text,
	`emergency_phone` text,
	`accessibility_needs` text,
	`dietary_needs` text,
	`health_consent` integer DEFAULT false NOT NULL,
	`consent_interest` integer NOT NULL,
	`consent_privacy` integer NOT NULL,
	`consent_updates` integer DEFAULT false NOT NULL,
	`payment_deadline` integer,
	`source` text DEFAULT 'web' NOT NULL,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `registrations_reference_unique` ON `registrations` (`reference`);--> statement-breakpoint
CREATE INDEX `registrations_state_idx` ON `registrations` (`state`);