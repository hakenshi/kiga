ALTER TABLE `users` ADD `lightTheme` integer REFERENCES themes(id) ON DELETE set null;--> statement-breakpoint
ALTER TABLE `users` ADD `darkTheme` integer REFERENCES themes(id) ON DELETE set null;--> statement-breakpoint
ALTER TABLE `themes` DROP COLUMN `active`;