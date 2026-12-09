DELETE FROM `themes`;--> statement-breakpoint
ALTER TABLE `themes` ADD `card` text NOT NULL;--> statement-breakpoint
ALTER TABLE `themes` ADD `border` text NOT NULL;--> statement-breakpoint
ALTER TABLE `themes` ADD `mutedForeground` text NOT NULL;--> statement-breakpoint
ALTER TABLE `themes` ADD `primary` text NOT NULL;--> statement-breakpoint
ALTER TABLE `themes` ADD `primaryForeground` text NOT NULL;--> statement-breakpoint
ALTER TABLE `themes` ADD `secondary` text NOT NULL;--> statement-breakpoint
ALTER TABLE `themes` ADD `secondaryForeground` text NOT NULL;--> statement-breakpoint
ALTER TABLE `themes` ADD `accent` text NOT NULL;--> statement-breakpoint
ALTER TABLE `themes` ADD `accentForeground` text NOT NULL;--> statement-breakpoint
ALTER TABLE `themes` ADD `destructive` text NOT NULL;--> statement-breakpoint
ALTER TABLE `themes` ADD `destructiveForeground` text NOT NULL;--> statement-breakpoint
ALTER TABLE `themes` DROP COLUMN `textPrimary`;--> statement-breakpoint
ALTER TABLE `themes` DROP COLUMN `textSecondary`;--> statement-breakpoint
ALTER TABLE `themes` DROP COLUMN `button`;--> statement-breakpoint
ALTER TABLE `themes` DROP COLUMN `buttonText`;