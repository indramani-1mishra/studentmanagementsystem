"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  GraduationCap, Plus, LogOut, ChevronRight, BookOpen, User, Search, Save, X
} from "lucide-react";
import { useRouter } from "next/navigation";

export default function TeacherDashboard() {
  const [students, setStudents] = useState([]);
  const [marks, setMarks] = useState([]);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [formData, setFormData] = useState({ subject: "", score: "" });
  const [searchTerm, setSearchTerm] = useState("");
  const router = useRouter();

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [sRes, mRes] = await Promise.all([
        fetch("/api/students"),
        fetch("/api/marks")
      ]);
      const sData = await sRes.json();
      const mData = await mRes.json();

      if (Array.isArray(sData)) {
        setStudents(sData);
      } else {
        console.error("Invalid student data:", sData);
        setStudents([]);
        alert("Teacher Portal Error (Students): " + (sData.error || "Invalid data format"));
      }

      if (Array.isArray(mData)) {
        setMarks(mData);
      } else {
        console.error("Invalid marks data:", mData);
        setMarks([]);
        alert("Teacher Portal Error (Marks): " + (mData.error || "Invalid data format"));
      }
    } catch (err) {
      console.error("Failed to fetch data:", err);
      setStudents([]);
      setMarks([]);
    } finally {
      setLoading(false);
    }
  };

  const handleAddMarks = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch("/api/marks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          student_id: selectedStudent.id,
          subject: formData.subject,
          score: parseInt(formData.score)
        }),
      });
      if (res.ok) {
        fetchData();
        setShowAddModal(false);
        setFormData({ subject: "", score: "" });
      } else {
        const error = await res.json();
        alert(error.error || "Failed to add marks");
      }
    } catch (err) {
      console.error(err);
    }
  };

  const filteredStudents = students.filter(s => 
    s.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-[#050505] text-white">
      {/* Navbar */}
      <nav className="border-b border-white/10 bg-black/40 backdrop-blur-md px-8 py-4 flex items-center justify-between sticky top-0 z-20">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-indigo-600/20 rounded-xl flex items-center justify-center text-indigo-500">
            <GraduationCap size={24} />
          </div>
          <h1 className="text-xl font-bold tracking-tight">Teacher Portal</h1>
        </div>
        <button 
          onClick={() => router.push("/")}
          className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors"
        >
          <LogOut size={20} /> Logout
        </button>
      </nav>

      <main className="p-8 max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Left: Student List */}
        <section className="lg:col-span-5 space-y-6">
          <div>
            <h2 className="text-2xl font-bold">Students</h2>
            <p className="text-gray-400 text-sm mt-1">Select a student to manage their marks.</p>
          </div>

          <div className="relative">
            <Search className="absolute left-3 top-3.5 text-gray-500" size={18} />
            <input 
              type="text" 
              placeholder="Search students..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-white/5 border border-white/10 rounded-xl py-3 pl-10 pr-4 focus:border-indigo-500 outline-none transition-colors"
            />
          </div>

          <div className="space-y-3 max-h-[60vh] overflow-y-auto pr-2 custom-scrollbar">
            {filteredStudents.map((student) => (
              <motion.button
                key={student.id}
                whileHover={{ scale: 1.01 }}
                whileTap={{ scale: 0.99 }}
                onClick={() => setSelectedStudent(student)}
                className={`w-full p-4 rounded-xl border transition-all flex items-center justify-between ${
                  selectedStudent?.id === student.id 
                    ? "bg-indigo-600/10 border-indigo-500/50" 
                    : "bg-white/5 border-white/10 hover:border-white/20"
                }`}
              >
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center font-bold">
                    {student.name[0]}
                  </div>
                  <div className="text-left">
                    <p className="font-semibold">{student.name}</p>
                    <p className="text-xs text-gray-500">{student.email}</p>
                  </div>
                </div>
                <ChevronRight size={18} className={selectedStudent?.id === student.id ? "text-indigo-400" : "text-gray-600"} />
              </motion.button>
            ))}
          </div>
        </section>

        {/* Right: Marks History / Actions */}
        <section className="lg:col-span-7 space-y-8">
          <AnimatePresence mode="wait">
            {selectedStudent ? (
              <motion.div
                key={selectedStudent.id}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-6"
              >
                <div className="glass p-8 relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-600/10 blur-3xl pointer-events-none" />
                  <div className="flex items-end justify-between mb-8">
                    <div>
                      <h3 className="text-3xl font-bold">{selectedStudent.name}</h3>
                      <p className="text-indigo-400 font-medium">Student Performance Overview</p>
                    </div>
                    <button 
                      onClick={() => setShowAddModal(true)}
                      className="btn-primary flex items-center gap-2"
                    >
                      <Plus size={20} /> Add Marks
                    </button>
                  </div>

                  <div className="grid grid-cols-2 gap-6 mb-10">
                    <div className="bg-white/5 rounded-2xl p-6 border border-white/5">
                      <p className="text-gray-400 text-xs uppercase tracking-wider mb-1">Subjects Enrolled</p>
                      <p className="text-2xl font-bold">
                        {new Set(marks.filter(m => m.student_id === selectedStudent.id).map(m => m.subject)).size}
                      </p>
                    </div>
                    <div className="bg-white/5 rounded-2xl p-6 border border-white/5">
                      <p className="text-gray-400 text-xs uppercase tracking-wider mb-1">Average Score</p>
                      <p className="text-2xl font-bold text-emerald-400">
                        {(() => {
                          const sMarks = marks.filter(m => m.student_id === selectedStudent.id);
                          if (sMarks.length === 0) return "N/A";
                          return (sMarks.reduce((acc, m) => acc + m.score, 0) / sMarks.length).toFixed(1);
                        })()}
                      </p>
                    </div>
                  </div>

                  <h4 className="text-lg font-bold mb-4 flex items-center gap-2">
                    <BookOpen size={20} className="text-indigo-500" /> Recent Marks
                  </h4>
                  <div className="space-y-4">
                    {marks.filter(m => m.student_id === selectedStudent.id).length > 0 ? (
                      marks.filter(m => m.student_id === selectedStudent.id).map((mark, i) => (
                        <div key={i} className="flex items-center justify-between p-4 rounded-xl bg-white/5 border border-white/5">
                          <span className="font-medium">{mark.subject}</span>
                          <span className="bg-indigo-600/20 text-indigo-400 px-4 py-1.5 rounded-full font-bold">
                            {mark.score} / 100
                          </span>
                        </div>
                      ))
                    ) : (
                      <p className="py-10 text-center text-gray-500 border-2 border-dashed border-white/5 rounded-2xl">
                        No marks added yet for this student.
                      </p>
                    )}
                  </div>
                </div>
              </motion.div>
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-center p-20 glass border-dashed">
                <div className="w-20 h-20 bg-white/5 rounded-full flex items-center justify-center mb-6 text-gray-600">
                  <User size={40} />
                </div>
                <h3 className="text-xl font-bold text-gray-400">No Student Selected</h3>
                <p className="text-gray-500 mt-2">Pick a student from the list to view or add marks.</p>
              </div>
            )}
          </AnimatePresence>
        </section>
      </main>

      {/* Modal for adding marks */}
      <AnimatePresence>
        {showAddModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowAddModal(false)}
              className="absolute inset-0 bg-black/80 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="bg-[#111] border border-white/10 w-full max-w-sm rounded-2xl p-8 relative z-10 shadow-2xl"
            >
              <div className="flex items-center justify-between mb-8">
                <div>
                  <h3 className="text-xl font-bold">Add Marks</h3>
                  <p className="text-sm text-gray-500 mt-1">For {selectedStudent?.name}</p>
                </div>
                <button onClick={() => setShowAddModal(false)} className="text-gray-500 hover:text-white">
                  <X size={24} />
                </button>
              </div>

              <form onSubmit={handleAddMarks} className="space-y-6">
                <div className="space-y-1">
                  <label className="text-sm font-medium text-gray-400">Subject Name</label>
                  <input 
                    type="text" 
                    required
                    placeholder="e.g. Mathematics"
                    value={formData.subject}
                    onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 focus:border-indigo-500 outline-none transition-colors"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-sm font-medium text-gray-400">Score (0-100)</label>
                  <input 
                    type="number" 
                    required
                    max="100"
                    min="0"
                    placeholder="0"
                    value={formData.score}
                    onChange={(e) => setFormData({ ...formData, score: e.target.value })}
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 focus:border-indigo-500 outline-none transition-colors"
                  />
                </div>
                <button type="submit" className="w-full btn-primary mt-4 py-3.5 bg-indigo-600 hover:bg-indigo-500">
                  Save Marks
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
