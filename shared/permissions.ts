import type { RoleSlug } from "./constants.js";

export const PERMISSIONS = [
  "dashboard.read",
  "leads.read",
  "leads.write",
  "leads.delete",
  "leads.export",
  "projects.read",
  "projects.write",
  "projects.delete",
  "projects.convert",
  "services.read",
  "services.write",
  "services.publish",
  "services.delete",
  "products.read",
  "products.write",
  "products.publish",
  "products.delete",
  "portfolio.read",
  "portfolio.write",
  "portfolio.publish",
  "portfolio.delete",
  "testimonials.read",
  "testimonials.write",
  "testimonials.publish",
  "testimonials.delete",
  "cms.read",
  "cms.write",
  "cms.publish",
  "video.read",
  "video.write",
  "video.delete",
  "media.read",
  "media.write",
  "media.delete",
  "team.read",
  "team.manage",
  "settings.read",
  "settings.manage",
  "audit.read",
] as const;

export type Permission = (typeof PERMISSIONS)[number];

export const ROLE_LABELS: Record<RoleSlug, string> = {
  super_admin: "Super Admin",
  admin: "Admin",
  editor: "Editor",
  project_manager: "Project Manager",
};

export const ROLE_DESCRIPTIONS: Record<RoleSlug, string> = {
  super_admin: "Complete platform access including roles, security logs, and system settings.",
  admin: "Manages leads, projects, content publishing, team invitations, and agency settings.",
  editor: "Creates and edits services, portfolio case studies, testimonials, CMS drafts, and video ads.",
  project_manager: "Manages assigned client projects, deliverables, notes, media, and linked leads.",
};

export const ROLE_PERMISSIONS: Record<RoleSlug, readonly Permission[]> = {
  super_admin: PERMISSIONS,
  admin: [
    "dashboard.read",
    "leads.read",
    "leads.write",
    "leads.delete",
    "leads.export",
    "projects.read",
    "projects.write",
    "projects.delete",
    "projects.convert",
    "services.read",
    "services.write",
    "services.publish",
    "services.delete",
    "products.read",
    "products.write",
    "products.publish",
    "products.delete",
    "portfolio.read",
    "portfolio.write",
    "portfolio.publish",
    "portfolio.delete",
    "testimonials.read",
    "testimonials.write",
    "testimonials.publish",
    "testimonials.delete",
    "cms.read",
    "cms.write",
    "cms.publish",
    "video.read",
    "video.write",
    "video.delete",
    "media.read",
    "media.write",
    "media.delete",
    "team.read",
    "team.manage",
    "settings.read",
    "settings.manage",
    "audit.read",
  ],
  editor: [
    "dashboard.read",
    "leads.read",
    "projects.read",
    "services.read",
    "services.write",
    "products.read",
    "products.write",
    "portfolio.read",
    "portfolio.write",
    "testimonials.read",
    "testimonials.write",
    "cms.read",
    "cms.write",
    "video.read",
    "video.write",
    "media.read",
    "media.write",
  ],
  project_manager: [
    "dashboard.read",
    "leads.read",
    "leads.write",
    "projects.read",
    "projects.write",
    "projects.convert",
    "services.read",
    "products.read",
    "portfolio.read",
    "testimonials.read",
    "video.read",
    "video.write",
    "media.read",
    "media.write",
  ],
};

export function hasPermission(role: RoleSlug | undefined | null, permission: Permission): boolean {
  if (!role) return false;
  return ROLE_PERMISSIONS[role].includes(permission);
}

export function hasAnyPermission(
  role: RoleSlug | undefined | null,
  permissions: readonly Permission[]
): boolean {
  if (!role) return false;
  return permissions.some((p) => ROLE_PERMISSIONS[role].includes(p));
}
