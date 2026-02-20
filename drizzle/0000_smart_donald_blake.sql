CREATE TABLE `attributes` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`name` text NOT NULL,
	`slug` text NOT NULL,
	`unit` text,
	`type` text DEFAULT 'number' NOT NULL,
	`category_id` integer NOT NULL,
	`color` text,
	`icon` text,
	`sort_order` integer DEFAULT 0 NOT NULL,
	`active` integer DEFAULT true NOT NULL,
	FOREIGN KEY (`category_id`) REFERENCES `categories`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE UNIQUE INDEX `attributes_slug_unique` ON `attributes` (`slug`);--> statement-breakpoint
CREATE TABLE `categories` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`name` text NOT NULL,
	`slug` text NOT NULL,
	`color` text NOT NULL,
	`icon` text NOT NULL,
	`sort_order` integer DEFAULT 0 NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `categories_name_unique` ON `categories` (`name`);--> statement-breakpoint
CREATE UNIQUE INDEX `categories_slug_unique` ON `categories` (`slug`);--> statement-breakpoint
CREATE TABLE `correlations` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`attribute1_id` integer NOT NULL,
	`attribute2_id` integer NOT NULL,
	`coefficient` real NOT NULL,
	`strength` text NOT NULL,
	`data_point_count` integer NOT NULL,
	`lag_days` integer DEFAULT 0 NOT NULL,
	`calculated_at` text NOT NULL,
	FOREIGN KEY (`attribute1_id`) REFERENCES `attributes`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`attribute2_id`) REFERENCES `attributes`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE UNIQUE INDEX `correlations_pair_lag_idx` ON `correlations` (`attribute1_id`,`attribute2_id`,`lag_days`);--> statement-breakpoint
CREATE TABLE `data_points` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`attribute_id` integer NOT NULL,
	`date` text NOT NULL,
	`value` real NOT NULL,
	`source` text DEFAULT 'manual' NOT NULL,
	`created_at` text NOT NULL,
	`updated_at` text NOT NULL,
	FOREIGN KEY (`attribute_id`) REFERENCES `attributes`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE UNIQUE INDEX `data_points_attr_date_idx` ON `data_points` (`attribute_id`,`date`);--> statement-breakpoint
CREATE TABLE `service_connections` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`service` text NOT NULL,
	`access_token` text,
	`refresh_token` text,
	`token_expires_at` text,
	`status` text DEFAULT 'disconnected' NOT NULL,
	`last_sync_at` text,
	`metadata` text
);
--> statement-breakpoint
CREATE UNIQUE INDEX `service_connections_service_unique` ON `service_connections` (`service`);--> statement-breakpoint
CREATE TABLE `sync_logs` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`service` text NOT NULL,
	`status` text NOT NULL,
	`records_processed` integer DEFAULT 0,
	`error_message` text,
	`started_at` text NOT NULL,
	`completed_at` text
);
