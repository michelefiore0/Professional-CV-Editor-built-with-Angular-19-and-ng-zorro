import type { CVData } from './cv-template.model';

export const maxBytes = 5 * 1024 * 1024;
export const samplePhoto = 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop&crop=face';

export function encodeCV(templateId: string, data: CVData) {
  return JSON.stringify({ version: 1, templateId, data });
}

function fields(record: unknown, keys: string[]) {
  return record !== null && typeof record === 'object' &&
    keys.every(key => typeof (record as Record<string, unknown>)[key] === 'string');
}

function rows(value: unknown, keys: string[]) {
  return Array.isArray(value) && value.length <= 500 && value.every(row => fields(row, keys));
}

export function decodeCV(source: string): { templateId: string; data: CVData } {
  const file = JSON.parse(source);
  const data = file?.data;
  const photo = data?.personalInfo?.photo;
  if (file?.version !== 1 || typeof file.templateId !== 'string' ||
      !['student', 'professional'].includes(data?.userType) ||
      !fields(data.personalInfo, ['name','title','email','phone','location','city','summary']) ||
      (photo !== undefined && photo !== '' && photo !== samplePhoto &&
        (typeof photo !== 'string' || !/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/]+=*$/.test(photo))) ||
      data.photo !== undefined ||
      !rows(data.education, ['institution','degree','city','year','startDate','endDate']) ||
      !rows(data.experience, ['company','position','description','startDate','endDate']) ||
      !rows(data.languages, ['language','level']) ||
      !Array.isArray(data.skills) || data.skills.length > 500 ||
      !data.skills.every((skill: unknown) => typeof skill === 'string')) {
    throw new Error('Formato CV non valido');
  }
  return { templateId: file.templateId, data };
}

export function applyEdits(original: CVData, form: CVData): CVData {
  return {
    ...form,
    userType: original.userType,
    personalInfo: { ...form.personalInfo, city: form.personalInfo.location.split(',')[0].trim() },
    education: form.education.map(item => ({
      ...item, year: item.endDate.match(/\d{4}/)?.[0] ?? item.endDate
    }))
  };
}
