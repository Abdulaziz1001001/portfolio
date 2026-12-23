export const serviceOptions = [
  { id: 'erp-hrms', label: 'ERP & HRMS systems' },
  { id: 'web-app', label: 'Web application development' },
  { id: 'database', label: 'Databases & reporting' },
  { id: 'automation', label: 'Workflow optimization & automation discovery' },
  { id: 'general', label: 'General inquiry' },
] as const;

export type Inquiry = {
  service: string;
  name: string;
  email: string;
  details: string;
};

export const publicContact = {
  email: 'azizshaban73@gmail.com',
  whatsapp: '966504600202',
  linkedin: 'https://www.linkedin.com/in/abdulaziz-alikah-127913289',
};

export function isCompleteInquiry(input: Inquiry): boolean {
  return serviceOptions.some(option => option.id === input.service)
    && input.name.trim().length > 0
    && input.details.trim().length > 0;
}

export function buildDraft(input: Inquiry) {
  const service = serviceOptions.find(option => option.id === input.service)?.label ?? 'General inquiry';
  const subject = `Portfolio inquiry: ${service}`;
  const body = [
    'Hi Abdulaziz,',
    '',
    `I’d like to discuss: ${service}`,
    `Name: ${input.name.trim()}`,
    ...(input.email.trim() ? [`Email: ${input.email.trim()}`] : []),
    '',
    'Project details:',
    input.details.trim(),
  ].join('\n');

  return {
    email: `mailto:${publicContact.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`,
    whatsapp: `https://wa.me/${publicContact.whatsapp}?text=${encodeURIComponent(body)}`,
  };
}
