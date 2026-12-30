import type { ChangeKind, ResourceChange, TerraformAction, TerraformPlan } from './types.js';

// null means "nothing is changing" (no-op or read)
export function getKind(actions: TerraformAction[]): ChangeKind | null {
  if (actions.includes('create') && actions.includes('delete')) return 'replace';
  if (actions.includes('create')) return 'create';
  if (actions.includes('update')) return 'update';
  if (actions.includes('delete')) return 'delete';
  return null;
}

export function countChanges(plan: TerraformPlan): Record<ChangeKind, number> {
  const counts = { create: 0, update: 0, delete: 0, replace: 0 };
  const resources: ResourceChange[] = plan.resource_changes ?? [];

  for (const resource of resources) {
    const kind = getKind(resource.change.actions);
    if (kind) counts[kind]++;
  }

  return counts;
}