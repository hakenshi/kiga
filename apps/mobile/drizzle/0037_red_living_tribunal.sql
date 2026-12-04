ALTER TABLE `themes` ADD `variant` text DEFAULT 'light' NOT NULL;--> statement-breakpoint
ALTER TABLE `themes` DROP COLUMN `darkBackground`;--> statement-breakpoint
ALTER TABLE `themes` DROP COLUMN `darkForeground`;--> statement-breakpoint
ALTER TABLE `themes` DROP COLUMN `darkTextPrimary`;--> statement-breakpoint
ALTER TABLE `themes` DROP COLUMN `darkTextSecondary`;--> statement-breakpoint
ALTER TABLE `themes` DROP COLUMN `darkButton`;--> statement-breakpoint
ALTER TABLE `themes` DROP COLUMN `darkButtonText`;