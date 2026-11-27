ALTER TABLE `profile_images` ADD `type` text DEFAULT 'avatar' NOT NULL;--> statement-breakpoint
CREATE UNIQUE INDEX `profile_images_userId_type_unique` ON `profile_images` (`userId`,`type`);--> statement-breakpoint
ALTER TABLE `users` ADD `bannerColor` text DEFAULT '#18181B' NOT NULL;