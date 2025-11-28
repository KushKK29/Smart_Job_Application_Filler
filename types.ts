export interface DateRange {
  start: string; // YYYY-MM
  end: string;   // YYYY-MM or "Present"
}

export interface Experience {
  id: string;
  company: string;
  role: string;
  dates: DateRange;
  description: string;
}

export interface Education {
  id: string;
  institution: string;
  degree: string;
  branch: string;
  dates: DateRange;
  grade: string; // CGPA, Percentage, etc.
}

export interface Project {
  id: string;
  name: string;
  description: string;
  link: string; // URL to github or demo
  technologies: string; // Comma separated
}

export interface PersonalInfo {
  fullName: string;
  email: string;
  phone: string;
  linkedin: string;
  portfolio: string;
  summary: string;
}

export interface UserProfile {
  personalInfo: PersonalInfo;
  experience: Experience[];
  education: Education[];
  projects: Project[];
  skills: string[];
  accomplishments: string[];
  // The memory system for custom fields encountered in forms
  customFields: Record<string, string>;
}

export const INITIAL_PROFILE: UserProfile = {
  personalInfo: {
    fullName: "",
    email: "",
    phone: "",
    linkedin: "",
    portfolio: "",
    summary: "",
  },
  experience: [],
  education: [],
  projects: [],
  skills: [],
  accomplishments: [],
  customFields: {},
};