CREATE TABLE `__new_theme` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`userId` integer,
	`name` text NOT NULL,
	`background` text NOT NULL,
	`foreground` text NOT NULL,
	`textPrimary` text NOT NULL,
	`textSecondary` text NOT NULL,
	`button` text NOT NULL,
	`buttonText` text NOT NULL,
	`darkBackground` text DEFAULT '#18181B' NOT NULL,
	`darkForeground` text DEFAULT '#27272A' NOT NULL,
	`darkTextPrimary` text DEFAULT '#FAFAFA' NOT NULL,
	`darkTextSecondary` text DEFAULT '#A1A1AA' NOT NULL,
	`darkButton` text DEFAULT '#FAFAFA' NOT NULL,
	`darkButtonText` text DEFAULT '#18181B' NOT NULL,
	`uiFont` integer NOT NULL,
	`uiFontSize` integer DEFAULT 16 NOT NULL,
	`noteFont` integer NOT NULL,
	`noteFontSize` integer DEFAULT 16 NOT NULL,
	FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`uiFont`) REFERENCES `fonts`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`noteFont`) REFERENCES `fonts`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
INSERT INTO `__new_theme`("id", "userId", "name", "background", "foreground", "textPrimary", "textSecondary", "button", "buttonText", "uiFont", "uiFontSize", "noteFont", "noteFontSize")
SELECT "id", "userId", "name", "background", "foreground", "textPrimary", "textSecondary", "button", "buttonText", "uiFont", "uiFontSize", "noteFont", "noteFontSize" FROM `theme`;--> statement-breakpoint
DROP TABLE `theme`;--> statement-breakpoint
ALTER TABLE `__new_theme` RENAME TO `theme`;--> statement-breakpoint
ALTER TABLE `fonts` ADD `path` text;--> statement-breakpoint
ALTER TABLE `users` ADD `uiFontOverride` integer REFERENCES fonts(id) ON DELETE SET NULL;--> statement-breakpoint
ALTER TABLE `users` ADD `noteFontOverride` integer REFERENCES fonts(id) ON DELETE SET NULL;
