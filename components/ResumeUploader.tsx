import React, { useState } from 'react';
import { extractResumeData } from '../services/geminiService';
import { UserProfile } from '../types';

interface ResumeUploaderProps {
  onDataParsed: (data: Partial<UserProfile>) => void;
  apiKey: string;
}

const ResumeUploader: React.FC<ResumeUploaderProps> = ({ onDataParsed, apiKey }) => {
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!apiKey && !process.env.API_KEY) {
        setError("API Key is missing. Please set it in Settings.");
        return;
    }

    // Validate type (PDF or Text preferred for resume)
    const validTypes = ['application/pdf', 'text/plain'];
    if (!validTypes.includes(file.type)) {
      setError("Please upload a PDF or Text file.");
      return;
    }

    setIsUploading(true);
    setError(null);

    try {
      const reader = new FileReader();
      reader.onload = async (e) => {
        const base64String = (e.target?.result as string).split(',')[1];
        if (base64String) {
          const parsedData = await extractResumeData(base64String, file.type, apiKey);
          if (parsedData) {
            onDataParsed(parsedData);
          } else {
            setError("Failed to extract data. Please check your API Key or try again.");
          }
        }
        setIsUploading(false);
      };
      reader.onerror = () => {
        setError("Error reading file.");
        setIsUploading(false);
      };
      reader.readAsDataURL(file);
    } catch (err) {
      setError("Unexpected error occurred.");
      setIsUploading(false);
    }
  };

  return (
    <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
      <h3 className="text-lg font-semibold text-slate-800 mb-2">Upload Resume</h3>
      <p className="text-sm text-slate-500 mb-4">
        Upload your resume (PDF) to auto-fill your profile details using Gemini AI.
      </p>
      
      <div className="relative border-2 border-dashed border-slate-300 rounded-lg p-6 hover:bg-slate-50 transition-colors text-center cursor-pointer group">
        <input 
          type="file" 
          accept=".pdf,.txt" 
          onChange={handleFileChange}
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
          disabled={isUploading}
        />
        
        {isUploading ? (
          <div className="flex flex-col items-center justify-center space-y-3">
             <svg className="animate-spin h-8 w-8 text-primary-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            <span className="text-sm font-medium text-slate-600">Analyzing Resume with AI...</span>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center space-y-2 group-hover:scale-105 transition-transform">
            <svg className="w-10 h-10 text-slate-400 group-hover:text-primary-500 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
            </svg>
            <span className="text-sm font-medium text-slate-600">Click to upload or drag & drop</span>
            <span className="text-xs text-slate-400">PDF up to 5MB</span>
          </div>
        )}
      </div>

      {error && (
        <div className="mt-3 p-3 bg-red-50 text-red-600 text-sm rounded-lg flex items-center animate-pulse">
          <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          {error}
        </div>
      )}
    </div>
  );
};

export default ResumeUploader;