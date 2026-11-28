import { relations } from 'drizzle-orm';
import { analyticsEvents } from './analytics-events';
import { certifications } from './certifications';
import { educations } from './educations';
import { experiences } from './experiences';
import { projects } from './projects';
import { skills } from './skills';
import { socialLinks } from './social-links';
import { tenants } from './tenants';

export const tenantsRelations = relations(tenants, ({ many }) => ({
  projects: many(projects),
  experiences: many(experiences),
  educations: many(educations),
  certifications: many(certifications),
  skills: many(skills),
  socialLinks: many(socialLinks),
  analyticsEvents: many(analyticsEvents),
}));

export const projectsRelations = relations(projects, ({ one }) => ({
  tenant: one(tenants, {
    fields: [projects.tenantId],
    references: [tenants.id],
  }),
}));

export const experiencesRelations = relations(experiences, ({ one }) => ({
  tenant: one(tenants, {
    fields: [experiences.tenantId],
    references: [tenants.id],
  }),
}));

export const educationsRelations = relations(educations, ({ one }) => ({
  tenant: one(tenants, {
    fields: [educations.tenantId],
    references: [tenants.id],
  }),
}));

export const certificationsRelations = relations(
  certifications,
  ({ one }) => ({
    tenant: one(tenants, {
      fields: [certifications.tenantId],
      references: [tenants.id],
    }),
  }),
);

export const skillsRelations = relations(skills, ({ one }) => ({
  tenant: one(tenants, {
    fields: [skills.tenantId],
    references: [tenants.id],
  }),
}));

export const socialLinksRelations = relations(socialLinks, ({ one }) => ({
  tenant: one(tenants, {
    fields: [socialLinks.tenantId],
    references: [tenants.id],
  }),
}));

export const analyticsEventsRelations = relations(
  analyticsEvents,
  ({ one }) => ({
    tenant: one(tenants, {
      fields: [analyticsEvents.tenantId],
      references: [tenants.id],
    }),
  }),
);
