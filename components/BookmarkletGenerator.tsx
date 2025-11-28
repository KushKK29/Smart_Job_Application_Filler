import React, { useMemo } from 'react';
import { UserProfile } from '../types';

interface BookmarkletGeneratorProps {
  profile: UserProfile;
}

const BookmarkletGenerator: React.FC<BookmarkletGeneratorProps> = ({ profile }) => {
  const origin = typeof window !== 'undefined' ? window.location.origin : 'http://localhost:3000';

  // We minify the script to fit in a bookmark URL
  const bookmarkletCode = useMemo(() => {
    // Helper to truncate long strings to keep bookmarklet size small
    const trunc = (str: string, len: number = 200) => (str && str.length > len) ? str.substring(0, len) + "..." : (str || "");

    // We create a slim version of profile to avoid huge URLs, but keep essential matching data
    const safeProfile = {
      p: { // Personal
        fn: trunc(profile.personalInfo.fullName),
        em: trunc(profile.personalInfo.email),
        ph: trunc(profile.personalInfo.phone),
        ln: trunc(profile.personalInfo.linkedin),
        pt: trunc(profile.personalInfo.portfolio),
      },
      e: { // Experience (First one is usually what forms want)
        c: trunc(profile.experience[0]?.company),
        r: trunc(profile.experience[0]?.role),
        d: trunc(profile.experience[0]?.description, 300)
      },
      ed: { // Education
        i: trunc(profile.education[0]?.institution),
        d: trunc(profile.education[0]?.degree),
        m: trunc(profile.education[0]?.branch), // major
        g: trunc(profile.education[0]?.grade)
      },
      pj: { // Projects (Top 1 for auto-filling single fields)
        n: trunc(profile.projects[0]?.name),
        l: trunc(profile.projects[0]?.link),
        d: trunc(profile.projects[0]?.description, 300)
      },
      c: profile.customFields // Custom Learned Fields
    };

    // The code below MUST NOT contain double-slash comments (//) because simple minification (removing newlines)
    // will turn the rest of the code into a comment. Use block comments /* */ if needed.
    const code = `
      (function(){
        var p = ${JSON.stringify(safeProfile)};
        var appUrl = "${origin}";
        
        function match(label, key) {
          if(!label || !key) return false;
          var l = label.toLowerCase().replace(/[^a-z0-9]/g, '');
          var k = key.toLowerCase().replace(/[^a-z0-9]/g, '');
          return l.includes(k) || k.includes(l);
        }

        function getInputs() {
          return Array.from(document.querySelectorAll('input, textarea, select'));
        }

        function findLabel(el) {
          var id = el.id;
          if(id && document.querySelector('label[for="'+id+'"]')) {
             return document.querySelector('label[for="'+id+'"]').innerText;
          }
          if(el.closest('label')) return el.closest('label').innerText;
          if(el.placeholder) return el.placeholder;
          if(el.name) return el.name;
          return '';
        }

        function fill() {
          var inputs = getInputs();
          var count = 0;
          inputs.forEach(function(el) {
             if(el.type === 'hidden' || el.type === 'submit' || el.type === 'file') return;
             var label = findLabel(el);
             var val = '';

             /* Heuristics for Personal Info */
             if(match(label, 'name') || match(label, 'full name')) val = p.p.fn;
             else if(match(label, 'email')) val = p.p.em;
             else if(match(label, 'phone') || match(label, 'mobile')) val = p.p.ph;
             else if(match(label, 'linkedin') || match(label, 'website')) val = p.p.ln;
             else if(match(label, 'portfolio')) val = p.p.pt;
             
             /* Experience */
             else if(match(label, 'company') || match(label, 'employer')) val = p.e.c;
             else if(match(label, 'role') || match(label, 'title') || match(label, 'position')) val = p.e.r;
             else if(match(label, 'job description') || match(label, 'responsibilities')) val = p.e.d;
             
             /* Education */
             else if(match(label, 'university') || match(label, 'school') || match(label, 'college')) val = p.ed.i;
             else if(match(label, 'degree') || match(label, 'qualification')) val = p.ed.d;
             else if(match(label, 'major') || match(label, 'branch') || match(label, 'specialization')) val = p.ed.m;
             else if(match(label, 'gpa') || match(label, 'grade') || match(label, 'cgpa')) val = p.ed.g;

             /* Projects */
             else if(match(label, 'project link') || match(label, 'github') || match(label, 'demo')) val = p.pj.l;
             else if(match(label, 'project name') || match(label, 'project title')) val = p.pj.n;

             /* Custom / Learned Fields */
             else {
                for(var k in p.c) {
                  if(match(label, k)) { val = p.c[k]; break; }
                }
             }

             if(val && !el.value) {
                el.value = val;
                el.dispatchEvent(new Event('input', { bubbles: true }));
                el.dispatchEvent(new Event('change', { bubbles: true }));
                el.style.backgroundColor = '#e0f2fe';
                el.style.borderColor = '#0ea5e9';
                count++;
             }
          });
          alert('AutoRes filled ' + count + ' fields!');
        }

        function learn() {
           var inputs = getInputs();
           var data = {};
           inputs.forEach(function(el) {
              if(el.type === 'hidden' || el.type === 'submit' || el.type === 'password') return;
              var label = findLabel(el);
              var val = el.value;
              if(label && val) {
                 label = label.replace(/[*:]/g, '').trim();
                 if(label.length > 50) label = label.substring(0, 50) + '...';
                 data[label] = val;
              }
           });
           
           if(Object.keys(data).length === 0) {
             alert('No data found to learn. Fill out the form first!');
             return;
           }

           var json = encodeURIComponent(JSON.stringify(data));
           var url = appUrl + '?action=learn&data=' + json;
           window.open(url, '_blank');
        }

        /* UI Construction */
        var existing = document.getElementById('autores-ui');
        if(existing) existing.remove();

        var div = document.createElement('div');
        div.id = 'autores-ui';
        div.style.position = 'fixed';
        div.style.top = '20px';
        div.style.right = '20px';
        div.style.zIndex = '2147483647'; /* Max Z-Index */
        div.style.backgroundColor = 'white';
        div.style.padding = '15px';
        div.style.borderRadius = '12px';
        div.style.boxShadow = '0 10px 25px -5px rgba(0, 0, 0, 0.2), 0 8px 10px -6px rgba(0, 0, 0, 0.1)';
        div.style.fontFamily = '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
        div.style.border = '1px solid #e2e8f0';
        div.style.width = '200px';
        div.innerHTML = \`
          <div style="display:flex;align-items:center;gap:10px;margin-bottom:12px;">
            <div style="width:24px;height:24px;background:#0ea5e9;border-radius:6px;display:flex;align-items:center;justify-content:center;color:white;font-weight:bold;font-size:14px;">A</div>
            <span style="font-weight:bold;color:#0f172a;font-size:16px;">AutoRes</span>
            <button id="ar-close" style="margin-left:auto;background:none;border:none;cursor:pointer;color:#94a3b8;font-size:18px;">&times;</button>
          </div>
          <div style="display:flex;flex-direction:column;gap:8px;">
            <button id="ar-fill" style="background:#0ea5e9;color:white;border:none;padding:10px;border-radius:6px;cursor:pointer;font-weight:600;font-size:14px;transition:background 0.2s;">⚡ Auto-Fill</button>
            <button id="ar-learn" style="background:#f1f5f9;color:#334155;border:1px solid #cbd5e1;padding:10px;border-radius:6px;cursor:pointer;font-weight:600;font-size:14px;transition:background 0.2s;">🧠 Learn & Save</button>
          </div>
        \`;
        document.body.appendChild(div);

        document.getElementById('ar-fill').onclick = fill;
        document.getElementById('ar-learn').onclick = learn;
        document.getElementById('ar-close').onclick = function(){ div.remove(); };

      })();
    `;
    
    // Minify whitespace slightly (Replace newlines with spaces)
    return `javascript:${code.replace(/\s+/g, ' ').trim()}`;
  }, [profile, origin]);

  return (
    <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
      <div className="flex items-start justify-between">
        <div>
          <h2 className="text-xl font-bold text-slate-800 mb-2 flex items-center">
             <span className="bg-pink-100 text-pink-600 p-2 rounded-lg mr-2">
               <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
             </span>
             Universal Auto-Fill Button
          </h2>
          <p className="text-slate-600 mb-4 max-w-xl">
            Drag the button below to your bookmarks bar. When you are on a job application site, click the bookmark to auto-fill details or save new fields to your memory!
          </p>
        </div>
      </div>

      <div className="flex flex-col items-center justify-center p-8 bg-slate-50 rounded-xl border border-dashed border-slate-300">
        <a 
          href={bookmarkletCode}
          className="cursor-grab active:cursor-grabbing bg-slate-900 hover:bg-slate-800 text-white font-bold py-3 px-6 rounded-full shadow-lg transform hover:-translate-y-1 transition flex items-center gap-2 mb-4"
          onClick={(e) => e.preventDefault()} // Prevent clicking, it's for dragging
          title="Drag me to your bookmarks bar!"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" /></svg>
          AutoRes Fill & Learn
        </a>
        <div className="text-xs text-slate-400 font-medium">
          ← Drag this button to your Bookmarks Bar →
        </div>
      </div>

      <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
        <div className="bg-blue-50 p-4 rounded-lg text-blue-800">
            <h4 className="font-bold mb-1">How to Auto-Fill</h4>
            <ol className="list-decimal pl-4 space-y-1">
                <li>Go to any job application site (LinkedIn, Lever, etc).</li>
                <li>Click the <b>AutoRes Fill</b> bookmark.</li>
                <li>Click <b>⚡ Auto-Fill</b> in the popup menu.</li>
            </ol>
        </div>
        <div className="bg-yellow-50 p-4 rounded-lg text-yellow-800">
            <h4 className="font-bold mb-1">How to Learn New Fields</h4>
            <ol className="list-decimal pl-4 space-y-1">
                <li>Fill out a form manually on any site.</li>
                <li>Click the bookmark and select <b>🧠 Learn & Save</b>.</li>
                <li>You'll be redirected here to confirm new fields.</li>
            </ol>
        </div>
      </div>

      {/* Mobile Instructions */}
      <details className="mt-6 border border-slate-200 rounded-lg overflow-hidden group">
        <summary className="p-4 bg-slate-50 cursor-pointer font-medium text-slate-700 flex justify-between items-center select-none hover:bg-slate-100 transition">
            <span>How to use on Mobile (iPhone/Android)</span>
            <svg className="w-5 h-5 transform group-open:rotate-180 transition" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>
        </summary>
        <div className="p-4 bg-white text-sm text-slate-600 space-y-2">
            <p>On mobile (Chrome/Safari), you cannot drag and drop. Follow these steps:</p>
            <ol className="list-decimal pl-5 space-y-2">
                <li>Tap <b>Copy Code</b> below.</li>
                <li>Bookmark this page (or any page) and name it "AutoRes".</li>
                <li>Edit that bookmark and paste the copied code into the URL field.</li>
                <li>When on a job site, type "AutoRes" in the address bar and tap the bookmark to run it.</li>
            </ol>
            <div className="mt-2">
                <textarea 
                    readOnly
                    className="w-full h-24 p-2 text-xs font-mono bg-slate-100 text-slate-900 border border-slate-300 rounded focus:outline-none"
                    value={bookmarkletCode}
                    onClick={(e) => e.currentTarget.select()}
                />
                <button 
                    onClick={() => {
                        navigator.clipboard.writeText(bookmarkletCode);
                        alert("Code copied to clipboard!");
                    }}
                    className="mt-2 text-xs bg-slate-800 text-white px-3 py-1 rounded hover:bg-slate-700"
                >
                    Copy Code
                </button>
            </div>
        </div>
      </details>
      
      <div className="mt-4 text-xs text-slate-400 text-center">
        Note: If you update your profile here, you must delete and re-add the bookmark to update it with the new data.
      </div>
    </div>
  );
};

export default BookmarkletGenerator;