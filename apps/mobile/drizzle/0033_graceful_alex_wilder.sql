CREATE TABLE `fonts` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`userId` integer,
	`name` text NOT NULL,
	FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE TABLE `theme` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`userId` integer NOT NULL,
	`name` text NOT NULL,
	`background` text NOT NULL,
	`foreground` text NOT NULL,
	`textPrimary` text NOT NULL,
	`textSecondary` text NOT NULL,
	`button` text NOT NULL,
	`buttonText` text NOT NULL,
	`uiFont` integer NOT NULL,
	`uiFontSize` integer DEFAULT 16 NOT NULL,
	`noteFont` integer NOT NULL,
	`noteFontSize` integer DEFAULT 16 NOT NULL,
	FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`uiFont`) REFERENCES `fonts`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`noteFont`) REFERENCES `fonts`(`id`) ON UPDATE no action ON DELETE cascade
);
