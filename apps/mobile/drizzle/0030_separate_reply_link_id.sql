CREATE TABLE `__new_note_replies` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`noteId` integer NOT NULL,
	`replyId` integer NOT NULL,
	FOREIGN KEY (`noteId`) REFERENCES `notes`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`replyId`) REFERENCES `notes`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
INSERT INTO `__new_note_replies`("id", "noteId", "replyId") SELECT "id", "noteId", "id" FROM `note_replies`;--> statement-breakpoint
DROP TABLE `note_replies`;--> statement-breakpoint
ALTER TABLE `__new_note_replies` RENAME TO `note_replies`;--> statement-breakpoint
CREATE UNIQUE INDEX `note_replies_replyId_unique` ON `note_replies` (`replyId`);
