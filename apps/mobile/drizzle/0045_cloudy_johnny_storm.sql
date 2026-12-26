CREATE TABLE `user_pronouns` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`userId` integer,
	`name` text NOT NULL,
	FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
INSERT INTO `user_pronouns` (`userId`, `name`) SELECT `id`, `pronoun` FROM `users` WHERE `pronoun` IS NOT NULL;--> statement-breakpoint
ALTER TABLE `users` DROP COLUMN `pronoun`;