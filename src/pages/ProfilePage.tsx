import { useState, useRef, useEffect } from "react";
import { motion } from "framer-motion";
import { User, Mail, Award, Calendar, BarChart3, Camera, Edit3, Save, X, Briefcase, MapPin, Link as LinkIcon, Loader2 } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import userAvatarImg from "@/assets/user-avatar.png";
import { toast } from "sonner";

interface CompletedInterview {
  id: string;
  role: string;
  answers: string[];
  created_at: string;
}

const ProfilePage = () => {
  const { user, updateProfile } = useAuth();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [completedSessions, setCompletedSessions] = useState<CompletedInterview[]>([]);
  const [loadingStats, setLoadingStats] = useState(true);

  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(user?.name || "");
  const [bio, setBio] = useState(() => localStorage.getItem("prepai-bio") || "");
  const [location, setLocation] = useState(() => localStorage.getItem("prepai-location") || "");
  const [role, setRole] = useState(() => localStorage.getItem("prepai-role") || "");
  const [website, setWebsite] = useState(() => localStorage.getItem("prepai-website") || "");
  const [profileImg, setProfileImg] = useState(() => localStorage.getItem("prepai-avatar") || "");

  useEffect(() => {
    const fetchCompletedSessions = async () => {
      if (!user) {
        setCompletedSessions([]);
        setLoadingStats(false);
        return;
      }

      const { data, error } = await supabase
        .from("interviews")
        .select("id, role, answers, created_at")
        .eq("user_id", user.id)
        .eq("completed", true)
        .order("created_at", { ascending: false });

      if (error) {
        console.error("Failed to fetch profile interview stats:", error);
        setCompletedSessions([]);
      } else {
        setCompletedSessions((data as CompletedInterview[]) || []);
      }

      setLoadingStats(false);
    };

    fetchCompletedSessions();
  }, [user]);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      toast.error("Image must be under 5MB");
      return;
    }
    const reader = new FileReader();
    reader.onload = (ev) => {
      const dataUrl = ev.target?.result as string;
      setProfileImg(dataUrl);
      localStorage.setItem("prepai-avatar", dataUrl);
      toast.success("Profile photo updated!");
    };
    reader.readAsDataURL(file);
  };

  const handleSave = () => {
    if (updateProfile) updateProfile(name);
    localStorage.setItem("prepai-bio", bio);
    localStorage.setItem("prepai-location", location);
    localStorage.setItem("prepai-role", role);
    localStorage.setItem("prepai-website", website);
    setEditing(false);
    toast.success("Profile updated!");
  };

  const totalInterviews = completedSessions.length;
  const memberSince = user ? "Mar 2024" : "—";

  const stats = [
    { label: "Interviews Taken", value: totalInterviews.toString() || "0", icon: BarChart3 },
    { label: "Sessions Completed", value: completedSessions.length.toString(), icon: Award },
    { label: "Member Since", value: memberSince, icon: Calendar },
  ];

  const avatarSrc = profileImg || userAvatarImg;

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.5 }} className="flex flex-col gap-8">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl neon-gradient-bg flex items-center justify-center glow-purple">
            <User size={18} className="text-primary-foreground" />
          </div>
          <div>
            <h3 className="font-display">Profile</h3>
            <p className="text-sm text-muted-foreground">Manage your account information</p>
          </div>
        </div>
        {!editing ? (
          <button onClick={() => setEditing(true)} className="btn-secondary flex items-center gap-2 !px-4 !py-2 text-sm">
            <Edit3 size={14} /> Edit
          </button>
        ) : (
          <div className="flex gap-2">
            <button onClick={() => setEditing(false)} className="flex items-center gap-1 px-3 py-2 rounded-full text-sm bg-secondary/50 text-muted-foreground hover:text-foreground transition-all">
              <X size={14} /> Cancel
            </button>
            <button onClick={handleSave} className="btn-primary flex items-center gap-1 !px-4 !py-2 text-sm">
              <Save size={14} /> Save
            </button>
          </div>
        )}
      </div>

      <div className="glass-card p-8 flex flex-col sm:flex-row items-center gap-6 neon-gradient-border">
        <div className="relative group">
          <div className="w-24 h-24 rounded-full overflow-hidden border-2 border-primary/30 shrink-0">
            <img src={avatarSrc} alt="Profile" className="w-full h-full object-cover" />
          </div>
          <button
            onClick={() => fileInputRef.current?.click()}
            className="absolute inset-0 rounded-full bg-background/60 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
          >
            <Camera size={20} className="text-foreground" />
          </button>
          <input ref={fileInputRef} type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
        </div>

        <div className="flex-1 text-center sm:text-left w-full">
          {editing ? (
            <div className="flex flex-col gap-3">
              <input value={name} onChange={(e) => setName(e.target.value)} className="form-input text-lg font-bold" placeholder="Your name" />
              <input value={role} onChange={(e) => setRole(e.target.value)} className="form-input text-sm" placeholder="Your role (e.g. Software Engineer)" />
              <input value={location} onChange={(e) => setLocation(e.target.value)} className="form-input text-sm" placeholder="Location (e.g. San Francisco, CA)" />
              <input value={website} onChange={(e) => setWebsite(e.target.value)} className="form-input text-sm" placeholder="Website or portfolio URL" />
              <textarea value={bio} onChange={(e) => setBio(e.target.value)} className="form-input text-sm min-h-[80px] resize-none" placeholder="Write a short bio about yourself..." />
            </div>
          ) : (
            <>
              <h2 className="text-2xl font-bold text-foreground">{user?.name || "User"}</h2>
              {role && (
                <div className="flex items-center gap-2 mt-1 justify-center sm:justify-start">
                  <Briefcase size={14} className="text-muted-foreground" />
                  <span className="text-sm text-muted-foreground">{role}</span>
                </div>
              )}
              <div className="flex items-center gap-2 mt-1 justify-center sm:justify-start">
                <Mail size={14} className="text-muted-foreground" />
                <span className="text-sm text-muted-foreground">{user?.email || "user@example.com"}</span>
              </div>
              {location && (
                <div className="flex items-center gap-2 mt-1 justify-center sm:justify-start">
                  <MapPin size={14} className="text-muted-foreground" />
                  <span className="text-sm text-muted-foreground">{location}</span>
                </div>
              )}
              {website && (
                <div className="flex items-center gap-2 mt-1 justify-center sm:justify-start">
                  <LinkIcon size={14} className="text-muted-foreground" />
                  <a href={website.startsWith("http") ? website : `https://${website}`} target="_blank" rel="noopener noreferrer" className="text-sm text-primary hover:underline">
                    {website}
                  </a>
                </div>
              )}
              {bio && <p className="text-sm text-muted-foreground mt-3 leading-relaxed">{bio}</p>}
              <span className="inline-flex items-center gap-1.5 mt-3 px-3 py-1 rounded-full text-xs font-semibold bg-primary/10 text-primary border border-primary/20">
                <Award size={12} /> Pro Member
              </span>
            </>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {stats.map((s, i) => (
          <motion.div
            key={s.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="glass-card p-5 flex flex-col items-center gap-2 text-center"
          >
            <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center border border-primary/20">
              <s.icon size={18} className="text-primary" />
            </div>
            <p className="text-xl font-bold text-foreground">{s.value}</p>
            <p className="text-xs text-muted-foreground">{s.label}</p>
          </motion.div>
        ))}
      </div>

      <div className="glass-card p-6">
        <h3 className="font-display mb-4">Recent Activity</h3>
        {loadingStats ? (
          <div className="py-6 flex items-center justify-center">
            <Loader2 size={18} className="animate-spin text-primary" />
          </div>
        ) : completedSessions.length > 0 ? (
          <div className="flex flex-col gap-3">
            {completedSessions.slice(0, 5).map((s, i) => (
              <div key={i} className="flex items-center gap-3 p-3 rounded-xl bg-secondary/30">
                <div className="w-8 h-8 rounded-lg neon-gradient-bg flex items-center justify-center shrink-0">
                  <BarChart3 size={14} className="text-primary-foreground" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-foreground capitalize">{s.role} Interview</p>
                  <p className="text-xs text-muted-foreground">{(s.answers as string[])?.length || 0} questions answered</p>
                </div>
                <span className="text-xs text-muted-foreground">
                  {new Date(s.created_at).toLocaleDateString("en-US", { month: "short", day: "numeric" })}
                </span>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-muted-foreground text-center py-4">No activity yet. Start an interview to see your progress!</p>
        )}
      </div>
    </motion.div>
  );
};

export default ProfilePage;
