import React from 'react';
import { UserProfile, Experience, Education, Project } from '../types';

interface ProfileEditorProps {
  profile: UserProfile;
  setProfile: React.Dispatch<React.SetStateAction<UserProfile>>;
}

const ProfileEditor: React.FC<ProfileEditorProps> = ({ profile, setProfile }) => {

  const updatePersonalInfo = (key: keyof UserProfile['personalInfo'], value: string) => {
    setProfile(prev => ({
      ...prev,
      personalInfo: { ...prev.personalInfo, [key]: value }
    }));
  };

  const updateArrayItem = (
    section: 'experience' | 'education' | 'projects', 
    id: string, 
    field: string, 
    value: string
  ) => {
    setProfile(prev => ({
      ...prev,
      [section]: prev[section].map((item: any) => {
        if (item.id === id) {
          if (field.includes('.')) {
            const [parent, child] = field.split('.');
            return { ...item, [parent]: { ...item[parent], [child]: value } };
          }
          return { ...item, [field]: value };
        }
        return item;
      })
    }));
  };

  const removeItem = (section: 'experience' | 'education' | 'skills' | 'accomplishments' | 'projects', index: number) => {
     setProfile(prev => {
        const newData = [...prev[section]];
        newData.splice(index, 1);
        return { ...prev, [section]: newData };
     });
  };

  return (
    <div className="space-y-6">
      
      {/* Personal Info */}
      <section className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
        <h2 className="text-xl font-bold text-slate-800 mb-4 flex items-center">
          <span className="bg-blue-100 text-blue-600 p-2 rounded-lg mr-2">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>
          </span>
          Personal Information
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Full Name</label>
            <input 
              type="text" 
              value={profile.personalInfo.fullName || ''}
              onChange={(e) => updatePersonalInfo('fullName', e.target.value)}
              className="w-full px-3 py-2 bg-white text-slate-900 border border-slate-300 rounded-md focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none transition"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Email</label>
            <input 
              type="email" 
              value={profile.personalInfo.email || ''}
              onChange={(e) => updatePersonalInfo('email', e.target.value)}
              className="w-full px-3 py-2 bg-white text-slate-900 border border-slate-300 rounded-md focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none transition"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Phone</label>
            <input 
              type="text" 
              value={profile.personalInfo.phone || ''}
              onChange={(e) => updatePersonalInfo('phone', e.target.value)}
              className="w-full px-3 py-2 bg-white text-slate-900 border border-slate-300 rounded-md focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none transition"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">LinkedIn</label>
            <input 
              type="text" 
              value={profile.personalInfo.linkedin || ''}
              onChange={(e) => updatePersonalInfo('linkedin', e.target.value)}
              className="w-full px-3 py-2 bg-white text-slate-900 border border-slate-300 rounded-md focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none transition"
            />
          </div>
          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-slate-700 mb-1">Portfolio / Website</label>
            <input 
              type="text" 
              value={profile.personalInfo.portfolio || ''}
              onChange={(e) => updatePersonalInfo('portfolio', e.target.value)}
              className="w-full px-3 py-2 bg-white text-slate-900 border border-slate-300 rounded-md focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none transition"
            />
          </div>
          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-slate-700 mb-1">Summary</label>
            <textarea 
              value={profile.personalInfo.summary || ''}
              onChange={(e) => updatePersonalInfo('summary', e.target.value)}
              rows={3}
              className="w-full px-3 py-2 bg-white text-slate-900 border border-slate-300 rounded-md focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none transition"
            />
          </div>
        </div>
      </section>

      {/* Experience */}
      <section className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold text-slate-800 flex items-center">
            <span className="bg-purple-100 text-purple-600 p-2 rounded-lg mr-2">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>
            </span>
            Experience
          </h2>
          <button 
            onClick={() => setProfile(prev => ({...prev, experience: [...prev.experience, { id: crypto.randomUUID(), company: '', role: '', dates: {start: '', end: ''}, description: '' }]}))}
            className="text-sm px-3 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-md font-medium transition"
          >
            + Add
          </button>
        </div>

        <div className="space-y-6">
          {profile.experience.map((exp, idx) => (
            <div key={exp.id} className="p-4 border border-slate-100 rounded-lg bg-slate-50 relative group">
              <button 
                onClick={() => removeItem('experience', idx)}
                className="absolute top-2 right-2 text-slate-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
              </button>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-3">
                <input 
                  placeholder="Role / Job Title"
                  value={exp.role || ''}
                  onChange={(e) => updateArrayItem('experience', exp.id, 'role', e.target.value)}
                  className="font-semibold bg-white text-slate-900 border border-slate-200 rounded px-2 py-1 focus:border-primary-500 focus:outline-none w-full"
                />
                <input 
                  placeholder="Company"
                  value={exp.company || ''}
                  onChange={(e) => updateArrayItem('experience', exp.id, 'company', e.target.value)}
                  className="bg-white text-slate-900 border border-slate-200 rounded px-2 py-1 focus:border-primary-500 focus:outline-none w-full"
                />
              </div>
              <div className="grid grid-cols-2 gap-4 mb-3">
                 <div className="flex items-center space-x-2">
                    <span className="text-xs text-slate-400">Start:</span>
                    <input 
                      type="month"
                      value={exp.dates?.start || ''}
                      onChange={(e) => updateArrayItem('experience', exp.id, 'dates.start', e.target.value)}
                      className="text-sm bg-white text-slate-900 px-2 py-1 rounded border border-slate-200 w-full"
                    />
                 </div>
                 <div className="flex items-center space-x-2">
                    <span className="text-xs text-slate-400">End:</span>
                    <input 
                      type="month"
                      value={exp.dates?.end || ''}
                      onChange={(e) => updateArrayItem('experience', exp.id, 'dates.end', e.target.value)}
                      className="text-sm bg-white text-slate-900 px-2 py-1 rounded border border-slate-200 w-full"
                    />
                 </div>
              </div>
              <textarea 
                placeholder="Description"
                value={exp.description || ''}
                onChange={(e) => updateArrayItem('experience', exp.id, 'description', e.target.value)}
                className="w-full text-sm text-slate-900 bg-white border border-slate-200 rounded p-2 focus:outline-none focus:border-primary-500"
                rows={2}
              />
            </div>
          ))}
          {profile.experience.length === 0 && <p className="text-slate-400 text-sm text-center italic">No experience added yet.</p>}
        </div>
      </section>

      {/* Projects */}
      <section className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold text-slate-800 flex items-center">
            <span className="bg-indigo-100 text-indigo-600 p-2 rounded-lg mr-2">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" /></svg>
            </span>
            Projects
          </h2>
          <button 
             onClick={() => setProfile(prev => ({...prev, projects: [...prev.projects, { id: crypto.randomUUID(), name: '', description: '', link: '', technologies: '' }]}))}
             className="text-sm px-3 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-md font-medium transition"
          >
            + Add
          </button>
        </div>
        <div className="space-y-4">
          {profile.projects.map((proj, idx) => (
             <div key={proj.id} className="p-4 border border-slate-100 rounded-lg bg-slate-50 relative group">
                <button 
                  onClick={() => removeItem('projects', idx)}
                  className="absolute top-2 right-2 text-slate-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                </button>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2 mb-2">
                   <input 
                    placeholder="Project Name" 
                    value={proj.name || ''}
                    onChange={(e) => updateArrayItem('projects', proj.id, 'name', e.target.value)}
                    className="font-semibold bg-white text-slate-900 border border-slate-200 rounded px-2 py-1 focus:border-primary-500 focus:outline-none"
                   />
                   <input 
                    placeholder="Project Link (Github/Demo)" 
                    value={proj.link || ''}
                    onChange={(e) => updateArrayItem('projects', proj.id, 'link', e.target.value)}
                    className="text-blue-600 bg-white border border-slate-200 rounded px-2 py-1 focus:border-primary-500 focus:outline-none text-sm"
                   />
                </div>
                <div className="mb-2">
                   <input 
                    placeholder="Technologies (e.g. React, Node, Python)" 
                    value={proj.technologies || ''}
                    onChange={(e) => updateArrayItem('projects', proj.id, 'technologies', e.target.value)}
                    className="w-full bg-white text-slate-900 px-2 py-1 rounded border border-slate-200 text-xs"
                   />
                </div>
                <textarea 
                  placeholder="Project Description"
                  value={proj.description || ''}
                  onChange={(e) => updateArrayItem('projects', proj.id, 'description', e.target.value)}
                  className="w-full text-sm text-slate-900 bg-white border border-slate-200 rounded p-2 focus:outline-none focus:border-primary-500"
                  rows={2}
                />
             </div>
          ))}
          {profile.projects.length === 0 && <p className="text-slate-400 text-sm text-center italic">No projects added yet.</p>}
        </div>
      </section>

      {/* Education */}
      <section className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold text-slate-800 flex items-center">
            <span className="bg-green-100 text-green-600 p-2 rounded-lg mr-2">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 14l9-5-9-5-9 5 9 5z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 14l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14z" /></svg>
            </span>
            Education
          </h2>
          <button 
             onClick={() => setProfile(prev => ({...prev, education: [...prev.education, { id: crypto.randomUUID(), institution: '', degree: '', branch: '', dates: {start: '', end: ''}, grade: '' }]}))}
             className="text-sm px-3 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-md font-medium transition"
          >
            + Add
          </button>
        </div>
        <div className="space-y-4">
          {profile.education.map((edu, idx) => (
             <div key={edu.id} className="p-4 border border-slate-100 rounded-lg bg-slate-50 relative group">
                <button 
                  onClick={() => removeItem('education', idx)}
                  className="absolute top-2 right-2 text-slate-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                </button>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2 mb-2">
                   <input 
                    placeholder="Institution" 
                    value={edu.institution || ''}
                    onChange={(e) => updateArrayItem('education', edu.id, 'institution', e.target.value)}
                    className="font-semibold bg-white text-slate-900 border border-slate-200 rounded px-2 py-1 focus:border-primary-500 focus:outline-none"
                   />
                   <input 
                    placeholder="Degree (e.g., B.Tech)" 
                    value={edu.degree || ''}
                    onChange={(e) => updateArrayItem('education', edu.id, 'degree', e.target.value)}
                    className="bg-white text-slate-900 border border-slate-200 rounded px-2 py-1 focus:border-primary-500 focus:outline-none"
                   />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-2 text-sm">
                   <input 
                    placeholder="Branch / Major" 
                    value={edu.branch || ''}
                    onChange={(e) => updateArrayItem('education', edu.id, 'branch', e.target.value)}
                    className="bg-white text-slate-900 px-2 py-1 rounded border border-slate-200"
                   />
                   <input 
                    placeholder="Grade / CGPA" 
                    value={edu.grade || ''}
                    onChange={(e) => updateArrayItem('education', edu.id, 'grade', e.target.value)}
                    className="bg-white text-slate-900 px-2 py-1 rounded border border-slate-200"
                   />
                   <div className="flex space-x-1">
                      <input 
                        type="month"
                        placeholder="Start" 
                        value={edu.dates?.start || ''} 
                        onChange={(e) => updateArrayItem('education', edu.id, 'dates.start', e.target.value)}
                        className="w-1/2 bg-white text-slate-900 px-2 py-1 rounded border border-slate-200"
                      />
                      <input 
                        type="month"
                        placeholder="End" 
                        value={edu.dates?.end || ''} 
                        onChange={(e) => updateArrayItem('education', edu.id, 'dates.end', e.target.value)}
                        className="w-1/2 bg-white text-slate-900 px-2 py-1 rounded border border-slate-200"
                      />
                   </div>
                </div>
             </div>
          ))}
           {profile.education.length === 0 && <p className="text-slate-400 text-sm text-center italic">No education details added yet.</p>}
        </div>
      </section>

      {/* Skills */}
      <section className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
        <h2 className="text-xl font-bold text-slate-800 mb-4 flex items-center">
            <span className="bg-orange-100 text-orange-600 p-2 rounded-lg mr-2">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
            </span>
            Skills
        </h2>
        <div className="flex flex-wrap gap-2 mb-3">
           {profile.skills.map((skill, idx) => (
             <span key={idx} className="bg-slate-100 text-slate-700 px-3 py-1 rounded-full text-sm flex items-center">
               {skill}
               <button onClick={() => removeItem('skills', idx)} className="ml-2 text-slate-400 hover:text-red-500">×</button>
             </span>
           ))}
        </div>
        <div className="flex gap-2">
           <input 
             type="text" 
             placeholder="Add a new skill and press Enter"
             className="flex-1 px-3 py-2 bg-white text-slate-900 border border-slate-300 rounded-md focus:ring-2 focus:ring-primary-500 focus:outline-none"
             onKeyDown={(e) => {
               if(e.key === 'Enter') {
                 const val = e.currentTarget.value.trim();
                 if(val) {
                   setProfile(prev => ({ ...prev, skills: [...prev.skills, val] }));
                   e.currentTarget.value = '';
                 }
               }
             }}
           />
        </div>
      </section>

       {/* Learned Fields Section */}
       {Object.keys(profile.customFields).length > 0 && (
        <section className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 border-l-4 border-l-yellow-400">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-bold text-slate-800 flex items-center">
              <span className="bg-yellow-100 text-yellow-600 p-2 rounded-lg mr-2">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" /></svg>
              </span>
              Learned Memory
            </h2>
          </div>
          <p className="text-sm text-slate-500 mb-4">
            These fields were learned from previous job forms you filled out. AutoRes remembers them for next time.
          </p>
          <div className="grid grid-cols-1 gap-3">
             {Object.entries(profile.customFields).map(([key, value]) => (
               <div key={key} className="flex flex-col md:flex-row md:items-center gap-2 border-b border-slate-100 pb-2">
                  <span className="font-semibold text-sm text-slate-700 w-1/3 break-words">{key}</span>
                  <input 
                    value={value || ''}
                    onChange={(e) => setProfile(prev => ({
                      ...prev,
                      customFields: { ...prev.customFields, [key]: e.target.value }
                    }))}
                    className="flex-1 text-sm bg-white text-slate-900 border border-slate-200 hover:border-slate-300 focus:border-primary-500 rounded px-2 py-1 outline-none transition"
                  />
                  <button 
                    onClick={() => {
                       const newCustom = { ...profile.customFields };
                       delete newCustom[key];
                       setProfile(prev => ({ ...prev, customFields: newCustom }));
                    }}
                    className="text-red-400 hover:text-red-600 text-xs"
                  >
                    Forget
                  </button>
               </div>
             ))}
          </div>
        </section>
      )}

    </div>
  );
};

export default ProfileEditor;