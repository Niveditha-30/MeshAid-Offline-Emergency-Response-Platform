import React, { useState, useEffect } from "react";
import { 
  CheckSquare, Plus, Trash, Check, Square, Save, Loader, AlertCircle,
  FileText, Star, Users, Phone, MapPin, ClipboardList, PlusCircle
} from "lucide-react";
import { OfflineNote } from "../utils/indexedDb";

interface NotesViewProps {
  onLoadNotes: () => Promise<OfflineNote[]>;
  onSaveNotes: (notes: OfflineNote[]) => Promise<void>;
}

const DEFAULT_SURVIVAL_NOTES: OfflineNote[] = [
  {
    id: "n_kit",
    title: "Survival Emergency Checklist",
    content: "Assemble and maintain water, food, and communication supplies.",
    checklist: [
      { text: "Pack 3 liters of drinking water per person", done: true },
      { text: "Download MeshAid Offline Map for San Francisco", done: true },
      { text: "Pack backup solar charging bricks and cables", done: false },
      { text: "Gather prescription drugs and complete medical profile", done: false },
      { text: "Confirm family assembly location in notes", done: false }
    ],
    updatedAt: new Date().toISOString()
  },
  {
    id: "n_meeting",
    title: "Family Meeting Locations",
    content: "Designated assembly areas if cellular towers are completely dark.",
    checklist: [
      { text: "Primary: Civic Center Gym Shelter (West Entrance)", done: false },
      { text: "Secondary: Central Park Solar Charging Station Hub", done: false }
    ],
    updatedAt: new Date().toISOString()
  },
  {
    id: "n_hotlines",
    title: "Important Emergency Contacts",
    content: "Keep written records of phone hotlines and relative addresses.",
    checklist: [
      { text: "Dr. Jenkins: +1 555-0211", done: false },
      { text: "Uncle Marcus: +1 555-0199", done: false }
    ],
    updatedAt: new Date().toISOString()
  }
];

export default function NotesView({ onLoadNotes, onSaveNotes }: NotesViewProps) {
  const [notes, setNotes] = useState<OfflineNote[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeNoteId, setActiveNoteId] = useState<string>("n_kit");
  const [saving, setSaving] = useState(false);

  // Note form inputs
  const [newTitle, setNewTitle] = useState("");
  const [newContent, setNewContent] = useState("");
  const [newCheckItemText, setNewCheckItemText] = useState("");

  useEffect(() => {
    async function load() {
      setLoading(true);
      try {
        const list = await onLoadNotes();
        if (list && list.length > 0) {
          setNotes(list);
          setActiveNoteId(list[0].id);
        } else {
          setNotes(DEFAULT_SURVIVAL_NOTES);
          await onSaveNotes(DEFAULT_SURVIVAL_NOTES);
          setActiveNoteId("n_kit");
        }
      } catch (e) {
        console.error("Notes load error", e);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const handleCreateNote = async () => {
    if (!newTitle) return;
    const newNote: OfflineNote = {
      id: "note_" + Math.random().toString(36).substr(2, 9),
      title: newTitle,
      content: newContent || "No description provided.",
      checklist: [],
      updatedAt: new Date().toISOString()
    };
    const updated = [newNote, ...notes];
    setNotes(updated);
    setActiveNoteId(newNote.id);
    setNewTitle("");
    setNewContent("");
    await onSaveNotes(updated);
  };

  const handleDeleteNote = async (id: string) => {
    const updated = notes.filter((n) => n.id !== id);
    setNotes(updated);
    if (activeNoteId === id && updated.length > 0) {
      setActiveNoteId(updated[0].id);
    }
    await onSaveNotes(updated);
  };

  const handleToggleChecklist = async (noteId: string, itemIdx: number) => {
    const updated = notes.map((n) => {
      if (n.id === noteId) {
        const updatedChecklist = [...n.checklist];
        updatedChecklist[itemIdx].done = !updatedChecklist[itemIdx].done;
        return {
          ...n,
          checklist: updatedChecklist,
          updatedAt: new Date().toISOString()
        };
      }
      return n;
    });
    setNotes(updated);
    await onSaveNotes(updated);
  };

  const handleAddChecklistItem = async () => {
    if (!newCheckItemText) return;
    const updated = notes.map((n) => {
      if (n.id === activeNoteId) {
        return {
          ...n,
          checklist: [...n.checklist, { text: newCheckItemText, done: false }],
          updatedAt: new Date().toISOString()
        };
      }
      return n;
    });
    setNotes(updated);
    setNewCheckItemText("");
    await onSaveNotes(updated);
  };

  const handleRemoveChecklistItem = async (itemIdx: number) => {
    const updated = notes.map((n) => {
      if (n.id === activeNoteId) {
        return {
          ...n,
          checklist: n.checklist.filter((_, idx) => idx !== itemIdx),
          updatedAt: new Date().toISOString()
        };
      }
      return n;
    });
    setNotes(updated);
    await onSaveNotes(updated);
  };

  const activeNote = notes.find((n) => n.id === activeNoteId);

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <Loader className="w-8 h-8 text-rose-500 animate-spin" />
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto space-y-6" id="survival-notes-module">
      
      {/* HUD diagnostic banner */}
      <div className="p-4 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-2xl text-[11px] leading-relaxed flex gap-2 items-center" id="notes-hud-banner">
        <AlertCircle className="w-4 h-4 shrink-0 text-emerald-400" />
        <p><strong>Offline Sentinel Active.</strong> Survival notes, rendezvous parameters, and checklists are written directly into device IndexedDB persistent storage. Absolutely zero network overhead.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Left column: List and Creator */}
        <div className="space-y-4" id="notes-left-column">
          
          {/* Note Creator */}
          <div className="p-5 bg-slate-900 border border-slate-800 rounded-3xl space-y-3 shadow-glowing-red/5">
            <h3 className="font-black text-white text-[10px] uppercase tracking-widest flex items-center gap-1.5 font-display">
              <PlusCircle className="w-4 h-4 text-red-500" />
              <span>Create Survival Note</span>
            </h3>
            
            <div className="space-y-2">
              <input
                type="text"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="rendezvous parameters..."
                className="w-full px-3.5 py-3 bg-slate-950 border border-slate-800 rounded-2xl text-white placeholder-slate-650 focus:outline-none focus:ring-1 focus:ring-red-500 text-xs transition"
              />
              <input
                type="text"
                value={newContent}
                onChange={(e) => setNewContent(e.target.value)}
                placeholder="E.g. assemble at high school gate..."
                className="w-full px-3.5 py-3 bg-slate-950 border border-slate-800 rounded-2xl text-white placeholder-slate-650 focus:outline-none focus:ring-1 focus:ring-red-500 text-xs transition"
              />
              <button
                onClick={handleCreateNote}
                className="w-full py-3 bg-red-600 hover:bg-red-500 text-white rounded-2xl font-black text-xs tracking-wider uppercase transition shadow-glowing-red"
              >
                Create Notebook
              </button>
            </div>
          </div>

          {/* Notes list */}
          <div className="space-y-2 max-h-[350px] overflow-y-auto pr-1">
            {notes.map((note) => (
              <div
                key={note.id}
                onClick={() => setActiveNoteId(note.id)}
                className={`p-4 rounded-2xl border cursor-pointer transition-all duration-250 flex items-center justify-between ${
                  activeNoteId === note.id 
                    ? "bg-red-950/10 border-red-500/40 shadow-glowing-red/5" 
                    : "bg-slate-900 border-slate-800 hover:border-slate-750"
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="p-2 bg-slate-950 rounded-xl shrink-0 border border-slate-850">
                    <ClipboardList className={`w-4 h-4 ${activeNoteId === note.id ? 'text-red-500' : 'text-slate-500'}`} />
                  </div>
                  <div className="min-w-0">
                    <h4 className="font-bold text-white text-xs truncate leading-snug">{note.title}</h4>
                    <span className="text-[10px] text-slate-500 truncate block mt-0.5">{note.content}</span>
                  </div>
                </div>

                <button
                  onClick={(e) => { e.stopPropagation(); handleDeleteNote(note.id); }}
                  className="p-1.5 text-slate-600 hover:text-red-400 hover:bg-slate-950/65 rounded-xl transition"
                >
                  <Trash className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>

        </div>

        {/* Right column: Active Note detailed checklists and steps */}
        <div className="md:col-span-2" id="notes-right-column">
          {activeNote ? (
            <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 space-y-6 shadow-sm">
              
              {/* Header */}
              <div className="border-b border-slate-950 pb-4 flex justify-between items-start gap-4">
                <div>
                  <h3 className="text-base font-black text-white leading-snug tracking-tight font-display uppercase">{activeNote.title}</h3>
                  <p className="text-xs text-slate-400 mt-1 leading-relaxed">{activeNote.content}</p>
                </div>
                <span className="text-[10px] text-slate-500 font-mono shrink-0">
                  {new Date(activeNote.updatedAt).toLocaleTimeString()}
                </span>
              </div>

              {/* Checklist details */}
              <div className="space-y-4">
                <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-1 font-display">
                  <CheckSquare className="w-4 h-4 text-red-500" />
                  <span>Rendezvous Items & Steps</span>
                </h4>

                {/* List items */}
                <div className="space-y-2">
                  {activeNote.checklist.length === 0 ? (
                    <div className="text-center py-8 text-slate-600 text-xs bg-slate-950/20 border border-dashed border-slate-850 rounded-2xl">
                      No steps added to this note. Add one below!
                    </div>
                  ) : (
                    activeNote.checklist.map((item, idx) => (
                      <div 
                        key={idx} 
                        onClick={() => handleToggleChecklist(activeNote.id, idx)}
                        className="flex items-center justify-between p-3.5 bg-slate-950/40 border border-slate-850 hover:border-slate-800 rounded-2xl cursor-pointer transition text-xs"
                      >
                        <div className="flex items-center gap-3">
                          <button type="button" className={`p-1 rounded-lg border transition shrink-0 ${
                            item.done 
                              ? "bg-emerald-600 border-emerald-500 text-white" 
                              : "border-slate-800 text-slate-400 hover:border-slate-650"
                          }`}>
                            <Check className="w-3.5 h-3.5" />
                          </button>
                          <span className={`font-semibold ${item.done ? 'line-through text-slate-500 font-normal' : 'text-slate-200'}`}>
                            {item.text}
                          </span>
                        </div>

                        <button
                          onClick={(e) => { e.stopPropagation(); handleRemoveChecklistItem(idx); }}
                          className="p-1.5 text-slate-650 hover:text-red-400 rounded-xl hover:bg-slate-950 transition"
                        >
                          <Trash className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))
                  )}
                </div>

                {/* Add new checklist item form */}
                <div className="flex gap-2 pt-4 border-t border-slate-950">
                  <input
                    type="text"
                    value={newCheckItemText}
                    onChange={(e) => setNewCheckItemText(e.target.value)}
                    placeholder="E.g. Confirm backup frequency details..."
                    className="flex-1 px-4 py-3 bg-slate-950 border border-slate-850 rounded-2xl text-white placeholder-slate-600 focus:outline-none focus:ring-1 focus:ring-red-500 text-xs transition"
                  />
                  <button
                    onClick={handleAddChecklistItem}
                    className="px-5 py-3 bg-red-600 hover:bg-red-500 text-white font-black rounded-2xl text-xs tracking-wider uppercase transition flex items-center gap-1 shrink-0 shadow-glowing-red"
                  >
                    <Plus className="w-4 h-4" /> Add Item
                  </button>
                </div>

              </div>

            </div>
          ) : (
            <div className="bg-slate-900 border border-slate-800 rounded-3xl p-12 text-center text-slate-500 text-xs border-dashed">
              Select or create a survival notebook to display rendezvous checklists.
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
