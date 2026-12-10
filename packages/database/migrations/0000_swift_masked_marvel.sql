CREATE TABLE `invoices` (
	`id` text PRIMARY KEY NOT NULL,
	`merchant_id` text,
	`invoice_number` text NOT NULL,
	`client_name` text NOT NULL,
	`subtotal` real NOT NULL,
	`vat_amount` real NOT NULL,
	`total` real NOT NULL,
	`tax_mode` text NOT NULL,
	`view_count` integer DEFAULT 0,
	`payload` text NOT NULL,
	`created_at` integer DEFAULT CURRENT_TIMESTAMP,
	FOREIGN KEY (`merchant_id`) REFERENCES `merchants`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE TABLE `merchants` (
	`id` text PRIMARY KEY NOT NULL,
	`business_name` text NOT NULL,
	`tax_id` text,
	`cac_number` text,
	`created_at` integer DEFAULT CURRENT_TIMESTAMP
);
--> statement-breakpoint
CREATE TABLE `waitlist_leads` (
	`id` text PRIMARY KEY NOT NULL,
	`merchant_id` text,
	`feature_requested` text NOT NULL,
	`contact_phone` text NOT NULL,
	`created_at` integer DEFAULT CURRENT_TIMESTAMP,
	FOREIGN KEY (`merchant_id`) REFERENCES `merchants`(`id`) ON UPDATE no action ON DELETE no action
);
