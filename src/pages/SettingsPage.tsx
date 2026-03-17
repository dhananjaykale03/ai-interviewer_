import { useState } from "react";
import { motion } from "framer-motion";
import { Settings, Globe, Volume2, Video, Bell, Sun, Moon, Palette, Shield, Trash2, Download } from "lucide-react";
import { useTheme } from "@/context/ThemeContext";
import { toast } from "sonner";

const SettingsPage = () => {
  const { theme, toggleTheme } = useTheme();
  const [language, setLanguage] = useState(() => localStorage.getItem("prepai-language") || "english");
  const [notifications, setNotifications] = useState(() => localStorage.getItem("prepai-notifications") !== "false");
  const [autoRecord, setAutoRecord] = useState(() => localStorage.getItem("prepai-autorecord") === "true");
  const [voiceSpeed, setVoiceSpeed] = useState(() => parseFloat(localStorage.getItem("prepai-voicespeed") || "1"));
  const [fontSize, setFontSize] = useState(() => localStorage.getItem("prepai-fontsize") || "medium");
  const [soundEffects, setSoundEffects] = useState(() => localStorage.getItem("prepai-sfx") !== "false");

  const saveSetting = (key: string, value: string) => {
    localStorage.setItem(`prepai-${key}`, value);
    toast.success("Setting saved!");
  };

  const handleLanguageChange = (val: string) => {
    setLanguage(val);
    saveSetting("language", val);
  };

  const handleVoiceSpeed = (val: number) => {
    setVoiceSpeed(val);
    saveSetting("voicespeed", val.toString());
  };

  const handleFontSize = (val: string) => {
    setFontSize(val);
    saveSetting("fontsize", val);
    document.documentElement.style.fontSize = val === "small" ? "14px" : val === "large" ? "18px" : "16px";
  };

  const handleExportData = () => {
    const data = {
      sessions: localStorage.getItem("prepai-sessions"),
      settings: { language, voiceSpeed, notifications, autoRecord, fontSize, soundEffects, theme },
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "prepai-data.json";
    a.click();
    URL.revokeObjectURL(url);
    toast.success("Data exported successfully!");
  };

  const handleClearData = () => {
    if (confirm("Are you sure? This will clear all your interview history and settings.")) {
      localStorage.removeItem("prepai-sessions");
      toast.success("Interview data cleared!");
    }
  };

  const Toggle = ({ on, onToggle }: { on: boolean; onToggle: () => void }) => (
    <button
      onClick={onToggle}
      className={`w-12 h-6 rounded-full transition-all duration-300 shrink-0 ${on ? "neon-gradient-bg" : "bg-secondary"}`}
    >
      <div className={`w-5 h-5 rounded-full bg-primary-foreground transition-transform duration-300 ${on ? "translate-x-6" : "translate-x-0.5"}`} />
    </button>
  );

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.5 }} className="flex flex-col gap-8">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl neon-gradient-bg flex items-center justify-center glow-purple">
          <Settings size={18} className="text-primary-foreground" />
        </div>
        <div>
          <h3 className="font-display">Settings</h3>
          <p className="text-sm text-muted-foreground">Configure your interview preferences</p>
        </div>
      </div>

      <div className="flex flex-col gap-4 max-w-2xl">
        {/* Theme */}
        <div className="glass-card p-5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            {theme === "dark" ? <Moon size={20} className="text-primary shrink-0" /> : <Sun size={20} className="text-primary shrink-0" />}
            <div>
              <p className="text-sm font-semibold text-foreground">Dark Mode</p>
              <p className="text-xs text-muted-foreground">Toggle between dark and light theme</p>
            </div>
          </div>
          <Toggle on={theme === "dark"} onToggle={toggleTheme} />
        </div>

        {/* Language */}
        <div className="glass-card p-5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Globe size={20} className="text-primary shrink-0" />
            <div>
              <p className="text-sm font-semibold text-foreground">Interview Language</p>
              <p className="text-xs text-muted-foreground">Select your preferred language</p>
            </div>
          </div>
          <select
            value={language}
            onChange={(e) => handleLanguageChange(e.target.value)}
            className="form-input text-sm px-3 py-2 rounded-lg min-h-0"
          >
            <option value="english">English</option>
            <option value="hindi">Hindi</option>
            <option value="marathi">Marathi</option>
            <option value="spanish">Spanish</option>
            <option value="french">French</option>
            <option value="german">German</option>
            <option value="japanese">Japanese</option>
          </select>
        </div>

        {/* Voice Speed */}
        <div className="glass-card p-5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Volume2 size={20} className="text-primary shrink-0" />
            <div>
              <p className="text-sm font-semibold text-foreground">AI Voice Speed</p>
              <p className="text-xs text-muted-foreground">Adjust AI speaking pace</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <input type="range" min={0.5} max={2} step={0.1} value={voiceSpeed} onChange={(e) => handleVoiceSpeed(parseFloat(e.target.value))} className="w-24 accent-primary" />
            <span className="text-sm text-foreground w-10">{voiceSpeed}x</span>
          </div>
        </div>

        {/* Font Size */}
        <div className="glass-card p-5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Palette size={20} className="text-primary shrink-0" />
            <div>
              <p className="text-sm font-semibold text-foreground">Font Size</p>
              <p className="text-xs text-muted-foreground">Adjust text size across the app</p>
            </div>
          </div>
          <div className="flex gap-1">
            {["small", "medium", "large"].map((s) => (
              <button
                key={s}
                onClick={() => handleFontSize(s)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium capitalize transition-all ${
                  fontSize === s ? "neon-gradient-bg text-primary-foreground" : "bg-secondary/50 text-muted-foreground hover:text-foreground"
                }`}
              >
                {s}
              </button>
            ))}
          </div>
        </div>

        {/* Sound Effects */}
        <div className="glass-card p-5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Volume2 size={20} className="text-primary shrink-0" />
            <div>
              <p className="text-sm font-semibold text-foreground">Sound Effects</p>
              <p className="text-xs text-muted-foreground">Play sounds on actions and notifications</p>
            </div>
          </div>
          <Toggle on={soundEffects} onToggle={() => { setSoundEffects(!soundEffects); saveSetting("sfx", (!soundEffects).toString()); }} />
        </div>

        {/* Auto Record */}
        <div className="glass-card p-5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Video size={20} className="text-primary shrink-0" />
            <div>
              <p className="text-sm font-semibold text-foreground">Auto-Record Sessions</p>
              <p className="text-xs text-muted-foreground">Automatically record interview sessions</p>
            </div>
          </div>
          <Toggle on={autoRecord} onToggle={() => { setAutoRecord(!autoRecord); saveSetting("autorecord", (!autoRecord).toString()); }} />
        </div>

        {/* Notifications */}
        <div className="glass-card p-5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Bell size={20} className="text-primary shrink-0" />
            <div>
              <p className="text-sm font-semibold text-foreground">Notifications</p>
              <p className="text-xs text-muted-foreground">Get reminders for practice sessions</p>
            </div>
          </div>
          <Toggle on={notifications} onToggle={() => { setNotifications(!notifications); saveSetting("notifications", (!notifications).toString()); }} />
        </div>

        {/* Privacy */}
        <div className="glass-card p-5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Shield size={20} className="text-primary shrink-0" />
            <div>
              <p className="text-sm font-semibold text-foreground">Data Privacy</p>
              <p className="text-xs text-muted-foreground">Your data is stored locally on your device</p>
            </div>
          </div>
          <span className="text-xs px-3 py-1 rounded-full bg-success/10 text-success border border-success/20">Secure</span>
        </div>

        {/* Export & Clear */}
        <div className="flex gap-3 mt-2">
          <button onClick={handleExportData} className="btn-secondary flex items-center gap-2 flex-1 justify-center">
            <Download size={16} /> Export Data
          </button>
          <button onClick={handleClearData} className="flex items-center gap-2 flex-1 justify-center px-4 py-2.5 rounded-full font-semibold text-sm bg-destructive/10 text-destructive border border-destructive/20 hover:bg-destructive/20 transition-all">
            <Trash2 size={16} /> Clear History
          </button>
        </div>
      </div>
    </motion.div>
  );
};

export default SettingsPage;
