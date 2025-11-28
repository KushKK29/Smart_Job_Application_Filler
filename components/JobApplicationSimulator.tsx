import React, { useState, useEffect } from 'react';
import { UserProfile } from '../types';

interface JobApplicationSimulatorProps {
  profile: UserProfile;
  onProfileUpdate: (newProfile: UserProfile) => void;
}

const JobApplicationSimulator: React.FC<JobApplicationSimulatorProps> = ({ profile, onProfileUpdate }) => {
  const [formData, setFormData] = useState<Record<string, string>>({});
  const [customQuestion, setCustomQuestion] = useState("");
  const [activeFields, setActiveFields] = useState<string[]>([
    "Full Name", "Email", "Phone", "LinkedIn", "Latest Company", "Latest Role", "University", "Degree", "Project Link"
  ]);

  // Initial Auto-fill from Profile
  useEffect(() => {
    populateForm();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [profile, activeFields]);

  const populateForm = () => {
    const newFormData: Record<string, string> = {};

    activeFields.forEach(field => {
      // 1. Try mapping from structured profile data
      if (field === "Full Name") newFormData[field] = profile.personalInfo.fullName;
      else if (field === "Email") newFormData[field] = profile.personalInfo.email;
      else if (field === "Phone") newFormData[field] = profile.personalInfo.phone;
      else if (field === "LinkedIn") newFormData[field] = profile.personalInfo.linkedin;
      else if (field === "Latest Company") newFormData[field] = profile.experience[0]?.company || "";
      else if (field === "Latest Role") newFormData[field] = profile.experience[0]?.role || "";
      else if (field === "University") newFormData[field] = profile.education[0]?.institution || "";
      else if (field === "Degree") newFormData[field] = profile.education[0]?.degree || "";
      else if (field === "Project Link") newFormData[field] = profile.projects[0]?.link || "";
      
      // 2. Try finding in "Learned Memory" (customFields)
      else if (profile.customFields[field]) {
        newFormData[field] = profile.customFields[field];
      }
      
      // 3. Keep existing manual input if valid and nothing found above
      else if (formData[field]) {
        newFormData[field] = formData[field];
      } else {
        newFormData[field] = "";
      }
    });
    setFormData(newFormData);
  };

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  // The "Submit" action mimics saving new fields to memory
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Identify fields that are NOT in standard profile but have values
    const standardKeys = ["Full Name", "Email", "Phone", "LinkedIn", "Latest Company", "Latest Role", "University", "Degree", "Project Link"];
    
    const newLearnedFields: Record<string, string> = { ...profile.customFields };
    let hasNewLearning = false;

    Object.entries(formData).forEach(([key, value]) => {
      const val = value as string;
      if (!standardKeys.includes(key) && val.trim() !== "") {
        // If this is a custom field and it has a value, remember it
        if (newLearnedFields[key] !== val) {
            newLearnedFields[key] = val;
            hasNewLearning = true;
        }
      }
    });

    if (hasNewLearning) {
        onProfileUpdate({
            ...profile,
            customFields: newLearnedFields
        });
        alert("Application Submitted! AutoRes has learned your answers for the new fields.");
    } else {
        alert("Application Submitted!");
    }
  };

  const addCustomField = () => {
    if (customQuestion.trim() && !activeFields.includes(customQuestion.trim())) {
      setActiveFields(prev => [...prev, customQuestion.trim()]);
      setCustomQuestion("");
    }
  };

  return (
    <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 h-full">
        <div className="flex justify-between items-center mb-6">
            <div>
                <h2 className="text-xl font-bold text-slate-800">Job Application Simulator</h2>
                <p className="text-sm text-slate-500">Test how AutoRes fills forms and learns new fields.</p>
            </div>
            <div className="bg-blue-50 text-blue-700 px-3 py-1 rounded text-xs font-semibold uppercase tracking-wide">
                Mock Form
            </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
            {activeFields.map(field => (
                <div key={field}>
                    <label className="block text-sm font-medium text-slate-700 mb-1">
                        {field}
                        {/* Visual indicator for source */}
                        {profile.customFields[field] && (
                            <span className="ml-2 text-xs text-yellow-600 bg-yellow-100 px-1 rounded">From Memory</span>
                        )}
                         {!profile.customFields[field] && ["Full Name", "Email", "Project Link"].includes(field) && (
                            <span className="ml-2 text-xs text-green-600 bg-green-100 px-1 rounded">Auto-filled</span>
                        )}
                    </label>
                    <input 
                        type="text"
                        value={formData[field] || ""}
                        onChange={(e) => handleInputChange(field, e.target.value)}
                        className="w-full px-3 py-2 bg-white text-slate-900 border border-slate-300 rounded-md focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none transition"
                        placeholder={`Enter ${field}...`}
                    />
                </div>
            ))}

            <div className="pt-4 border-t border-slate-100 mt-4">
                <label className="block text-sm font-medium text-slate-600 mb-2">Simulate a New/Weird Question:</label>
                <div className="flex gap-2">
                    <input 
                        type="text"
                        value={customQuestion}
                        onChange={(e) => setCustomQuestion(e.target.value)}
                        placeholder="e.g. 'Twitter Handle', 'Expected Salary'"
                        className="flex-1 px-3 py-2 bg-white text-slate-900 border border-slate-300 rounded-md text-sm"
                    />
                    <button 
                        type="button"
                        onClick={addCustomField}
                        className="bg-slate-800 text-white px-4 py-2 rounded-md hover:bg-slate-700 text-sm"
                    >
                        Add Field
                    </button>
                </div>
                <p className="text-xs text-slate-400 mt-2">
                    Tip: Add a field, fill it, and submit. If you refresh or add the same field again later, AutoRes will remember.
                </p>
            </div>

            <button 
                type="submit" 
                className="w-full bg-primary-600 text-white font-bold py-3 rounded-lg shadow-lg shadow-primary-500/30 hover:bg-primary-700 transition transform active:scale-95 mt-4"
            >
                Submit Application
            </button>
        </form>
    </div>
  );
};

export default JobApplicationSimulator;