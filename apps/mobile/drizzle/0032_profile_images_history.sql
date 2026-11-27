DROP INDEX `profile_images_userId_type_unique`;--> statement-breakpoint
ALTER TABLE `profile_images` ADD `active` integer DEFAULT true NOT NULL;