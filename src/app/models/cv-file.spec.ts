import { applyEdits, decodeCV, encodeCV } from './cv-file';
import { CVTemplateService } from '../services/cv-template.service';
import { CVData } from './cv-template.model';

describe('CV drafts', () => {
  let data: CVData;
  beforeEach(() => {
    new CVTemplateService().getSampleData('student').subscribe(sample => data = structuredClone(sample));
  });

  it('restores the selected layout and all fields', () => {
    expect(decodeCV(encodeCV('modern-1', data))).toEqual({ templateId: 'modern-1', data });
  });

  it('keeps the profile and derives fields used by compact templates', () => {
    data.personalInfo.location = 'Bari, Italia';
    data.education[0].endDate = '2025-09';
    const result = applyEdits(data, { ...data, userType: undefined });
    expect(result.userType).toBe('student');
    expect(result.personalInfo.city).toBe('Bari');
    expect(result.education[0].year).toBe('2025');
  });

  it('rejects unknown versions and incomplete records', () => {
    expect(() => decodeCV(JSON.stringify({version: 2, templateId: 'modern-1', data}))).toThrow();
    expect(() => decodeCV(encodeCV('modern-1', {...data, languages: [{}] as CVData['languages']}))).toThrow();
  });

  it('rejects arbitrary external images', () => {
    data.personalInfo.photo = 'https://example.org/avatar.png';
    expect(() => decodeCV(encodeCV('modern-1', data))).toThrow();
  });

  it('accepts a CV without experience or a photo', () => {
    data.experience = [];
    data.personalInfo.photo = '';
    expect(decodeCV(encodeCV('simple-1', data)).data).toEqual(data);
  });
});
