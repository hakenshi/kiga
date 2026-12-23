CREATE TABLE `user_genders` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`userId` integer,
	`name` text NOT NULL,
	FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
PRAGMA foreign_keys=OFF;--> statement-breakpoint
CREATE TABLE `__new_behaviors` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`userId` integer,
	`categoryId` integer,
	`name` text,
	`icon` text,
	`orderIndex` integer DEFAULT 0 NOT NULL,
	`deletedAt` integer,
	`createdAt` integer NOT NULL,
	FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`categoryId`) REFERENCES `categories`(`id`) ON UPDATE no action ON DELETE set null
);
--> statement-breakpoint
INSERT INTO `__new_behaviors`("id", "userId", "categoryId", "name", "icon", "orderIndex", "deletedAt", "createdAt") SELECT "id", "userId", "categoryId", "name", "icon", "orderIndex", "deletedAt", "createdAt" FROM `behaviors`;--> statement-breakpoint
DROP TABLE `behaviors`;--> statement-breakpoint
ALTER TABLE `__new_behaviors` RENAME TO `behaviors`;--> statement-breakpoint
PRAGMA foreign_keys=ON;--> statement-breakpoint
CREATE TABLE `__new_note_behaviors` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`noteId` integer NOT NULL,
	`behaviorId` integer NOT NULL,
	FOREIGN KEY (`noteId`) REFERENCES `notes`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`behaviorId`) REFERENCES `behaviors`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
INSERT INTO `__new_note_behaviors`("id", "noteId", "behaviorId") SELECT "id", "noteId", "behaviorId" FROM `note_behaviors`;--> statement-breakpoint
DROP TABLE `note_behaviors`;--> statement-breakpoint
ALTER TABLE `__new_note_behaviors` RENAME TO `note_behaviors`;--> statement-breakpoint
CREATE UNIQUE INDEX `note_behaviors_behaviorId_noteId_unique` ON `note_behaviors` (`behaviorId`,`noteId`);