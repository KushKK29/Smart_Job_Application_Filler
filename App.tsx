import React, { useState, useEffect, useRef } from 'react';
import { UserProfile, INITIAL_PROFILE } from './types';
import ResumeUploader from './components/ResumeUploader';
import ProfileEditor from './components/ProfileEditor';
import JobApplicationSimulator from './components/JobApplicationSimulator';
import BookmarkletGenerator from './components/BookmarkletGenerator';
import SettingsModal from './components/SettingsModal';

const App: React.FC = () => {
  // Persistence logic using localStorage
  const [profile, setProfile] = useState<UserProfile>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('autoResProfile');
      return saved ? JSON.parse(saved) : INITIAL_PROFILE;
    }
    return INITIAL_PROFILE;
  });

  const [userApiKey, setUserApiKey] = useState<string>(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('autoResApiKey') || "";
    }
    return "";
  });

  const [activeTab, setActiveTab] = useState<'profile' | 'simulator' | 'connect'>('profile');
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [newLearnedData, setNewLearnedData] = useState<Record<string, string> | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Save to local storage whenever profile changes
  useEffect(() => {
    localStorage.setItem('autoResProfile', JSON.stringify(profile));
  }, [profile]);

  // Handle Incoming Learning Data from Bookmarklet
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const action = params.get('action');
    const dataStr = params.get('data');

    if (action === 'learn' && dataStr) {
        try {
            const data = JSON.parse(decodeURIComponent(dataStr));
            // Filter out known data to avoid redundancy
            const potentialNewFields: Record<string, string> = {};
            const knownValues = new Set([
                profile.personalInfo.fullName,
                profile.personalInfo.email,
                profile.personalInfo.phone,
                profile.personalInfo.linkedin,
                ...Object.values(profile.customFields)
            ]);

            Object.entries(data).forEach(([key, value]) => {
                const val = String(value).trim();
                if (val && !knownValues.has(val) && val.length < 100) {
                     // Simple heuristic to ignore very long texts or duplicate values
                     potentialNewFields[key] = val;
                }
            });

            if (Object.keys(potentialNewFields).length > 0) {
                setNewLearnedData(potentialNewFields);
                setActiveTab('profile'); // Switch to profile to show the modal/alert
            } else {
                // If everything is already known
                window.history.replaceState({}, '', window.location.pathname);
                alert("Welcome back! No new unique fields were found to learn.");
            }
        } catch (e) {
            console.error("Failed to parse learned data", e);
        }
    }
  }, []); // Run once on mount

  const handleParsedData = (data: Partial<UserProfile>) => {
    setProfile(prev => ({
      ...prev,
      personalInfo: { ...prev.personalInfo, ...data.personalInfo },
      experience: [...prev.experience, ...(data.experience || [])],
      education: [...prev.education, ...(data.education || [])],
      projects: [...prev.projects, ...(data.projects || [])], // Add new projects
      skills: [...new Set([...prev.skills, ...(data.skills || [])])], // Unique skills
      accomplishments: [...prev.accomplishments, ...(data.accomplishments || [])],
    }));
  };

  const handleReset = () => {
    if(confirm("Are you sure? This will clear all data including learned memory.")) {
        setProfile(INITIAL_PROFILE);
    }
  };

  const saveLearnedFields = (selectedFields: Record<string, string>) => {
      setProfile(prev => ({
          ...prev,
          customFields: { ...prev.customFields, ...selectedFields }
      }));
      setNewLearnedData(null);
      window.history.replaceState({}, '', window.location.pathname); // Clean URL
      alert("Success! AutoRes has learned these new fields.");
  };

  const handleSaveApiKey = (key: string) => {
    setUserApiKey(key);
    localStorage.setItem('autoResApiKey', key);
  };

  // Export Data to JSON
  const handleExport = () => {
    const exportData = {
        profile,
        // We do NOT export the API Key for security
    };
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(exportData, null, 2));
    const downloadAnchorNode = document.createElement('a');
    downloadAnchorNode.setAttribute("href", dataStr);
    downloadAnchorNode.setAttribute("download", "autores_backup.json");
    document.body.appendChild(downloadAnchorNode);
    downloadAnchorNode.click();
    downloadAnchorNode.remove();
  };

  // Import Data from JSON
  const handleImportClick = () => {
    fileInputRef.current?.click();
  };

  const handleImportFile = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const json = JSON.parse(e.target?.result as string);
        if (json.profile) {
            // New format
            setProfile(json.profile);
            alert("Profile loaded successfully!");
        } else if (json.personalInfo) { 
            // Legacy/Direct format
            setProfile(json);
            alert("Profile loaded successfully!");
        } else {
            alert("Invalid profile file.");
        }
      } catch (err) {
        alert("Error reading file.");
      }
    };
    reader.readAsText(file);
    event.target.value = '';
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 pb-20">
      
      <SettingsModal 
        isOpen={isSettingsOpen} 
        onClose={() => setIsSettingsOpen(false)} 
        onSave={handleSaveApiKey}
        currentKey={userApiKey}
      />

      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center space-x-2">
             <div className="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center text-white font-bold text-lg shadow-md shadow-primary-500/20">A</div>
             <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-primary-600 to-indigo-600">
               AutoRes
             </h1>
          </div>
          <div className="flex items-center space-x-3">
             <button
               onClick={() => setIsSettingsOpen(true)}
               className={`text-sm px-3 py-1.5 rounded-md transition flex items-center space-x-1 ${!userApiKey ? 'bg-amber-100 text-amber-700 animate-pulse' : 'bg-slate-100 text-slate-600 hover:text-slate-900'}`}
               title="API Settings"
             >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                <span className="hidden sm:inline">Settings</span>
                {!userApiKey && <span className="ml-1 text-xs font-bold text-amber-600">!</span>}
             </button>
             <div className="h-4 w-px bg-slate-300 mx-1"></div>
             <button 
               onClick={handleExport}
               className="text-sm text-slate-600 hover:text-primary-600 transition flex items-center"
               title="Backup Data"
             >
               <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>
               <span className="hidden sm:inline">Export</span>
             </button>
             <button 
               onClick={handleImportClick}
               className="text-sm text-slate-600 hover:text-primary-600 transition flex items-center"
               title="Restore Data"
             >
               <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" /></svg>
               <span className="hidden sm:inline">Import</span>
             </button>
             <input 
               type="file" 
               ref={fileInputRef} 
               onChange={handleImportFile} 
               accept=".json" 
               className="hidden" 
             />
             <div className="h-4 w-px bg-slate-300 mx-2"></div>
             <button 
               onClick={handleReset}
               className="text-sm text-slate-500 hover:text-red-600 transition"
             >
               Reset
             </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">

        {/* Learning Confirmation Modal */}
        {newLearnedData && (
            <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
                <div className="bg-white rounded-xl shadow-2xl max-w-lg w-full p-6 animate-in fade-in zoom-in duration-300">
                    <h3 className="text-xl font-bold text-slate-800 mb-2">Found New Fields!</h3>
                    <p className="text-sm text-slate-500 mb-4">We detected these values from the external form. Select the ones you want AutoRes to remember.</p>
                    
                    <div className="bg-slate-50 rounded-lg p-4 max-h-60 overflow-y-auto space-y-2 mb-4">
                        {Object.entries(newLearnedData).map(([key, value]) => (
                            <div key={key} className="flex items-center justify-between border-b border-slate-200 last:border-0 pb-2 last:pb-0">
                                <div className="flex-1">
                                    <div className="text-xs font-bold text-slate-500 uppercase">{key}</div>
                                    <div className="text-sm text-slate-800 truncate">{value}</div>
                                </div>
                                <button 
                                    onClick={() => {
                                        const next = {...newLearnedData};
                                        delete next[key];
                                        setNewLearnedData(Object.keys(next).length ? next : null);
                                    }}
                                    className="text-red-500 hover:text-red-700 p-2"
                                >
                                    ✕
                                </button>
                            </div>
                        ))}
                    </div>
                    
                    <div className="flex gap-3">
                        <button 
                            onClick={() => { setNewLearnedData(null); window.history.replaceState({}, '', window.location.pathname); }}
                            className="flex-1 py-2 text-slate-600 hover:bg-slate-100 rounded-lg transition"
                        >
                            Discard
                        </button>
                        <button 
                            onClick={() => saveLearnedFields(newLearnedData)}
                            className="flex-1 py-2 bg-primary-600 text-white rounded-lg font-bold hover:bg-primary-700 transition"
                        >
                            Save to Memory
                        </button>
                    </div>
                </div>
            </div>
        )}
        
        {/* Navigation Tabs */}
        <div className="flex space-x-2 mb-8 bg-white p-1 rounded-lg shadow-sm border border-slate-200 inline-flex w-full md:w-auto">
            <button 
                onClick={() => setActiveTab('profile')}
                className={`flex-1 md:flex-none px-6 py-2 text-sm font-medium rounded-md transition ${activeTab === 'profile' ? 'bg-primary-50 text-primary-700 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
            >
                My Profile
            </button>
            <button 
                onClick={() => setActiveTab('simulator')}
                className={`flex-1 md:flex-none px-6 py-2 text-sm font-medium rounded-md transition ${activeTab === 'simulator' ? 'bg-primary-50 text-primary-700 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
            >
                Simulator
            </button>
            <button 
                onClick={() => setActiveTab('connect')}
                className={`flex-1 md:flex-none px-6 py-2 text-sm font-medium rounded-md transition ${activeTab === 'connect' ? 'bg-primary-50 text-primary-700 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
            >
                Wait, how to use?
            </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Main Content Area (Profile or Instructions) */}
          <div className={`lg:col-span-7 space-y-8 ${(activeTab === 'profile' || activeTab === 'connect') ? 'block' : 'hidden lg:block'}`}>
            
            {activeTab === 'connect' ? (
                <BookmarkletGenerator profile={profile} />
            ) : (
                <>
                    <ResumeUploader onDataParsed={handleParsedData} apiKey={userApiKey} />

                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200 text-center">
                            <div className="text-2xl font-bold text-primary-600">{profile.experience.length}</div>
                            <div className="text-xs text-slate-500 uppercase font-semibold">Roles</div>
                        </div>
                        <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200 text-center">
                            <div className="text-2xl font-bold text-green-600">{profile.education.length}</div>
                            <div className="text-xs text-slate-500 uppercase font-semibold">Education</div>
                        </div>
                        <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200 text-center">
                            <div className="text-2xl font-bold text-indigo-600">{profile.projects.length}</div>
                            <div className="text-xs text-slate-500 uppercase font-semibold">Projects</div>
                        </div>
                        <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200 text-center">
                            <div className="text-2xl font-bold text-yellow-600">{Object.keys(profile.customFields).length}</div>
                            <div className="text-xs text-slate-500 uppercase font-semibold">Learned</div>
                        </div>
                    </div>

                    <ProfileEditor profile={profile} setProfile={setProfile} />
                </>
            )}
          </div>

          {/* Sidebar / Simulator */}
          <div className={`lg:col-span-5 ${activeTab === 'simulator' ? 'block' : 'hidden lg:block'}`}>
             <div className="sticky top-24 space-y-6">
                
                {/* Always show Bookmarklet Generator in Sidebar on large screens if not in connect tab */}
                {activeTab !== 'connect' && (
                    <div className="hidden lg:block">
                        <BookmarkletGenerator profile={profile} />
                    </div>
                )}
                
                {/* Simulator */}
                <JobApplicationSimulator profile={profile} onProfileUpdate={setProfile} />
                
                {/* Visual Feedback of Memory */}
                <div className="p-4 bg-indigo-900 rounded-xl text-white shadow-lg overflow-hidden relative">
                   <div className="absolute top-0 right-0 -mt-2 -mr-2 w-24 h-24 bg-white opacity-10 rounded-full blur-2xl"></div>
                   <h3 className="font-bold text-lg mb-2 flex items-center">
                     <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
                     Memory Active
                   </h3>
                   <p className="text-indigo-200 text-sm mb-3">
                     AutoRes learns from both the simulator above and the external Bookmarklet.
                   </p>
                   <div className="text-xs font-mono bg-black/30 p-2 rounded text-indigo-100 break-words">
                      Known Keys: {Object.keys(profile.customFields).join(', ') || "None yet"}
                   </div>
                </div>
             </div>
          </div>

        </div>
      </main>
    </div>
  );
};

export default App;