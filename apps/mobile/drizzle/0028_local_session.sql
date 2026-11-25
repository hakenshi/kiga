CREATE TABLE `sessions` (
	`id` integer PRIMARY KEY DEFAULT 1 NOT NULL,
	`userId` integer NOT NULL,
	FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE cascade,
	CONSTRAINT "sessions_singleton" CHECK("sessions"."id" = 1)
);
