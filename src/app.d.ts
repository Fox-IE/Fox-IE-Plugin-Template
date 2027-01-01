import type { PluginAccessUser } from '@fox-ie/sdk';

declare global {
	namespace App {
		interface Locals {
			user: (PluginAccessUser & { id: string }) | null;
		}
	}
}

export {};
