import React from 'react';
export function EntryLandscape(){
  return <div className="entry-landscape-art" aria-hidden="true">
    <svg className="entry-landscape-ground" viewBox="0 0 480 290" preserveAspectRatio="none">
      <path d="M0 178Q88 127 178 171T332 216Q421 224 480 157V290H0Z" fill="#a6cfa9"/>
      <path d="M0 216Q99 187 192 208T355 241Q433 253 480 206V290H0Z" fill="#69ad84"/>
      <path d="M0 248Q116 234 233 247T480 243V290H0Z" fill="#508fc3"/>
    </svg>
    <svg className="entry-object entry-sun" viewBox="376 17 62 62">
      <circle cx="407" cy="48" r="31" fill="#f3b536"/>
    </svg>
    <svg className="entry-object entry-kite" viewBox="259 22 48 150">
      <path d="M282 100q-17 20 0 38t-5 34" fill="none" stroke="#263751" strokeWidth="1.4"/>
      <path d="M283 22l24 34-24 44-24-44z" fill="#ef694f"/>
      <path d="M283 22v78m-24-44h48" stroke="#fff4df" strokeWidth="1.6"/>
    </svg>
    <svg className="entry-object entry-house" viewBox="47 92 112 144">
      <path d="M59 149h87v87H59z" fill="#f5e7ce"/>
      <path d="M47 150l56-58 56 58z" fill="#c84f3d"/>
      <path d="M68 165h19v19H68zm50 0h19v19h-19z" fill="#87bddd"/>
      <path d="M89 190h28v46H89z" fill="#315bd2"/>
    </svg>
    <svg className="entry-object entry-slide" viewBox="172 170 68 67">
      <path d="M213 170h27l-40 67h-28z" fill="#f3b536"/>
      <path d="M224 170h8v67h-8z" fill="#24364e"/>
    </svg>
    <svg className="entry-object entry-boat" viewBox="313 181 109 92">
      <path d="M363 181v67" stroke="#8b634c" strokeWidth="2"/>
      <path d="M359 193v51h-31z" fill="#ef694f"/>
      <path d="M366 182l42 62h-42z" fill="#fffaf0"/>
      <path d="M313 248h109l-21 25h-67z" fill="#874b35"/>
    </svg>
  </div>;
}
