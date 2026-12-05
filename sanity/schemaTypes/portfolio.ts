import { defineField, defineType } from 'sanity';

const privateField = (name: string, title: string, valueType: 'string' | 'number' = 'string') =>
  defineField({
    name,
    title,
    type: 'object',
    fields: [
      { name: 'value', title: 'Value', type: valueType },
      { name: 'visibility', title: 'Visibility', type: 'string', initialValue: 'private' },
    ],
  });

export const portfolioType = defineType({
  name: 'portfolio',
  title: 'Portfolio',
  type: 'document',
  fields: [
    defineField({
      name: 'meta',
      title: 'Meta',
      type: 'object',
      fields: [
        { name: 'version', type: 'string' },
        { name: 'last_updated', type: 'string' },
        { name: 'note', type: 'text' },
      ],
    }),
    defineField({
      name: 'identity',
      title: 'Identity',
      type: 'object',
      fields: [
        { name: 'name', type: 'string' },
        { name: 'nickname', type: 'string' },
        { name: 'initials', type: 'string' },
        privateField('birthday', 'Birthday (Private)'),
        privateField('age', 'Age (Private)', 'number'),
        {
          name: 'location',
          type: 'object',
          fields: [
            { name: 'city', type: 'string' },
            { name: 'state', type: 'string' },
            { name: 'country', type: 'string' },
            { name: 'pin', type: 'string' },
            { name: 'visibility', type: 'string' },
          ],
        },
        { name: 'email', type: 'string' },
        privateField('phone', 'Phone (Private)'),
        { name: 'domain', type: 'string' },
        { name: 'availability', type: 'string' },
        {
          name: 'education',
          type: 'object',
          fields: [
            { name: 'degree', type: 'string' },
            { name: 'institution', type: 'string' },
            { name: 'start_year', type: 'number' },
            { name: 'end_year', type: 'number' },
            { name: 'cgpa', type: 'number' },
            { name: 'cgpa_scale', type: 'number' },
          ],
        },
      ],
    }),
    defineField({
      name: 'positioning',
      title: 'Positioning & Copy',
      type: 'object',
      fields: [
        { name: 'site_title', type: 'string' },
        { name: 'tagline', type: 'string' },
        { name: 'eyebrow', type: 'string' },
        { name: 'hero_headline', type: 'string' },
        { name: 'hero_lede', type: 'text' },
        { name: 'rotating_roles', type: 'array', of: [{ type: 'string' }] },
        { name: 'art_labels', type: 'array', of: [{ type: 'string' }] },
        { name: 'meta_strip', type: 'array', of: [{ type: 'string' }] },
        { name: 'bio_short', type: 'text' },
        { name: 'bio_long', type: 'array', of: [{ type: 'text' }] },
        {
          name: 'principles',
          type: 'array',
          of: [
            {
              type: 'object',
              fields: [
                { name: 'n', type: 'string' },
                { name: 'title', type: 'string' },
                { name: 'text', type: 'text' },
              ],
            },
          ],
        },
        {
          name: 'section_headlines',
          type: 'object',
          fields: [
            { name: 'about', type: 'string' },
            { name: 'work', type: 'string' },
            { name: 'experience', type: 'string' },
            { name: 'toolkit', type: 'string' },
            { name: 'recognition', type: 'string' },
            { name: 'interests', type: 'string' },
            { name: 'contact', type: 'string' },
          ],
        },
        {
          name: 'section_intros',
          type: 'object',
          fields: [
            { name: 'work', type: 'text' },
            { name: 'experience', type: 'text' },
            { name: 'toolkit', type: 'text' },
            { name: 'recognition', type: 'text' },
          ],
        },
        {
          name: 'seo',
          type: 'object',
          fields: [
            { name: 'description', type: 'text' },
            { name: 'keywords', type: 'array', of: [{ type: 'string' }] },
            { name: 'og_image', type: 'string' },
            { name: 'og_url', type: 'string' },
          ],
        },
      ],
    }),
    defineField({
      name: 'links',
      title: 'Links & Socials',
      type: 'object',
      fields: [
        {
          name: 'social',
          type: 'array',
          of: [
            {
              type: 'object',
              fields: [
                { name: 'id', type: 'string' },
                { name: 'label', type: 'string' },
                { name: 'url', type: 'url' },
                { name: 'show', type: 'boolean' },
                { name: 'note', type: 'string' },
              ],
            },
          ],
        },
        { name: 'old_portfolio', type: 'url' },
        { name: 'resume_pdf', type: 'url' },
      ],
    }),
    defineField({
      name: 'projects',
      title: 'Projects',
      type: 'object',
      fields: [
        {
          name: 'featured',
          type: 'array',
          of: [
            {
              type: 'object',
              fields: [
                { name: 'id', type: 'string' },
                { name: 'index', type: 'string' },
                { name: 'name', type: 'string' },
                { name: 'full_name', type: 'string' },
                { name: 'category', type: 'string' },
                { name: 'type', type: 'string' },
                { name: 'summary', type: 'text' },
                { name: 'visual_caption', type: 'string' },
                { name: 'visual_chips', type: 'array', of: [{ type: 'string' }] },
                { name: 'visual_nodes', type: 'array', of: [{ type: 'string' }] },
                { name: 'pipeline', type: 'array', of: [{ type: 'string' }] },
                {
                  name: 'metrics',
                  type: 'array',
                  of: [
                    {
                      type: 'object',
                      fields: [
                        { name: 'value', type: 'string' },
                        { name: 'label', type: 'string' },
                      ],
                    },
                  ],
                },
                { name: 'stack', type: 'array', of: [{ type: 'string' }] },
                { name: 'context', type: 'string' },
                { name: 'evaluated', type: 'array', of: [{ type: 'string' }] },
                { name: 'url', type: 'url' },
                { name: 'repo', type: 'url' },
                { name: 'cta', type: 'string' },
              ],
            },
          ],
        },
        {
          name: 'industry_project',
          type: 'object',
          fields: [
            { name: 'id', type: 'string' },
            { name: 'name', type: 'string' },
            { name: 'organization', type: 'string' },
            { name: 'summary', type: 'text' },
          ],
        },
        {
          name: 'earlier_builds',
          type: 'array',
          of: [
            {
              type: 'object',
              fields: [
                { name: 'name', type: 'string' },
                { name: 'description', type: 'text' },
                { name: 'short', type: 'string' },
                { name: 'url', type: 'url' },
                { name: 'note', type: 'string' },
              ],
            },
          ],
        },
      ],
    }),
    defineField({
      name: 'experience',
      title: 'Experience',
      type: 'array',
      of: [
        {
          type: 'object',
          fields: [
            { name: 'order', type: 'number' },
            { name: 'organization', type: 'string' },
            { name: 'role', type: 'string' },
            { name: 'dates', type: 'string' },
            { name: 'status', type: 'string' },
            { name: 'type', type: 'string' },
            { name: 'summary', type: 'text' },
            { name: 'note', type: 'string' },
          ],
        },
      ],
    }),
    defineField({
      name: 'skills',
      title: 'Skills',
      type: 'object',
      fields: [
        {
          name: 'application_engineering',
          type: 'object',
          fields: [
            { name: 'description', type: 'text' },
            { name: 'items', type: 'array', of: [{ type: 'string' }] },
          ],
        },
        {
          name: 'data_and_persistence',
          type: 'object',
          fields: [
            { name: 'description', type: 'text' },
            { name: 'items', type: 'array', of: [{ type: 'string' }] },
          ],
        },
        {
          name: 'cloud_and_delivery',
          type: 'object',
          fields: [
            { name: 'description', type: 'text' },
            { name: 'items', type: 'array', of: [{ type: 'string' }] },
          ],
        },
        {
          name: 'ai_and_intelligent_systems',
          type: 'object',
          fields: [
            { name: 'description', type: 'text' },
            { name: 'items', type: 'array', of: [{ type: 'string' }] },
          ],
        },
        {
          name: 'iot',
          type: 'object',
          fields: [{ name: 'items', type: 'array', of: [{ type: 'string' }] }],
        },
        {
          name: 'tools',
          type: 'object',
          fields: [
            {
              name: 'items',
              type: 'array',
              of: [
                {
                  type: 'object',
                  fields: [
                    { name: 'name', type: 'string' },
                    { name: 'url', type: 'url' },
                  ],
                },
              ],
            },
          ],
        },
        { name: 'other', type: 'array', of: [{ type: 'string' }] },
        { name: 'banner_logo_strip', type: 'array', of: [{ type: 'string' }] },
      ],
    }),
    defineField({
      name: 'certifications',
      title: 'Certifications',
      type: 'array',
      of: [
        {
          type: 'object',
          fields: [
            { name: 'name', type: 'string' },
            { name: 'issuer', type: 'string' },
            { name: 'badge', title: 'Local Badge Slug (optional)', type: 'string' },
            { name: 'badgeImage', title: 'Badge Image (Sanity Upload)', type: 'image' },
            { name: 'verify_url', type: 'url' },
            { name: 'credential_id', type: 'string' },
          ],
        },
      ],
    }),
    defineField({
      name: 'awards',
      title: 'Awards',
      type: 'array',
      of: [
        {
          type: 'object',
          fields: [
            { name: 'date', type: 'string' },
            { name: 'label', type: 'string' },
            { name: 'title', type: 'string' },
            { name: 'detail', type: 'string' },
            { name: 'note', type: 'string' },
          ],
        },
      ],
    }),
    defineField({
      name: 'community',
      title: 'Community & Leadership',
      type: 'object',
      fields: [
        { name: 'headline', type: 'string' },
        { name: 'text', type: 'text' },
        { name: 'highlights', type: 'array', of: [{ type: 'string' }] },
        {
          name: 'roles',
          type: 'array',
          of: [
            {
              type: 'object',
              fields: [
                { name: 'org', type: 'string' },
                { name: 'role', type: 'string' },
                { name: 'dates', type: 'string' },
              ],
            },
          ],
        },
      ],
    }),
    defineField({
      name: 'interests',
      title: 'Interests',
      type: 'array',
      of: [
        {
          type: 'object',
          fields: [
            { name: 'id', type: 'string' },
            { name: 'label', type: 'string' },
            { name: 'headline', type: 'string' },
            { name: 'text', type: 'text' },
          ],
        },
      ],
    }),
    defineField({
      name: 'contact',
      title: 'Contact',
      type: 'object',
      fields: [
        { name: 'kicker', type: 'string' },
        { name: 'headline', type: 'string' },
        { name: 'text', type: 'text' },
        {
          name: 'actions',
          type: 'array',
          of: [
            {
              type: 'object',
              fields: [
                { name: 'label', type: 'string' },
                { name: 'url', type: 'string' },
                { name: 'style', type: 'string' },
              ],
            },
          ],
        },
        { name: 'form_fields', type: 'array', of: [{ type: 'string' }] },
      ],
    }),
    defineField({
      name: 'technical',
      title: 'Technical Settings',
      type: 'object',
      fields: [
        { name: 'google_tag_manager_id', type: 'string' },
        { name: 'recaptcha_site_key', type: 'string' },
        { name: 'legacy_contact_endpoint', type: 'string' },
      ],
    }),
  ],
});
