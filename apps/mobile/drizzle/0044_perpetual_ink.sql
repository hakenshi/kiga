INSERT INTO `user_genders` (`userId`, `name`) SELECT `id`, `gender` FROM `users` WHERE `gender` IS NOT NULL;--> statement-breakpoint
ALTER TABLE `users` DROP COLUMN `gender`;