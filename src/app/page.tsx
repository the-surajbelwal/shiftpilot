
"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import {
  Camera,
  LogOut,
  LayoutDashboard,
  Mail,
  MessagesSquare,
  CalendarDays,
  Sparkles,
  BookOpen,
  Settings,
  Volume2,
  Search,
  Bell,
  Clock3,
  ArrowUpRight,
  Command,
  Menu,
  X,
  ChevronRight,
  Zap,
  Target,
  Coffee,
  ClipboardList,
  CircleHelp,
  Moon,
  Sun,
  Copy,
  Check,
  Eye,
  Plus,
  Pencil,
  Trash2,
  Save,
  Calculator,
  Percent,
  Type,
  Globe2,
  CalendarClock,
  AlignLeft,
  RotateCcw,
  RotateCw,
  ArrowLeftRight,
  ChevronLeft,
  CheckCircle2,
  Circle,
  CalendarCheck,
  Timer,
  FileText,
  Star,
  Heart,
  Tag,
  BookMarked,
  Paperclip,
  FileText as AttachmentFileIcon,
} from "lucide-react";

type AIMessage = { id: number; role: "user" | "assistant"; content: string; createdAt: number };
type AIConversation = { id: number; title: string; messages: AIMessage[]; updatedAt: number; model?: string };

type EmailTemplate = {
  id: number;
  title: string;
  category: string;
  tone: string;
  subject: string;
  body: string;
  custom?: boolean;
};

type Template = {
  id: number;
  title: string;
  category: string;
  text: string;
  custom?: boolean;
};

const categories = [
  "All",
  "Opening",
  "Empathy",
  "Probing",
  "Hold",
  "Resolution",
  "Escalation",
  "Closing",
];

const initialTemplates: Template[] = [
  {
    id: 1,
    title: "Standard greeting",
    category: "Opening",
    text: "Hello! Thank you for contacting us. My name is [Agent Name], and I'll be happy to assist you today.",
  },
  {
    id: 2,
    title: "Warm welcome",
    category: "Opening",
    text: "Hi there! Welcome to customer support. I hope you're having a good day. How may I help you?",
  },
  {
    id: 3,
    title: "Acknowledge the concern",
    category: "Empathy",
    text: "I understand how this situation may be frustrating, and I'm sorry for the inconvenience caused. I'll do my best to help you.",
  },
  {
    id: 4,
    title: "Apologise for inconvenience",
    category: "Empathy",
    text: "I'm sorry you've had this experience. I appreciate you bringing this to our attention, and I'll look into it for you.",
  },
  {
    id: 5,
    title: "Show understanding",
    category: "Empathy",
    text: "I completely understand why this is important to you. Thank you for your patience while I review the details.",
  },
  {
    id: 6,
    title: "Clarify the issue",
    category: "Probing",
    text: "To make sure I understand correctly, could you please explain a little more about what happened?",
  },
  {
    id: 7,
    title: "Confirm information",
    category: "Probing",
    text: "Just to confirm, are you referring to [specific issue or transaction]? I want to make sure I'm checking the correct details.",
  },
  {
    id: 8,
    title: "Ask for more details",
    category: "Probing",
    text: "Could you share a little more information about when you first noticed this issue?",
  },
  {
    id: 9,
    title: "Request a moment",
    category: "Hold",
    text: "Please allow me a moment while I check this for you. I'll be right back with an update.",
  },
  {
    id: 10,
    title: "Still checking",
    category: "Hold",
    text: "Thank you for staying with me. I'm still reviewing the details to make sure I provide you with accurate information.",
  },
  {
    id: 11,
    title: "Thank customer for waiting",
    category: "Hold",
    text: "Thank you for your patience. I appreciate you giving me the time to look into this.",
  },
  {
    id: 12,
    title: "Confirm resolution",
    category: "Resolution",
    text: "I've reviewed the concern and [explain action taken]. Please let me know if there's anything else you'd like me to clarify.",
  },
  {
    id: 13,
    title: "Provide next steps",
    category: "Resolution",
    text: "Here's what will happen next: [explain next steps]. Please keep this information handy for your reference.",
  },
  {
    id: 14,
    title: "Check customer satisfaction",
    category: "Resolution",
    text: "I hope this helps resolve your concern. Could you please confirm whether everything is now clear?",
  },
  {
    id: 15,
    title: "Transfer to another team",
    category: "Escalation",
    text: "To make sure you receive the right assistance, I'll need to direct this concern to the appropriate team. I'll explain the context so you don't have to repeat everything unnecessarily.",
  },
  {
    id: 16,
    title: "Explain further review",
    category: "Escalation",
    text: "This concern requires additional review from the relevant team. I appreciate your understanding while the matter is looked into.",
  },
  {
    id: 17,
    title: "Professional closing",
    category: "Closing",
    text: "Thank you for contacting us today. It was a pleasure assisting you. Have a wonderful day!",
  },
  {
    id: 18,
    title: "Anything else",
    category: "Closing",
    text: "Is there anything else I can help you with today?",
  },
];


const emailCategories = ["All", "Account", "Billing", "Delivery", "Refunds", "Complaints", "General"];
const initialEmailTemplates: EmailTemplate[] = [
  { id: 101, title: "General acknowledgement", category: "General", tone: "Professional", subject: "We've received your message", body: "Hello [Customer Name],\n\nThank you for reaching out. We've received your message and are reviewing the details. We'll share an update as soon as we have more information.\n\nThank you for your patience.\n\nKind regards,\n[Agent Name]" },
  { id: 102, title: "Issue resolved", category: "General", tone: "Friendly", subject: "Your concern has been resolved", body: "Hello [Customer Name],\n\nI'm pleased to let you know that the issue you reported has now been resolved.\n\nPlease review the update and let us know if you need any further assistance. We're happy to help.\n\nBest regards,\n[Agent Name]" },
  { id: 103, title: "Request more information", category: "Account", tone: "Professional", subject: "A little more information is needed", body: "Hello [Customer Name],\n\nTo help us investigate this further, could you please share [specific information required]?\n\nOnce we receive these details, we'll be able to continue reviewing your request.\n\nThank you,\n[Agent Name]" },
  { id: 104, title: "Apology for inconvenience", category: "Complaints", tone: "Empathetic", subject: "We're sorry for the experience", body: "Hello [Customer Name],\n\nI'm sorry for the inconvenience this has caused. I understand how disappointing this may be, and I appreciate you taking the time to bring it to our attention.\n\nWe're reviewing the matter and will keep you informed of the next steps.\n\nSincerely,\n[Agent Name]" },
  { id: 105, title: "Payment confirmation", category: "Billing", tone: "Professional", subject: "Confirmation of your payment", body: "Hello [Customer Name],\n\nThis is to confirm that your payment of [Amount] was received on [Date]. Your reference number is [Reference ID].\n\nPlease keep this email for your records. If you have any questions, feel free to reply.\n\nKind regards,\n[Agent Name]" },
  { id: 106, title: "Refund update", category: "Refunds", tone: "Friendly", subject: "An update on your refund", body: "Hello [Customer Name],\n\nHere's an update regarding your refund request. [Add the verified refund status and expected timeline].\n\nPlease note that processing times may vary depending on your payment provider.\n\nThank you for your understanding,\n[Agent Name]" },
  { id: 107, title: "Delivery status update", category: "Delivery", tone: "Professional", subject: "Update on your delivery", body: "Hello [Customer Name],\n\nWe've checked the latest available information for your delivery. [Insert verified tracking or delivery update].\n\nYou can use reference [Tracking ID] to review the status.\n\nBest regards,\n[Agent Name]" },
  { id: 108, title: "Escalation update", category: "Complaints", tone: "Empathetic", subject: "Your case is under further review", body: "Hello [Customer Name],\n\nThank you for your patience. Your concern has been shared with the relevant team for further review.\n\nWe'll contact you when we have a confirmed update. We appreciate your understanding in the meantime.\n\nKind regards,\n[Agent Name]" },
  { id: 109, title: "Unable to proceed", category: "Account", tone: "Firm", subject: "Information required to continue", body: "Hello [Customer Name],\n\nWe're unable to proceed with the request until [required information or action] is completed.\n\nPlease provide [specific requirement] so we can review the matter further.\n\nRegards,\n[Agent Name]" },
  { id: 110, title: "Thank you for your feedback", category: "General", tone: "Friendly", subject: "Thank you for sharing your feedback", body: "Hello [Customer Name],\n\nThank you for taking the time to share your feedback. Your comments are valuable and help us identify where we can improve.\n\nWe appreciate your support.\n\nWarm regards,\n[Agent Name]" },
];

const navigation = [
  { name: "Overview", icon: LayoutDashboard },
  { name: "Email Studio", icon: Mail },
  { name: "Quick Tools", icon: Zap },
  { name: "Chat Library", icon: MessagesSquare },
  { name: "AI Assistant", icon: Sparkles },
  { name: "Shift Planner", icon: CalendarDays },
  { name: "Knowledge Hub", icon: BookOpen },
];

const quickTools = [
  {
    title: "Email Studio",
    description: "Create professional customer emails in less time.",
    icon: Mail,
    color: "blue",
    label: "Open email tools",
  },
  {
    title: "Chat Library",
    description: "Ready-to-use responses for everyday conversations.",
    icon: MessagesSquare,
    color: "violet",
    label: "Browse templates",
  },
  {
    title: "AI Assistant",
    description: "Improve clarity, tone and sentence structure.",
    icon: Sparkles,
    color: "amber",
    label: "Explore assistant",
  },
  {
    title: "Shift Planner",
    description: "Organise your schedule, breaks and daily goals.",
    icon: CalendarDays,
    color: "emerald",
    label: "View planner",
  },
];

const focusItems = [
  {
    title: "Start your shift",
    description: "Review your daily priorities and schedule.",
    icon: Clock3,
  },
  {
    title: "Prepare your responses",
    description: "Keep useful templates ready for quick access.",
    icon: MessagesSquare,
  },
  {
    title: "Stay organised",
    description: "Track your tasks and personal goals.",
    icon: Target,
  },
];

type ShiftDay = { date: string; start: string; end: string; isOff: boolean; actualLoginHours?: number; breaks: { id: number; label: string; start: string; end: string; kind?: "break" | "npt" }[] };
type PlannerTask = { id: number; date: string; title: string; priority: "Low" | "Medium" | "High"; done: boolean };
type KnowledgeItem = { id: number; title: string; category: string; summary: string; content: string; favorite: boolean; updatedAt: string; custom?: boolean };

function localDateKey(date: Date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}
const initialKnowledgeItems: KnowledgeItem[] = [
  { id: 1, title: "Conversation quality checklist", category: "Quality", summary: "A quick self-review before closing a customer interaction.", content: "• Confirm the customer's actual concern.\n• Use clear, respectful language.\n• Explain the action taken and any next steps.\n• Confirm whether anything else is needed.\n• Add accurate notes using only approved systems and processes.", favorite: true, updatedAt: "Built-in guide" },
  { id: 2, title: "De-escalation reminders", category: "Communication", summary: "Keep difficult conversations calm, clear and constructive.", content: "1. Let the customer explain without interruption.\n2. Acknowledge the impact without making promises you cannot keep.\n3. Ask focused questions to understand the issue.\n4. Explain the next step and realistic expectations.\n5. Follow the approved escalation process when needed.", favorite: false, updatedAt: "Built-in guide" },
  { id: 3, title: "Writing clear case notes", category: "Best practices", summary: "A simple structure for concise, useful notes.", content: "Use a factual structure:\n• Reason for contact\n• Key information confirmed\n• Checks or actions completed\n• Outcome communicated\n• Pending action, owner and expected follow-up\n\nAvoid assumptions, unnecessary personal information and unverified statements.", favorite: false, updatedAt: "Built-in guide" },
  { id: 4, title: "When to escalate", category: "Workflows", summary: "Recognise when an issue needs a specialist or manager.", content: "Escalate when the issue is outside your access or authority, a required process says to escalate, a safety or security concern is raised, or the customer needs a decision you cannot make. Capture a concise factual summary and follow the authorised handoff process.", favorite: false, updatedAt: "Built-in guide" },
  { id: 5, title: "Personal shift handover", category: "Notes", summary: "A reusable structure for your own end-of-shift reminders.", content: "Open items:\nActions completed:\nPending follow-ups:\nImportant deadlines:\nQuestions for next shift:\n\nKeep notes generic and do not store customer personal data here.", favorite: false, updatedAt: "Built-in guide" },
];

function dateFromKey(key: string) { return new Date(`${key}T12:00:00`); }
function timeToMinutes(value: string) { const [h, m] = value.split(":").map(Number); return Number.isFinite(h) && Number.isFinite(m) ? h * 60 + m : 0; }
function durationMinutes(start: string, end: string) { const diff = timeToMinutes(end) - timeToMinutes(start); return diff >= 0 ? diff : diff + 1440; }
function formatDuration(total: number) { const mins = Math.max(0, Math.round(total)); const h = Math.floor(mins / 60); const m = mins % 60; return h ? `${h}h ${m ? `${m}m` : ""}`.trim() : `${m}m`; }
function mondayOf(date: Date) {
  const result = new Date(date);
  result.setHours(12, 0, 0, 0);
  result.setDate(result.getDate() - ((result.getDay() + 6) % 7));
  return result;
}
function makeWeek(date: Date): ShiftDay[] {
  const monday = mondayOf(date);
  return Array.from({ length: 7 }, (_, index) => {
    const day = new Date(monday);
    day.setDate(monday.getDate() + index);
    const isOff = false;
    return { date: localDateKey(day), start: "09:00", end: "17:00", isOff, breaks: [
      { id: Date.now() + index * 10 + 1, label: "Break 2", start: "11:00", end: "11:15", kind: "break" },
      { id: Date.now() + index * 10 + 2, label: "Lunch", start: "13:00", end: "13:30", kind: "break" },
      { id: Date.now() + index * 10 + 3, label: "Break 3", start: "15:00", end: "15:15", kind: "break" },
    ] };
  });
}

type HapticKind = "light" | "medium" | "success" | "delete" | "error" | "typing";
type HapticIntensity = "soft" | "balanced" | "strong";

function playTypingClick(context: AudioContext, volume: number) {
  const now = context.currentTime;
  const oscillator = context.createOscillator();
  const gain = context.createGain();
  oscillator.type = "triangle";
  oscillator.frequency.setValueAtTime(1450 + Math.random() * 260, now);
  oscillator.frequency.exponentialRampToValueAtTime(620, now + 0.012);
  gain.gain.setValueAtTime(Math.max(0.0001, volume * 0.16), now);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.018);
  oscillator.connect(gain);
  gain.connect(context.destination);
  oscillator.start(now);
  oscillator.stop(now + 0.02);
}

function playHaptic(kind: HapticKind, enabled: boolean, intensity: HapticIntensity) {
  if (!enabled || typeof navigator === "undefined" || typeof navigator.vibrate !== "function") return;
  const scale = intensity === "soft" ? 0.55 : intensity === "strong" ? 1.35 : 1;
  const patterns: Record<HapticKind, number[]> = {
    light: [8], typing: [5], medium: [18], success: [24, 45, 28],
    delete: [42, 35, 58], error: [35, 45, 35, 45, 35],
  };
  const pattern = patterns[kind].map(value => Math.max(1, Math.round(value * scale)));
  try { navigator.vibrate(pattern); } catch { /* Haptics are an optional enhancement. */ }
}

export default function Home() {
  const [today, setToday] = useState("");
  const [currentDateKey, setCurrentDateKey] = useState("");
  const [focusDone, setFocusDone] = useState<boolean[]>([false, false, false]);
  const [currentTime, setCurrentTime] = useState<number | null>(null);
  const [activePage, setActivePage] = useState("Overview");
  const [colleagueAlias, setColleagueAlias] = useState("");
  const [aliasDraft, setAliasDraft] = useState("");
  const [aliasGateOpen, setAliasGateOpen] = useState(true);
  const [avatarMenuOpen, setAvatarMenuOpen] = useState(false);
  const [profilePhoto, setProfilePhoto] = useState("");
  const [profileEditOpen, setProfileEditOpen] = useState(false);
  const [profileNameDraft, setProfileNameDraft] = useState("");
  const avatarMenuRef = useRef<HTMLDivElement>(null);
  const profilePhotoInputRef = useRef<HTMLInputElement>(null);
  const supportOpenRef = useRef<HTMLDivElement>(null);
  const [supportOpen, setSupportOpen] = useState(false);
  const [upiCopied, setUpiCopied] = useState(false);
  const aliasInputRef = useRef<HTMLInputElement>(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [aiHistoryVisible, setAiHistoryVisible] = useState(true);
  const [darkMode, setDarkMode] = useState(false);
  const [hapticEnabled, setHapticEnabled] = useState(true);
  const [hapticIntensity, setHapticIntensity] = useState<HapticIntensity>("balanced");
  const [typingSoundEnabled, setTypingSoundEnabled] = useState(true);
  const [typingSoundVolume, setTypingSoundVolume] = useState(35);
  const typingAudioContext = useRef<AudioContext | null>(null);
  const lastTypingHapticAt = useRef(0);
  const [search, setSearch] = useState("");
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [dismissedNotifications, setDismissedNotifications] = useState<string[]>([]);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const [templates, setTemplates] = useState<Template[]>(initialTemplates);
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [copiedId, setCopiedId] = useState<number | null>(null);
  const [previewTemplate, setPreviewTemplate] = useState<Template | null>(null);
  const [toastMessage, setToastMessage] = useState("");

  const [editorOpen, setEditorOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [draftTitle, setDraftTitle] = useState("");
  const [draftCategory, setDraftCategory] = useState("Opening");
  const [draftText, setDraftText] = useState("");
  const [emailTemplates, setEmailTemplates] = useState<EmailTemplate[]>(initialEmailTemplates);
  const [emailSelectedId, setEmailSelectedId] = useState<number>(101);
  const [emailSearch, setEmailSearch] = useState("");
  const [emailCategory, setEmailCategory] = useState("All");
  const [emailTone, setEmailTone] = useState("Professional");
  const [emailTitle, setEmailTitle] = useState("General acknowledgement");
  const [emailSubject, setEmailSubject] = useState(initialEmailTemplates[0].subject);
  const [emailBody, setEmailBody] = useState(initialEmailTemplates[0].body);
  const [emailPreview, setEmailPreview] = useState(false);
  const [emailSaved, setEmailSaved] = useState(false);
  const [emailActionFeedback, setEmailActionFeedback] = useState<"subject" | "body" | "all" | "" >("");

  const [utilityText, setUtilityText] = useState("");
  const [utilityFormat, setUtilityFormat] = useState("none");
  const [utilityCopyFeedback, setUtilityCopyFeedback] = useState<"text" | "clean" | "">("");
  const [timezoneInput, setTimezoneInput] = useState("");
  const [timezoneFrom, setTimezoneFrom] = useState("Asia/Kolkata");
  const [timezoneTo, setTimezoneTo] = useState("Europe/London");
  const [dateStart, setDateStart] = useState("");
  const [dateEnd, setDateEnd] = useState("");
  const [dateStartText, setDateStartText] = useState("");
  const [dateEndText, setDateEndText] = useState("");
  const [dateStartTime, setDateStartTime] = useState("09:00");
  const [dateEndTime, setDateEndTime] = useState("18:00");
  const [responseLimit, setResponseLimit] = useState("500");
  const [expandedQuickTool, setExpandedQuickTool] = useState<string | null>(null);
  const [calcDisplay, setCalcDisplay] = useState("0");
  const [calcStored, setCalcStored] = useState<number | null>(null);
  const [calcOperator, setCalcOperator] = useState<string | null>(null);
  const [calcFresh, setCalcFresh] = useState(false);
  const [calculatorHistory, setCalculatorHistory] = useState<Array<{ expression: string; result: string }>>([]);
  const [percentBase, setPercentBase] = useState("2500");
  const [percentRate, setPercentRate] = useState("10");
  const [converterValue, setConverterValue] = useState("1");
  const [converterMode, setConverterMode] = useState("km-mi");
  const [plannerWeek, setPlannerWeek] = useState<ShiftDay[]>([]);
  const [plannerTasks, setPlannerTasks] = useState<PlannerTask[]>([]);
  const [plannerDate, setPlannerDate] = useState("");
  const [taskDraft, setTaskDraft] = useState("");
  const [taskPriority, setTaskPriority] = useState<"Low" | "Medium" | "High">("Medium");
  const [plannerLoaded, setPlannerLoaded] = useState(false);
  const [knowledgeItems, setKnowledgeItems] = useState<KnowledgeItem[]>(initialKnowledgeItems);
  const [knowledgeSearch, setKnowledgeSearch] = useState("");
  const [knowledgeCategory, setKnowledgeCategory] = useState("All");
  const [knowledgeFavoritesOnly, setKnowledgeFavoritesOnly] = useState(false);
  const [knowledgeSelected, setKnowledgeSelected] = useState<KnowledgeItem | null>(null);
  const [knowledgeEditorOpen, setKnowledgeEditorOpen] = useState(false);
  const [knowledgeEditingId, setKnowledgeEditingId] = useState<number | null>(null);
  const [knowledgeTitle, setKnowledgeTitle] = useState("");
  const [knowledgeSummary, setKnowledgeSummary] = useState("");
  const [knowledgeContent, setKnowledgeContent] = useState("");
  const [knowledgeDraftCategory, setKnowledgeDraftCategory] = useState("Notes");
  const [aiPrompt, setAiPrompt] = useState("");
  const [aiAttachments, setAiAttachments] = useState<{ name: string; content: string }[]>([]);
  const aiFileInputRef = useRef<HTMLInputElement>(null);
  const [selectedAIModel, setSelectedAIModel] = useState("gemini");
  const [openRouterModels, setOpenRouterModels] = useState<{ id: string; name: string }[]>([]);
  const [modelCatalogLoading, setModelCatalogLoading] = useState(false);
  const [aiConversations, setAiConversations] = useState<AIConversation[]>([]);
  const [activeAIConversationId, setActiveAIConversationId] = useState<number | null>(null);
  const [aiHistoryLoaded, setAiHistoryLoaded] = useState(false);
  const [aiSending, setAiSending] = useState(false);
  const [aiCopiedMessageId, setAiCopiedMessageId] = useState<number | null>(null);
  const [aiUndoStack, setAiUndoStack] = useState<AIConversation[][]>([]);
  const [aiRedoStack, setAiRedoStack] = useState<AIConversation[][]>([]);
  const [aiPendingConversationId, setAiPendingConversationId] = useState<number | null>(null);
  const aiChatScrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    try {
      const savedPhoto = window.localStorage.getItem("shiftpilot-profile-photo-v1");
      if (savedPhoto) setProfilePhoto(savedPhoto);
    } catch { /* Profile photo remains optional if local storage is unavailable. */ }
  }, []);

  useEffect(() => {
    if (!avatarMenuOpen) return;
    const onPointerDown = (event: PointerEvent) => {
      if (avatarMenuRef.current && !avatarMenuRef.current.contains(event.target as Node)) {
        setAvatarMenuOpen(false);
        setProfileEditOpen(false);
      }
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setAvatarMenuOpen(false);
        setProfileEditOpen(false);
      }
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [avatarMenuOpen]);

  useEffect(() => {
    try {
      const savedAlias = window.sessionStorage.getItem("shiftpilot-colleague-alias-v1");
      if (savedAlias) {
        setColleagueAlias(savedAlias);
        setAliasDraft(savedAlias);
        setAliasGateOpen(false);
      }
    } catch { /* Alias prompt remains available if session storage is blocked. */ }
  }, []);

  useEffect(() => {
    if (!aliasGateOpen) return;
    const frame = window.requestAnimationFrame(() => aliasInputRef.current?.focus());
    return () => window.cancelAnimationFrame(frame);
  }, [aliasGateOpen]);

  const submitColleagueAlias = () => {
    const cleanAlias = aliasDraft.trim().replace(/\s+/g, " ").slice(0, 32);
    if (!cleanAlias) { aliasInputRef.current?.focus(); return; }
    setColleagueAlias(cleanAlias);
    try { window.sessionStorage.setItem("shiftpilot-colleague-alias-v1", cleanAlias); }
    catch { /* Alias remains available in component state for this visit. */ }
    setAliasGateOpen(false);
  };

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem("shiftpilot-overview-focus-v1");
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length === 3) setFocusDone(parsed.map(Boolean));
      }
    } catch { /* Daily focus remains interactive for this session. */ }
  }, []);

  useEffect(() => {
    try { window.localStorage.setItem("shiftpilot-overview-focus-v1", JSON.stringify(focusDone)); }
    catch { /* Daily focus remains interactive for this session. */ }
  }, [focusDone]);

  useEffect(() => {
    try {
      const enabled = window.localStorage.getItem("shiftpilot-haptics-enabled-v1");
      const intensity = window.localStorage.getItem("shiftpilot-haptics-intensity-v1");
      const sound = window.localStorage.getItem("shiftpilot-typing-sound-enabled-v1");
      const volume = window.localStorage.getItem("shiftpilot-typing-sound-volume-v1");
      if (enabled !== null) setHapticEnabled(enabled === "true");
      if (intensity === "soft" || intensity === "balanced" || intensity === "strong") setHapticIntensity(intensity);
      if (sound !== null) setTypingSoundEnabled(sound === "true");
      if (volume !== null && Number.isFinite(Number(volume))) setTypingSoundVolume(Math.min(100, Math.max(0, Number(volume))));
    } catch { /* Defaults remain available when storage is blocked. */ }
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem("shiftpilot-haptics-enabled-v1", String(hapticEnabled));
      window.localStorage.setItem("shiftpilot-haptics-intensity-v1", hapticIntensity);
      window.localStorage.setItem("shiftpilot-typing-sound-enabled-v1", String(typingSoundEnabled));
      window.localStorage.setItem("shiftpilot-typing-sound-volume-v1", String(typingSoundVolume));
    } catch { /* Preferences remain active for this session. */ }
  }, [hapticEnabled, hapticIntensity, typingSoundEnabled, typingSoundVolume]);

  useEffect(() => {
    try {
      const stored = window.localStorage.getItem("shiftpilot-dismissed-notifications-v1");
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed)) setDismissedNotifications(parsed.filter((item): item is string => typeof item === "string"));
      }
    } catch { /* Notifications remain available for this session. */ }
  }, []);

  useEffect(() => {
    try { window.localStorage.setItem("shiftpilot-dismissed-notifications-v1", JSON.stringify(dismissedNotifications)); }
    catch { /* Dismissals are session-only if storage is unavailable. */ }
  }, [dismissedNotifications]);

  useEffect(() => {
    const onGlobalKeyDown = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        searchInputRef.current?.focus();
      }
      if (event.key === "Escape") {
        setNotificationsOpen(false);
        if (document.activeElement === searchInputRef.current) {
          setSearch("");
          searchInputRef.current?.blur();
        }
      }
    };
    document.addEventListener("keydown", onGlobalKeyDown);
    return () => document.removeEventListener("keydown", onGlobalKeyDown);
  }, []);

  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      const target = event.target;
      if (!(target instanceof Element)) return;
      const control = target.closest<HTMLElement>("button, a, [role='button'], input[type='checkbox'], input[type='radio'], select, summary, [data-haptic]");
      if (!control || (control as HTMLButtonElement).disabled || control.getAttribute("aria-disabled") === "true") return;
      const requested = control.dataset.haptic;
      if (requested === "none") return;
      playHaptic((requested as HapticKind) || "light", hapticEnabled, hapticIntensity);
    };
    const isTextEntry = (target: EventTarget | null): target is HTMLElement => {
      if (!(target instanceof HTMLElement)) return false;
      if (target.isContentEditable || target.closest("[contenteditable='true']")) return true;
      if (target instanceof HTMLTextAreaElement) return true;
      if (target instanceof HTMLInputElement) return !["checkbox", "radio", "file", "button", "submit", "reset", "range", "color"].includes(target.type);
      return false;
    };
    const onInput = (event: Event) => {
      if (!isTextEntry(event.target)) return;
      const now = Date.now();
      if (now - lastTypingHapticAt.current < 85) return;
      lastTypingHapticAt.current = now;
      playHaptic("typing", hapticEnabled, hapticIntensity);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (!typingSoundEnabled || !isTextEntry(event.target) || event.ctrlKey || event.metaKey || event.altKey || event.repeat) return;
      const isCharacter = event.key.length === 1;
      const isEditingKey = ["Backspace", "Delete", "Enter", "Space"].includes(event.key);
      if (!isCharacter && !isEditingKey) return;
      try {
        const AudioContextConstructor = window.AudioContext;
        if (!AudioContextConstructor) return;
        if (!typingAudioContext.current) typingAudioContext.current = new AudioContextConstructor();
        const context = typingAudioContext.current;
        if (context.state === "suspended") void context.resume();
        playTypingClick(context, typingSoundVolume / 100);
      } catch { /* Typing audio is an optional enhancement. */ }
    };
    document.addEventListener("click", onClick, true);
    document.addEventListener("input", onInput, true);
    document.addEventListener("keydown", onKeyDown, true);
    return () => {
      document.removeEventListener("click", onClick, true);
      document.removeEventListener("input", onInput, true);
      document.removeEventListener("keydown", onKeyDown, true);
    };
  }, [hapticEnabled, hapticIntensity, typingSoundEnabled, typingSoundVolume]);

  useEffect(() => {
    const container = aiChatScrollRef.current;
    if (!container || activePage !== "AI Assistant") return;
    const frame = window.requestAnimationFrame(() => {
      container.scrollTo({ top: container.scrollHeight, behavior: "smooth" });
    });
    return () => window.cancelAnimationFrame(frame);
  }, [aiConversations, activeAIConversationId, aiSending, activePage]);

  useEffect(() => {
    let cancelled = false;
    setModelCatalogLoading(true);
    fetch("/api/ai/models")
      .then(response => response.ok ? response.json() : Promise.reject(new Error("Model catalogue unavailable")))
      .then(data => {
        if (!cancelled && Array.isArray(data.models)) setOpenRouterModels(data.models);
      })
      .catch(() => {
        if (!cancelled) setOpenRouterModels([]);
      })
      .finally(() => {
        if (!cancelled) setModelCatalogLoading(false);
      });
    return () => { cancelled = true; };
  }, []);

  useEffect(() => {
    const now = new Date();
    const todayKey = localDateKey(now);
    const inThirtyDays = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 30);

    setCurrentDateKey(todayKey);
    setCurrentTime(now.getTime());
    setToday(
      now.toLocaleDateString("en-IN", {
        weekday: "long",
        day: "numeric",
        month: "long",
      })
    );
    setTimezoneInput(`${todayKey}T09:00`);
    setDateStart(todayKey);
    setDateEnd(localDateKey(inThirtyDays));
    setDateStartText(`${String(now.getDate()).padStart(2, "0")}/${String(now.getMonth() + 1).padStart(2, "0")}/${now.getFullYear()}`);
    setDateEndText(`${String(inThirtyDays.getDate()).padStart(2, "0")}/${String(inThirtyDays.getMonth() + 1).padStart(2, "0")}/${inThirtyDays.getFullYear()}`);
    setDateStartTime(`${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`);
    setDateEndTime(`${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`);
  }, []);

  useEffect(() => {
    const interval = window.setInterval(() => setCurrentTime(Date.now()), 60_000);
    return () => window.clearInterval(interval);
  }, []);

  useEffect(() => {
    try {
      const stored = window.localStorage.getItem("shiftpilot-email-templates-v1");
      if (stored) {
        const parsed = JSON.parse(stored) as EmailTemplate[];
        if (Array.isArray(parsed) && parsed.length) setEmailTemplates(parsed);
      }
    } catch { /* Keep the built-in templates if local storage is unavailable. */ }
  }, []);

  useEffect(() => {
    try { window.localStorage.setItem("shiftpilot-email-templates-v1", JSON.stringify(emailTemplates)); }
    catch { /* The editor remains usable if storage is unavailable. */ }
  }, [emailTemplates]);

  useEffect(() => {
    const todayKey = localDateKey(new Date());
    setPlannerDate(todayKey);
    try {
      const savedWeek = window.localStorage.getItem("shiftpilot-planner-week-v1");
      const savedTasks = window.localStorage.getItem("shiftpilot-planner-tasks-v1");
      const loadedWeek = savedWeek ? JSON.parse(savedWeek) as ShiftDay[] : makeWeek(new Date());
      const breakMigrationDone = window.localStorage.getItem("shiftpilot-planner-breaks-v2") === "done";
      let offDaysKept = 0;
      const cappedWeek = loadedWeek.map((day) => {
        if (day.isOff) { offDaysKept += 1; return { ...day, isOff: offDaysKept <= 2, breaks: offDaysKept <= 2 ? (day.breaks ?? []) : (day.breaks ?? []) }; }
        return day;
      });
      const normalizedWeek = !breakMigrationDone ? cappedWeek.map((day) => {
        if (day.isOff) return day;
        const existing = (day.breaks ?? []).map((item, index) => ({
          ...item,
          label: item.label === "Short break" ? "Break 2" : item.label === "New break" && index === 2 ? "Break 3" : item.label,
          kind: item.kind ?? "break" as const,
        }));
        const hasBreak3 = existing.some((item) => item.label.toLowerCase() === "break 3");
        if (!hasBreak3 && existing.filter((item) => item.kind !== "npt").length < 3) existing.push({ id: Date.now() + Math.random(), label: "Break 3", start: "15:00", end: "15:15", kind: "break" });
        return { ...day, breaks: existing };
      }) : cappedWeek;
      setPlannerWeek(normalizedWeek);
      if (!breakMigrationDone) window.localStorage.setItem("shiftpilot-planner-breaks-v2", "done");
      setPlannerTasks(savedTasks ? JSON.parse(savedTasks) as PlannerTask[] : []);
    } catch {
      setPlannerWeek(makeWeek(new Date()));
      setPlannerTasks([]);
    }
    setPlannerLoaded(true);
  }, []);

  useEffect(() => {
    if (!plannerLoaded) return;
    try {
      window.localStorage.setItem("shiftpilot-planner-week-v1", JSON.stringify(plannerWeek));
      window.localStorage.setItem("shiftpilot-planner-tasks-v1", JSON.stringify(plannerTasks));
    } catch { /* Planner remains usable if browser storage is unavailable. */ }
  }, [plannerWeek, plannerTasks, plannerLoaded]);

  useEffect(() => {
    try {
      const stored = window.localStorage.getItem("shiftpilot-knowledge-items-v1");
      if (stored) {
        const parsed = JSON.parse(stored) as KnowledgeItem[];
        if (Array.isArray(parsed) && parsed.length) setKnowledgeItems(parsed);
      }
    } catch { /* Keep built-in knowledge if storage is unavailable. */ }
  }, []);

  useEffect(() => {
    try { window.localStorage.setItem("shiftpilot-knowledge-items-v1", JSON.stringify(knowledgeItems)); }
    catch { /* Knowledge Hub remains usable if storage is unavailable. */ }
  }, [knowledgeItems]);

  useEffect(() => {
    try {
      const stored = window.localStorage.getItem("shiftpilot-ai-conversations-v1");
      if (stored) {
        const parsed = JSON.parse(stored) as AIConversation[];
        if (Array.isArray(parsed)) {
          setAiConversations(parsed);
          if (parsed.length) setActiveAIConversationId(parsed[0].id);
        }
      }
    } catch { /* Chat remains available if saved history cannot be read. */ }
    setAiHistoryLoaded(true);
  }, []);

  useEffect(() => {
    if (!aiHistoryLoaded) return;
    try { window.localStorage.setItem("shiftpilot-ai-conversations-v1", JSON.stringify(aiConversations)); }
    catch { /* Current chat remains usable if browser storage is unavailable. */ }
  }, [aiConversations, aiHistoryLoaded]);

  const activeDescription: Record<string, string> = {
    Overview: "Everything you need to make your shift more productive.",
    "Email Studio": "Create clear, professional customer emails.",
    "Quick Tools": "Small utilities that make everyday shift tasks faster.",
    "Chat Library": "Find reusable responses for common conversations.",
    "AI Assistant": "Polish your writing and communicate with confidence.",
    "Shift Planner": "Keep your schedule and daily priorities organised.",
    "Knowledge Hub": "Keep useful guides and reference notes in one place.",
    Settings: "Manage your ShiftPilot preferences.",
  };

  const openPage = (page: string) => {
    setActivePage(page);
    setNotificationsOpen(false);
    setSidebarOpen(false);
    setSearch("");
    setPreviewTemplate(null);
  };

  const todayPlan = plannerWeek.find((day) => day.date === currentDateKey);
  const todayOpenTasks = plannerTasks.filter((task) => task.date === currentDateKey && !task.done);
  const notificationItems = [
    ...todayOpenTasks.map((task) => ({ id: `task-${task.id}`, title: task.title, detail: `${task.priority} priority · Today's task`, action: "Shift Planner", icon: ClipboardList })),
    ...(!todayPlan ? [{ id: "shift-unconfigured", title: "Set up today's shift", detail: "Add your working hours and breaks to your roster.", action: "Shift Planner", icon: CalendarDays }] : []),
    ...(aiConversations.length === 0 ? [{ id: "ai-first-chat", title: "Try your AI Assistant", detail: "Start a conversation to draft, refine or summarise text.", action: "AI Assistant", icon: Sparkles }] : []),
  ].filter((item) => !dismissedNotifications.includes(item.id));

  const filteredTools = quickTools.filter((tool) =>
    `${tool.title} ${tool.description}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const filteredTemplates = useMemo(() => {
    return templates.filter((template) => {
      const matchesCategory =
        selectedCategory === "All" ||
        template.category === selectedCategory;

      const matchesSearch =
        `${template.title} ${template.text} ${template.category}`
          .toLowerCase()
          .includes(search.toLowerCase());

      return matchesCategory && matchesSearch;
    });
  }, [templates, selectedCategory, search]);

  async function copyTemplate(template: Template) {
    try {
      await navigator.clipboard.writeText(template.text);
      setCopiedId(template.id);
      setToastMessage("Response copied to clipboard");
      window.setTimeout(() => setCopiedId(null), 1800);
      window.setTimeout(() => setToastMessage(""), 2200);
    } catch {
      alert("Unable to copy. Please select and copy the text manually.");
    }
  }

  function openNewTemplate() {
    setEditingId(null);
    setDraftTitle("");
    setDraftCategory("Opening");
    setDraftText("");
    setEditorOpen(true);
  }

  function openEditTemplate(template: Template) {
    setEditingId(template.id);
    setDraftTitle(template.title);
    setDraftCategory(template.category);
    setDraftText(template.text);
    setEditorOpen(true);
  }

  function saveTemplate() {
    if (!draftTitle.trim() || !draftText.trim()) {
      alert("Please enter both a title and response.");
      return;
    }

    if (editingId !== null) {
      setTemplates((current) =>
        current.map((template) =>
          template.id === editingId
            ? {
                ...template,
                title: draftTitle.trim(),
                category: draftCategory,
                text: draftText.trim(),
              }
            : template
        )
      );
    } else {
      const newTemplate: Template = {
        id: Date.now(),
        title: draftTitle.trim(),
        category: draftCategory,
        text: draftText.trim(),
        custom: true,
      };

      setTemplates((current) => [newTemplate, ...current]);
      setSelectedCategory("All");
      setSearch("");
    }

    setEditorOpen(false);
  }

  function deleteTemplate(id: number) {
    const confirmed = window.confirm(
      "Are you sure you want to delete this template?"
    );

    if (confirmed) {
      setTemplates((current) =>
        current.filter((template) => template.id !== id)
      );
    }
  }

  function selectEmailTemplate(template: EmailTemplate) {
    setEmailSelectedId(template.id);
    setEmailTitle(template.title);
    setEmailSubject(template.subject);
    setEmailBody(template.body);
    setEmailTone(template.tone);
    setEmailSaved(false);
  }

  function newEmailDraft() {
    setEmailSelectedId(-1);
    setEmailTitle("Untitled email");
    setEmailSubject("");
    setEmailBody("Hello [Customer Name],\n\n\n\nKind regards,\n[Agent Name]");
    setEmailTone("Professional");
    setEmailSaved(false);
  }

  async function copyEmail(which: "subject" | "body" | "all") {
    const value = which === "subject" ? emailSubject : which === "body" ? emailBody : `Subject: ${emailSubject}\n\n${emailBody}`;
    try {
      await navigator.clipboard.writeText(value);
      setEmailActionFeedback(which);
      setToastMessage(which === "all" ? "Complete email copied to clipboard" : `${which === "subject" ? "Subject" : "Email body"} copied to clipboard`);
      window.setTimeout(() => setEmailActionFeedback(""), 1800);
      window.setTimeout(() => setToastMessage(""), 2400);
    } catch { alert("Unable to copy. Please select and copy the text manually."); }
  }

  function saveEmailTemplate() {
    if (!emailTitle.trim() || !emailSubject.trim() || !emailBody.trim()) {
      alert("Please add a template name, subject and email body."); return;
    }
    const record: EmailTemplate = { id: emailSelectedId > 0 ? emailSelectedId : Date.now(), title: emailTitle.trim(), category: "General", tone: emailTone, subject: emailSubject, body: emailBody, custom: true };
    setEmailTemplates(current => emailSelectedId > 0 && current.some(item => item.id === emailSelectedId)
      ? current.map(item => item.id === emailSelectedId ? record : item)
      : [record, ...current]);
    setEmailSelectedId(record.id);
    setEmailSaved(true);
    setToastMessage("Email template saved on this device");
    window.setTimeout(() => setToastMessage(""), 2200);
  }

  function renderSettings() {
    const supported = typeof navigator !== "undefined" && typeof navigator.vibrate === "function";
    return (
      <section className="settings-page settings-redesign">
        <div className="settings-hero">
          <div className="settings-hero-copy">
            <div className="section-kicker">WORKSPACE PREFERENCES</div>
            <h2>Make ShiftPilot feel like yours.</h2>
            <p>Fine-tune the little details of how your workspace sounds and responds.</p>
          </div>
          <div className="settings-hero-art" aria-hidden="true"><Settings size={34}/><span/><i/></div>
        </div>

        <div className="settings-section-label"><span>INTERACTION</span><small>Personalise your feedback</small></div>
        <div className="settings-preference-grid">
          <article className="settings-card settings-feature-card">
            <div className="settings-card-heading">
              <div className="settings-card-icon"><Zap size={20}/></div>
              <div className="settings-title-copy"><h3>Haptic feedback</h3><p>Feel subtle vibration responses when you interact with ShiftPilot.</p></div>
              <label className="haptic-switch" aria-label="Enable haptic feedback"><input type="checkbox" checked={hapticEnabled} onChange={event => setHapticEnabled(event.target.checked)}/><span/></label>
            </div>
            <div className="settings-control-block">
              <div className="settings-control-heading"><div><strong>Feedback intensity</strong><small>Choose how noticeable each response feels.</small></div><select value={hapticIntensity} onChange={event => setHapticIntensity(event.target.value as HapticIntensity)} disabled={!hapticEnabled}><option value="soft">Soft</option><option value="balanced">Balanced</option><option value="strong">Strong</option></select></div>
              <div className="haptic-patterns settings-pattern-list"><div><span className="haptic-dot light"/><span><strong>Light tap</strong><small>Clicks, navigation and selection</small></span></div><div><span className="haptic-dot success"/><span><strong>Confirmation</strong><small>Copy and save confirmations</small></span></div><div><span className="haptic-dot delete"/><span><strong>Strong pulse</strong><small>Delete and warning actions</small></span></div></div>
            </div>
            <div className="settings-card-footer"><span className={supported ? "haptic-supported" : "haptic-limited"}><i/>{supported ? "Vibration supported on this device" : "Vibration support unavailable here"}</span><button type="button" data-haptic="none" onClick={() => playHaptic("success", hapticEnabled, hapticIntensity)} disabled={!hapticEnabled || !supported}>Test haptics <ChevronRight size={14}/></button></div>
          </article>

          <article className="settings-card settings-feature-card">
            <div className="settings-card-heading">
              <div className="settings-card-icon typing-sound-icon"><Volume2 size={20}/></div>
              <div className="settings-title-copy"><h3>Typing sounds</h3><p>Add a soft mechanical key-click as you type across your workspace.</p></div>
              <label className="haptic-switch" aria-label="Enable typing sounds"><input type="checkbox" checked={typingSoundEnabled} onChange={event => setTypingSoundEnabled(event.target.checked)}/><span/></label>
            </div>
            <div className="settings-control-block settings-volume-block">
              <div className="settings-control-heading"><div><strong>Sound volume</strong><small>Keep the keyboard sound comfortable and subtle.</small></div><output className="settings-volume-value">{typingSoundVolume}%</output></div>
              <input className="settings-volume-slider" aria-label="Typing sound volume" type="range" min="0" max="100" step="5" value={typingSoundVolume} onChange={event => setTypingSoundVolume(Number(event.target.value))} disabled={!typingSoundEnabled}/>
              <div className="settings-range-labels"><span>Quiet</span><span>Balanced</span><span>Louder</span></div>
            </div>
            <div className="settings-card-footer"><span className="settings-local-note">Generated locally in your browser</span><span className="settings-sound-hint">First click may be required to enable audio.</span></div>
          </article>
        </div>
        <div className="settings-bottom-note"><div className="settings-note-icon"><CircleHelp size={17}/></div><div><strong>Your preferences stay on this device</strong><p>Haptics depend on browser and hardware support. Typing sounds are generated locally and are not sent over the network.</p></div></div>
      </section>
    );
  }

  function renderEmailStudio() {
    const visibleEmails = emailTemplates.filter(item =>
      (emailCategory === "All" || item.category === emailCategory) &&
      `${item.title} ${item.subject} ${item.body}`.toLowerCase().includes(emailSearch.toLowerCase())
    );
    return (
      <div className="email-studio">
        {toastMessage && <div className="email-action-toast" role="status" aria-live="polite"><Check size={16}/>{toastMessage}</div>}
        <div className="email-studio-heading">
          <div><div className="section-kicker">EMAIL WORKSPACE</div><h2>Email Studio</h2><p>Build clear, thoughtful customer emails without starting from scratch.</p></div>
          <button className="add-template-button" onClick={newEmailDraft}><Plus size={17}/> New email</button>
        </div>
        <div className="email-stats-row">
          <div className="email-stat"><Mail size={18}/><strong>{emailTemplates.length}</strong><span>Saved templates</span></div>
          <div className="email-stat"><Sparkles size={18}/><strong>4</strong><span>Writing tones</span></div>
          <div className="email-stat"><Save size={18}/><strong>{emailTemplates.filter(t => t.custom).length}</strong><span>My templates</span></div>
        </div>
        <div className="email-workspace-grid">
          <aside className="email-library-panel">
            <div className="email-panel-heading"><div><h3>Template library</h3><p>Choose a starting point</p></div><span>{visibleEmails.length}</span></div>
            <div className="email-template-search"><Search size={16}/><input value={emailSearch} onChange={e => setEmailSearch(e.target.value)} placeholder="Find an email..."/></div>
            <div className="email-category-row">{emailCategories.map(cat => <button key={cat} className={emailCategory === cat ? "active" : ""} onClick={() => setEmailCategory(cat)}>{cat}</button>)}</div>
            <div className="email-template-list">
              {visibleEmails.map(item => <button key={item.id} className={`email-template-item ${emailSelectedId === item.id ? "selected" : ""}`} onClick={() => selectEmailTemplate(item)}><span className="email-template-icon"><Mail size={16}/></span><span className="email-template-copy"><strong>{item.title}</strong><small>{item.category} · {item.tone}</small><em>{item.subject}</em></span>{item.custom && <span className="email-custom-dot"/>}</button>)}
              {visibleEmails.length === 0 && <div className="email-no-results">No matching templates found.</div>}
            </div>
          </aside>
          <section className="email-composer-panel">
            <div className="email-composer-heading"><div><div className="section-kicker">COMPOSER</div><h3>Write your email</h3><p>Personalise the details before copying or saving.</p></div><span className="email-draft-status">{emailSaved ? "Saved" : "Draft"}</span></div>
            <label className="email-field-label">Template name<input value={emailTitle} onChange={e => {setEmailTitle(e.target.value); setEmailSaved(false);}} placeholder="Name this email"/></label>
            <div className="email-field-label"><span>Writing tone</span><div className="email-tone-options">{["Professional", "Friendly", "Empathetic", "Firm"].map(tone => <button key={tone} className={emailTone === tone ? "active" : ""} onClick={() => {setEmailTone(tone); setEmailSaved(false);}}>{tone}</button>)}</div></div>
            <label className="email-field-label">Subject line<input value={emailSubject} onChange={e => {setEmailSubject(e.target.value); setEmailSaved(false);}} placeholder="Enter a clear subject line"/></label>
            <label className="email-field-label">Email body<textarea value={emailBody} onChange={e => {setEmailBody(e.target.value); setEmailSaved(false);}} rows={13} placeholder="Write your customer email..."/></label>
            <div className="email-placeholder-tip"><Sparkles size={15}/><span>Use placeholders such as <b>[Customer Name]</b>, <b>[Reference ID]</b> and <b>[Date]</b>. Replace them with verified details before sending.</span></div>
            <div className="email-composer-actions"><button className="email-secondary-button" onClick={() => setEmailPreview(true)}><Eye size={16}/> Preview</button><button className={`email-secondary-button ${emailActionFeedback === "subject" ? "is-copied" : ""}`} data-haptic="success" onClick={() => copyEmail("subject")}><>{emailActionFeedback === "subject" ? <Check size={15}/> : <Copy size={15}/>} {emailActionFeedback === "subject" ? "Copied" : "Copy subject"}</></button><button className={`email-secondary-button ${emailActionFeedback === "body" ? "is-copied" : ""}`} data-haptic="success" onClick={() => copyEmail("body")}><>{emailActionFeedback === "body" ? <Check size={15}/> : <Copy size={15}/>} {emailActionFeedback === "body" ? "Copied" : "Copy body"}</></button><button className="save-button" onClick={saveEmailTemplate}><Save size={16}/> Save template</button></div>
            <div className="email-copy-all-row"><span>Ready to use?</span><button data-haptic="success" onClick={() => copyEmail("all")}><Copy size={15}/> Copy complete email</button></div>
          </section>
        </div>
        {emailPreview && <div className="editor-overlay" onMouseDown={e => {if (e.target === e.currentTarget) setEmailPreview(false);}}><div className="template-editor email-preview-modal" role="dialog" aria-modal="true"><div className="editor-header"><div><div className="section-kicker">EMAIL PREVIEW</div><h2>{emailSubject || "No subject added"}</h2></div><button className="editor-close" onClick={() => setEmailPreview(false)} aria-label="Close preview"><X size={20}/></button></div><div className="email-preview-meta"><span>To: [Customer email]</span><span>Tone: {emailTone}</span></div><div className="email-preview-body">{emailBody || "Your email body will appear here."}</div><div className="editor-footer"><button className="email-preview-close-button" onClick={() => setEmailPreview(false)}>Close preview</button><button className={`email-preview-copy-button ${emailActionFeedback === "all" ? "is-copied" : ""}`} data-haptic="success" onClick={() => copyEmail("all")}><>{emailActionFeedback === "all" ? <Check size={16}/> : <Copy size={16}/>} {emailActionFeedback === "all" ? "Email copied" : "Copy complete email"}</></button></div></div></div>}
      </div>
    );
  }

  function renderQuickTools() {
    const words = utilityText.trim() ? utilityText.trim().split(/\s+/).length : 0;
    const characters = utilityText.length;
    const charactersNoSpaces = utilityText.replace(/\s/g, "").length;
    const sentences = utilityText.trim() ? (utilityText.match(/[.!?]+(?=\s|$)/g) || []).length : 0;
    const cleanedText = utilityText.replace(/\r\n?/g, "\n").replace(/\u00a0/g, " ").split("\n").map(line => line.replace(/[ \t]+/g, " ").trim()).join("\n").replace(/ *([,;:.!?])/g, "$1").replace(/([,;:!?])(?=\S)/g, "$1 ").replace(/\n{3,}/g, "\n\n").trim();
    // Parse date-only values as UTC to avoid daylight-saving and local-time drift.
    const parseDateKey = (value: string) => {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
      const [year, month, day] = value.split("-").map(Number);
      const parsed = new Date(Date.UTC(year, month - 1, day));
      return parsed.getUTCFullYear() === year && parsed.getUTCMonth() === month - 1 && parsed.getUTCDate() === day ? parsed : null;
    };
    const startDate = parseDateKey(dateStart);
    const endDate = parseDateKey(dateEnd);
    const startDateTime = startDate ? new Date(`${dateStart}T${dateStartTime || "00:00"}:00`) : null;
    const endDateTime = endDate ? new Date(`${dateEnd}T${dateEndTime || "00:00"}:00`) : null;
    const durationMs = startDateTime && endDateTime ? Math.abs(endDateTime.getTime() - startDateTime.getTime()) : 0;
    const durationSeconds = Math.floor(durationMs / 1000);
    const durationTotalDays = Math.floor(durationSeconds / 86400);
    const durationHours = Math.floor((durationSeconds % 86400) / 3600);
    const durationMinutes = Math.floor((durationSeconds % 3600) / 60);
    const durationRemainderSeconds = durationSeconds % 60;
    const dateDifference = startDate && endDate ? Math.round((endDate.getTime() - startDate.getTime()) / 86400000) : 0;
    const earlierDate = startDate && endDate ? (dateDifference < 0 ? endDate : startDate) : new Date(Date.UTC(2000, 0, 1));
    const laterDate = startDate && endDate ? (dateDifference < 0 ? startDate : endDate) : new Date(Date.UTC(2000, 0, 1));
    const setDateRangePreset = (daysFromToday: number) => {
      const today = new Date();
      const start = new Date(Date.UTC(today.getFullYear(), today.getMonth(), today.getDate()));
      const end = new Date(start);
      end.setUTCDate(end.getUTCDate() + daysFromToday);
      const toKey = (date: Date) => `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, "0")}-${String(date.getUTCDate()).padStart(2, "0")}`;
      setDateStart(toKey(start));
      setDateEnd(toKey(end));
      setDateStartText(`${String(start.getUTCDate()).padStart(2, "0")}/${String(start.getUTCMonth() + 1).padStart(2, "0")}/${start.getUTCFullYear()}`);
      setDateEndText(`${String(end.getUTCDate()).padStart(2, "0")}/${String(end.getUTCMonth() + 1).padStart(2, "0")}/${end.getUTCFullYear()}`);
      const currentTime = `${String(today.getHours()).padStart(2, "0")}:${String(today.getMinutes()).padStart(2, "0")}`;
      setDateStartTime(currentTime);
      setDateEndTime(currentTime);
    };
    const applyDatePreset = (preset: string) => {
      const now = new Date();
      const nowKey = `${now.getFullYear()}-${String(now.getMonth()+1).padStart(2,"0")}-${String(now.getDate()).padStart(2,"0")}`;
      const nowText = `${String(now.getDate()).padStart(2,"0")}/${String(now.getMonth()+1).padStart(2,"0")}/${now.getFullYear()}`;
      const time = `${String(now.getHours()).padStart(2,"0")}:${String(now.getMinutes()).padStart(2,"0")}`;
      const offsets: Record<string, number> = { today: 0, tomorrow: 1, day: 1, week: 7, month: 30, quarter: 90, year: 365 };
      const days = offsets[preset] ?? 0;
      const end = new Date(now.getTime() + (preset === "24h" ? 86400000 : days * 86400000));
      const endKey = `${end.getFullYear()}-${String(end.getMonth()+1).padStart(2,"0")}-${String(end.getDate()).padStart(2,"0")}`;
      const endText = `${String(end.getDate()).padStart(2,"0")}/${String(end.getMonth()+1).padStart(2,"0")}/${end.getFullYear()}`;
      setDateStart(nowKey); setDateStartText(nowText); setDateEnd(endKey); setDateEndText(endText);
      setDateStartTime(time); setDateEndTime(preset === "24h" ? time : "18:00");
    };
    const setDateStartToday = () => setDateRangePreset(0);
    const setDateEndOffset = (days: number) => {
      const base = parseDateKey(dateStart);
      if (!base) { setDateRangePreset(days); return; }
      const next = new Date(base);
      next.setUTCDate(next.getUTCDate() + days);
      setDateEnd(`${next.getUTCFullYear()}-${String(next.getUTCMonth() + 1).padStart(2, "0")}-${String(next.getUTCDate()).padStart(2, "0")}`);
      setDateEndText(`${String(next.getUTCDate()).padStart(2, "0")}/${String(next.getUTCMonth() + 1).padStart(2, "0")}/${next.getUTCFullYear()}`);
    };
    const addCalendarMonths = (date: Date, months: number) => {
      const result = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + months, 1));
      const lastDay = new Date(Date.UTC(result.getUTCFullYear(), result.getUTCMonth() + 1, 0)).getUTCDate();
      result.setUTCDate(Math.min(date.getUTCDate(), lastDay));
      return result;
    };
    let elapsedYears = 0;
    while (elapsedYears < 1000 && addCalendarMonths(earlierDate, (elapsedYears + 1) * 12) <= laterDate) elapsedYears++;
    let elapsedMonths = 0;
    while (elapsedMonths < 11 && addCalendarMonths(earlierDate, elapsedYears * 12 + elapsedMonths + 1) <= laterDate) elapsedMonths++;
    const calendarAnchor = addCalendarMonths(earlierDate, elapsedYears * 12 + elapsedMonths);
    const remainingDays = Math.round((laterDate.getTime() - calendarAnchor.getTime()) / 86400000);
    const elapsedWeeks = Math.floor(remainingDays / 7);
    const extraDays = remainingDays % 7;
    const zones = ["UTC", "Asia/Kolkata", "Europe/London", "Europe/Paris", "America/New_York", "America/Los_Angeles", "Australia/Sydney", "Asia/Dubai", "Asia/Singapore"];
    const localParts = timezoneInput.match(/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})$/);
    const parsedTime = (() => {
      if (!localParts) return new Date(NaN);
      const desired = Date.UTC(Number(localParts[1]), Number(localParts[2]) - 1, Number(localParts[3]), Number(localParts[4]), Number(localParts[5]));
      let guess = desired;
      for (let i = 0; i < 2; i++) {
        const parts = new Intl.DateTimeFormat("en-GB", { timeZone: timezoneFrom, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(new Date(guess));
        const part = (type: string) => Number(parts.find(item => item.type === type)?.value || 0);
        guess += desired - Date.UTC(part("year"), part("month") - 1, part("day"), part("hour"), part("minute"));
      }
      return new Date(guess);
    })();
    const formattedZoneTime = (zone: string) => Number.isNaN(parsedTime.getTime()) ? "Choose a valid date and time" : new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeStyle: "short", timeZone: zone }).format(parsedTime);
    const limit = Math.max(1, Number(responseLimit) || 1);
    const withinLimit = characters <= limit;
    const percentageResult = (Number(percentBase) || 0) * (Number(percentRate) || 0) / 100;
    const converterOptions: Record<string, { label: string; factor: number; suffix: string }> = {
      "km-mi": { label: "Kilometres → Miles", factor: 0.621371, suffix: "mi" },
      "mi-km": { label: "Miles → Kilometres", factor: 1.60934, suffix: "km" },
      "kg-lb": { label: "Kilograms → Pounds", factor: 2.20462, suffix: "lb" },
      "lb-kg": { label: "Pounds → Kilograms", factor: 0.453592, suffix: "kg" },
      "c-f": { label: "Celsius → Fahrenheit", factor: 1, suffix: "°F" },
      "f-c": { label: "Fahrenheit → Celsius", factor: 1, suffix: "°C" },
      "cm-in": { label: "Centimetres → Inches", factor: 0.393701, suffix: "in" },
      "in-cm": { label: "Inches → Centimetres", factor: 2.54, suffix: "cm" },
    };
    const convertNumber = Number(converterValue) || 0;
    const convertedValue = converterMode === "c-f" ? convertNumber * 9 / 5 + 32 : converterMode === "f-c" ? (convertNumber - 32) * 5 / 9 : convertNumber * converterOptions[converterMode].factor;

    async function copyUtility(value: string, label: string, kind: "text" | "clean") {
      try {
        await navigator.clipboard.writeText(value);
        if (kind === "clean") { setUtilityText(""); setUtilityCopyFeedback("clean"); setToastMessage("Cleaned text copied and text box cleared"); }
        else { setUtilityCopyFeedback("text"); setToastMessage(`${label} copied`); }
        window.setTimeout(() => setUtilityCopyFeedback(current => current === kind ? "" : current), 2200);
        window.setTimeout(() => setToastMessage(""), 2200);
      } catch { setToastMessage("Clipboard unavailable — select and copy the text manually"); window.setTimeout(() => setToastMessage(""), 2500); }
    }
    function applyFormat() {
      let next = utilityText;
      if (utilityFormat === "upper") next = next.toUpperCase();
      if (utilityFormat === "lower") next = next.toLowerCase();
      if (utilityFormat === "sentence") next = next.toLowerCase().replace(/(^\s*\w|[.!?]\s+\w)/g, value => value.toUpperCase());
      if (utilityFormat === "clean") next = cleanedText;
      if (utilityFormat === "trim") next = next.split("\n").map(line => line.trim()).join("\n").trim();
      setUtilityText(next); setToastMessage("Text updated"); window.setTimeout(() => setToastMessage(""), 1800);
    }
    function calculatorInput(value: string) {
      if (value === "AC") { setCalcDisplay("0"); setCalcStored(null); setCalcOperator(null); setCalcFresh(false); return; }
      if (value === "⌫") { setCalcDisplay(current => current.length > 1 ? current.slice(0, -1) : "0"); return; }
      if (["+", "−", "×", "÷"].includes(value)) { setCalcStored(Number(calcDisplay)); setCalcOperator(value); setCalcFresh(true); return; }
      if (value === "=") {
        if (calcStored === null || !calcOperator) return;
        const current = Number(calcDisplay);
        const result = calcOperator === "+" ? calcStored + current : calcOperator === "−" ? calcStored - current : calcOperator === "×" ? calcStored * current : current === 0 ? NaN : calcStored / current;
        const formattedResult = Number.isFinite(result) ? String(Number(result.toFixed(8))) : "Error";
        const expression = `${calcStored} ${calcOperator} ${current}`;
        setCalcDisplay(formattedResult);
        if (formattedResult !== "Error") setCalculatorHistory(currentHistory => [{ expression, result: formattedResult }, ...currentHistory].slice(0, 8));
        setCalcStored(null); setCalcOperator(null); setCalcFresh(true); return;
      }
      setCalcDisplay(current => calcFresh || current === "0" || current === "Error" ? (value === "." ? "0." : value) : value === "." && current.includes(".") ? current : current + value);
      setCalcFresh(false);
    }
    function playCalculatorKeySound() {
      if (!typingSoundEnabled || typingSoundVolume <= 0) return;
      try {
        const AudioContextConstructor = window.AudioContext;
        if (!AudioContextConstructor) return;
        if (!typingAudioContext.current) typingAudioContext.current = new AudioContextConstructor();
        const context = typingAudioContext.current;
        if (context.state === "suspended") void context.resume();
        playTypingClick(context, typingSoundVolume / 100);
      } catch { /* Calculator remains fully usable without audio support. */ }
    }
    function updateDateText(which: "start" | "end", raw: string) {
      const digits = raw.replace(/\D/g, "").slice(0, 8);
      const formatted = digits.length > 4 ? `${digits.slice(0, 2)}/${digits.slice(2, 4)}/${digits.slice(4)}` : digits.length > 2 ? `${digits.slice(0, 2)}/${digits.slice(2)}` : digits;
      const setText = which === "start" ? setDateStartText : setDateEndText;
      const setValue = which === "start" ? setDateStart : setDateEnd;
      setText(formatted);
      if (digits.length !== 8) { setValue(""); return; }
      const day = Number(digits.slice(0, 2));
      const month = Number(digits.slice(2, 4));
      const year = Number(digits.slice(4, 8));
      const parsed = new Date(Date.UTC(year, month - 1, day));
      const valid = year >= 1000 && year <= 9999 && parsed.getUTCFullYear() === year && parsed.getUTCMonth() === month - 1 && parsed.getUTCDate() === day;
      setValue(valid ? `${String(year).padStart(4, "0")}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}` : "");
    }

    return (
      <div className="quick-tools-page quick-tools-v2">
        {toastMessage && <div className="email-action-toast" role="status" aria-live="polite"><Check size={16}/>{toastMessage}</div>}
        <div className="quick-tools-heading quick-tools-heading-v2"><div><div className="section-kicker">YOUR EVERYDAY TOOLKIT</div><h2>Quick Tools</h2><p>Tap a tool to open it. Your workspace stays tidy until you need it.</p></div><div className="quick-tools-live-pill"><span/> All tools run locally in your workspace</div></div>
        <div className="quick-tools-v2-grid quick-tools-accordion-grid">
          <section className="utility-card utility-calculator-card">
            <button type="button" className="utility-card-heading quick-tool-toggle" aria-expanded={expandedQuickTool === "calculator"} aria-controls="quick-tool-panel-calculator" onClick={() => setExpandedQuickTool(current => current === "calculator" ? null : "calculator")}><span className="utility-icon"><Calculator size={19}/></span><div><h3>Calculator</h3><p>Quick calculations without leaving your workflow.</p></div><span className="quick-tool-preview">{calcDisplay}</span><span className={`quick-tool-expand-icon ${expandedQuickTool === "calculator" ? "open" : ""}`}><Plus size={16}/></span></button>
            <div id="quick-tool-panel-calculator" className="quick-tool-panel calculator-workspace" hidden={expandedQuickTool !== "calculator"}>
              <div className="calculator-main-column">
                <div className="calculator-display ios-calculator-display"><span>{calcStored !== null && calcOperator ? `${calcStored} ${calcOperator}` : "READY · STANDARD"}</span><strong aria-live="polite">{calcDisplay}</strong></div>
                <div className="calculator-keypad ios-calculator-keypad">{["AC", "⌫", "%", "÷", "7", "8", "9", "×", "4", "5", "6", "−", "1", "2", "3", "+", "0", ".", "="].map(key => <button key={key} type="button" aria-label={key === "⌫" ? "Backspace" : key} className={`${["÷", "×", "−", "+"].includes(key) ? "operator" : ""} ${key === "=" ? "equals" : ""} ${["AC", "⌫", "%"].includes(key) ? "function" : ""} ${key === "0" ? "zero" : ""}`} onClick={() => { playCalculatorKeySound(); if (key === "%") { setCalcDisplay(String(Number(calcDisplay) / 100)); setCalcFresh(true); } else calculatorInput(key); }}>{key}</button>)}</div>
              </div>
              <div className="calculator-side-column">
                <section className="calculator-side-card"><div className="calculator-side-heading"><h4><Clock3 size={17}/> History</h4><button type="button" onClick={() => setCalculatorHistory([])} disabled={!calculatorHistory.length}>Clear</button></div>
                  {calculatorHistory.length ? <div className="calculator-history-list">{calculatorHistory.map((item, index) => <div className="calculator-history-item" key={`${item.expression}-${index}`}><span>{item.expression}</span><strong>= {item.result}</strong><button type="button" aria-label="Copy result" onClick={() => void navigator.clipboard?.writeText(item.result)}><Copy size={15}/></button></div>)}</div> : <p className="calculator-empty-history">Your completed calculations will appear here.</p>}
                </section>
                <section className="calculator-side-card calculator-actions-card"><div className="calculator-side-heading"><h4><Sparkles size={17}/> Quick actions</h4></div><div className="calculator-quick-actions">
                  <button type="button" onClick={() => { const result = Number(calcDisplay) * .1; setCalcDisplay(String(Number(result.toFixed(8)))); setCalcFresh(true); }}><Percent size={16}/> 10% of value</button>
                  <button type="button" onClick={() => { const result = Number(calcDisplay) / 2; setCalcDisplay(String(Number(result.toFixed(8)))); setCalcFresh(true); }}><ArrowLeftRight size={16}/> Split equally (2)</button>
                  <button type="button" onClick={() => { const result = Number(calcDisplay) * 1.18; setCalcDisplay(String(Number(result.toFixed(8)))); setCalcFresh(true); }}><Plus size={16}/> Add tax (18%)</button>
                  <button type="button" onClick={() => { const result = Number(calcDisplay) / 1.18; setCalcDisplay(String(Number(result.toFixed(8)))); setCalcFresh(true); }}><RotateCcw size={16}/> Remove tax (18%)</button>
                </div></section>
              </div>
            </div>
          </section>
          <section className="utility-card utility-text-card">
            <button type="button" className="utility-card-heading quick-tool-toggle" aria-expanded={expandedQuickTool === "text"} aria-controls="quick-tool-panel-text" onClick={() => setExpandedQuickTool(current => current === "text" ? null : "text")}><span className="utility-icon"><Type size={19}/></span><div><h3>Text toolkit</h3><p>Count, clean and format text instantly.</p></div><span className="quick-tool-preview">{words} words · {characters} characters</span><span className={`quick-tool-expand-icon ${expandedQuickTool === "text" ? "open" : ""}`}><Plus size={16}/></span></button><div id="quick-tool-panel-text" className="quick-tool-panel" hidden={expandedQuickTool !== "text"}>
            <textarea value={utilityText} onChange={e => { setUtilityText(e.target.value); setUtilityCopyFeedback(""); }} placeholder="Paste or type text here…" rows={5}/>
            <div className="utility-metrics"><div><strong>{words}</strong><span>Words</span></div><div><strong>{characters}</strong><span>Characters</span></div><div><strong>{charactersNoSpaces}</strong><span>No spaces</span></div><div><strong>{sentences}</strong><span>Sentences</span></div></div>
            <div className="utility-control-row"><select value={utilityFormat} onChange={e => setUtilityFormat(e.target.value)}><option value="none">Choose format</option><option value="upper">UPPERCASE</option><option value="lower">lowercase</option><option value="sentence">Sentence case</option><option value="trim">Trim line spaces</option><option value="clean">Clean extra spaces</option></select><button className="utility-primary-button" onClick={applyFormat} disabled={utilityFormat === "none" || !utilityText}>Apply</button><button className="utility-icon-button" onClick={() => { setUtilityText(""); setUtilityCopyFeedback(""); }} title="Clear text"><RotateCcw size={16}/></button></div>
            <div className="utility-bottom-actions"><button className={utilityCopyFeedback === "text" ? "utility-copy-success" : ""} onClick={() => copyUtility(utilityText, "Text", "text")} disabled={!utilityText}>{utilityCopyFeedback === "text" ? <Check size={15}/> : <Copy size={15}/>} {utilityCopyFeedback === "text" ? "Copied" : "Copy text"}</button><button className={utilityCopyFeedback === "clean" ? "utility-copy-clean-success" : ""} onClick={() => copyUtility(cleanedText, "Clean text", "clean")} disabled={!cleanedText}>{utilityCopyFeedback === "clean" ? <Check size={15}/> : <AlignLeft size={15}/>} {utilityCopyFeedback === "clean" ? "Copied" : "Copy cleaned"}</button></div>
            <section className="text-length-tool" aria-label="Response length checker">
              <div className="text-length-heading"><div><span className="text-length-icon"><AlignLeft size={16}/></span><div><h4>Response length</h4><p>Check this text against a character limit.</p></div></div><span className={`text-length-state ${withinLimit ? "within" : "over"}`}>{withinLimit ? "Within limit" : "Limit exceeded"}</span></div>
              <div className="text-length-controls"><label className="utility-label">Maximum characters<input type="number" min="1" max="100000" value={responseLimit} onChange={e => setResponseLimit(e.target.value)} /></label><div className="text-length-count"><strong className={withinLimit ? "within" : "over"}>{characters.toLocaleString("en-IN")} <span>/ {limit.toLocaleString("en-IN")}</span></strong><small>{withinLimit ? `${(limit - characters).toLocaleString("en-IN")} characters remaining` : `${(characters - limit).toLocaleString("en-IN")} characters over`}</small></div></div>
              <div className="length-progress" role="progressbar" aria-valuenow={Math.min(characters, limit)} aria-valuemin={0} aria-valuemax={limit}><span style={{width: `${Math.min(100, (characters / limit) * 100)}%`}} className={withinLimit ? "within" : "over"}/></div>
            </section>
          </div></section>
          <section className="utility-card utility-mini-card">
            <button type="button" className="utility-card-heading quick-tool-toggle" aria-expanded={expandedQuickTool === "percentage"} aria-controls="quick-tool-panel-percentage" onClick={() => setExpandedQuickTool(current => current === "percentage" ? null : "percentage")}><span className="utility-icon"><Percent size={19}/></span><div><h3>Percentage calculator</h3><p>Calculate discounts, increases and proportions.</p></div><span className="quick-tool-preview">{percentageResult.toLocaleString("en-IN", { maximumFractionDigits: 2 })} at {percentRate || 0}%</span><span className={`quick-tool-expand-icon ${expandedQuickTool === "percentage" ? "open" : ""}`}><Plus size={16}/></span></button><div id="quick-tool-panel-percentage" className="quick-tool-panel" hidden={expandedQuickTool !== "percentage"}>
            <div className="utility-inline-fields"><label className="utility-label">Amount<input type="number" value={percentBase} onChange={e => setPercentBase(e.target.value)} /></label><label className="utility-label">Percentage (%)<input type="number" value={percentRate} onChange={e => setPercentRate(e.target.value)} /></label></div>
            <div className="utility-result-strip"><span>{percentRate || 0}% of {Number(percentBase || 0).toLocaleString("en-IN")}</span><strong>{percentageResult.toLocaleString("en-IN", { maximumFractionDigits: 2 })}</strong></div>
            <div className="utility-subresult"><span>After adding</span><b>{(Number(percentBase || 0) + percentageResult).toLocaleString("en-IN", { maximumFractionDigits: 2 })}</b><span>After discount</span><b>{(Number(percentBase || 0) - percentageResult).toLocaleString("en-IN", { maximumFractionDigits: 2 })}</b></div>
          </div></section>
          <section className="utility-card utility-mini-card">
            <button type="button" className="utility-card-heading quick-tool-toggle" aria-expanded={expandedQuickTool === "converter"} aria-controls="quick-tool-panel-converter" onClick={() => setExpandedQuickTool(current => current === "converter" ? null : "converter")}><span className="utility-icon"><Globe2 size={19}/></span><div><h3>Unit converter</h3><p>Convert common measurements instantly.</p></div><span className="quick-tool-preview">{converterValue || "0"} → {Number.isFinite(convertedValue) ? convertedValue.toLocaleString("en-IN", { maximumFractionDigits: 3 }) : "—"} {converterOptions[converterMode].suffix}</span><span className={`quick-tool-expand-icon ${expandedQuickTool === "converter" ? "open" : ""}`}><Plus size={16}/></span></button><div id="quick-tool-panel-converter" className="quick-tool-panel" hidden={expandedQuickTool !== "converter"}>
            <label className="utility-label">Conversion<select value={converterMode} onChange={e => setConverterMode(e.target.value)}>{Object.entries(converterOptions).map(([key, option]) => <option key={key} value={key}>{option.label}</option>)}</select></label>
            <label className="utility-label">Value<input type="number" value={converterValue} onChange={e => setConverterValue(e.target.value)} /></label>
            <div className="utility-result-strip"><span>Converted value</span><strong>{Number.isFinite(convertedValue) ? convertedValue.toLocaleString("en-IN", { maximumFractionDigits: 4 }) : "—"} {converterOptions[converterMode].suffix}</strong></div>
          </div></section>
          <section className="utility-card utility-mini-card">
            <button type="button" className="utility-card-heading quick-tool-toggle" aria-expanded={expandedQuickTool === "date"} aria-controls="quick-tool-panel-date" onClick={() => setExpandedQuickTool(current => current === "date" ? null : "date")}><span className="utility-icon"><CalendarClock size={19}/></span><div><h3>Date calculator</h3><p>Find the duration between two dates.</p></div><span className="quick-tool-preview">{Math.abs(dateDifference)} days</span><span className={`quick-tool-expand-icon ${expandedQuickTool === "date" ? "open" : ""}`}><Plus size={16}/></span></button><div id="quick-tool-panel-date" className="quick-tool-panel" hidden={expandedQuickTool !== "date"}>
            <div className="date-calculator-simple date-calculator-futuristic">
              <div className="date-preset-row" aria-label="Date range presets">
                <span className="date-preset-label">QUICK RANGE</span>
                {[ ["today","Today"],["24h","24 hours"],["week","7 days"],["month","30 days"],["quarter","90 days"],["year","1 year"] ].map(([key,label]) => <button key={key} type="button" className="date-preset-chip" onClick={() => applyDatePreset(key)}>{label}</button>)}
              </div>
              <div className="date-calculator-fields date-time-fields">
                <div className="date-time-field"><label className="utility-label">START <span className="date-format-hint">DD/MM/YYYY</span></label><div className="date-input-wrap"><input aria-label="Start date in DD/MM/YYYY format" type="text" inputMode="numeric" autoComplete="off" placeholder="DD/MM/YYYY" maxLength={10} value={dateStartText} onChange={e => updateDateText("start", e.target.value)} aria-invalid={Boolean(dateStartText && dateStartText.length === 10 && !dateStart)} /><span className="date-picker-trigger" title="Choose start date"><CalendarDays size={16}/><input aria-label="Choose start date from calendar" type="date" value={dateStart} onChange={e => updateDateText("start", e.target.value ? `${e.target.value.slice(8,10)}${e.target.value.slice(5,7)}${e.target.value.slice(0,4)}` : "")} /></span></div><label className="date-time-control"><Clock3 size={14}/><span>TIME</span><input aria-label="Start time" type="time" value={dateStartTime} onChange={e => setDateStartTime(e.target.value)} /></label></div>
                <div className="date-time-field"><label className="utility-label">END <span className="date-format-hint">DD/MM/YYYY</span></label><div className="date-input-wrap"><input aria-label="End date in DD/MM/YYYY format" type="text" inputMode="numeric" autoComplete="off" placeholder="DD/MM/YYYY" maxLength={10} value={dateEndText} onChange={e => updateDateText("end", e.target.value)} aria-invalid={Boolean(dateEndText && dateEndText.length === 10 && !dateEnd)} /><span className="date-picker-trigger" title="Choose end date"><CalendarDays size={16}/><input aria-label="Choose end date from calendar" type="date" value={dateEnd} onChange={e => updateDateText("end", e.target.value ? `${e.target.value.slice(8,10)}${e.target.value.slice(5,7)}${e.target.value.slice(0,4)}` : "")} /></span></div><label className="date-time-control"><Clock3 size={14}/><span>TIME</span><input aria-label="End time" type="time" value={dateEndTime} onChange={e => setDateEndTime(e.target.value)} /></label></div>
              </div>
              <div className="date-duration-overview"><div><span>EXACT ELAPSED TIME</span><strong>{startDate && endDate ? `${Math.floor(durationSeconds/86400).toLocaleString("en-IN")} days · ${String(durationHours).padStart(2,"0")}:${String(durationMinutes).padStart(2,"0")}:${String(durationRemainderSeconds).padStart(2,"0")}` : "Choose a start and end"}</strong></div><button type="button" onClick={() => applyDatePreset("month")}><RotateCcw size={14}/> Reset</button></div>
              <div className="date-duration-grid">
                {[{label:"Years",value:elapsedYears,progress:(elapsedMonths/12)*100},{label:"Months",value:elapsedMonths,progress:(extraDays/30)*100},{label:"Weeks",value:Math.floor(remainingDays/7),progress:((remainingDays%7)/7)*100},{label:"Days",value:remainingDays%7,progress:(durationHours/24)*100},{label:"Hours",value:Math.floor(durationSeconds/3600),progress:(durationMinutes/60)*100},{label:"Minutes",value:Math.floor(durationSeconds/60),progress:(durationRemainderSeconds/60)*100},{label:"Seconds",value:durationSeconds,progress:0}].map(item => <div className="date-duration-metric" key={item.label}><div className="date-duration-metric-top"><span>{item.label}</span><strong>{startDate && endDate ? item.value.toLocaleString("en-IN") : "—"}</strong></div><div className="date-duration-track"><span style={{width:`${Math.max(0,Math.min(100,item.progress))}%`}}/></div></div>)}
              </div>
              <p className="utility-footnote">{dateStartText.length === 10 && !dateStart ? "Enter a valid start date in DD/MM/YYYY format." : dateEndText.length === 10 && !dateEnd ? "Enter a valid end date in DD/MM/YYYY format." : startDate && endDate ? (endDateTime && startDateTime && endDateTime < startDateTime ? "End is earlier than start; duration is shown as an absolute interval." : "Live duration breakdown · Calendar-aware years and months · Exact hours, minutes and seconds") : "Enter dates and times, or choose a quick range above."}</p>
            </div>
          </div></section>
          <section className="utility-card utility-mini-card">
            <button type="button" className="utility-card-heading quick-tool-toggle" aria-expanded={expandedQuickTool === "timezone"} aria-controls="quick-tool-panel-timezone" onClick={() => setExpandedQuickTool(current => current === "timezone" ? null : "timezone")}><span className="utility-icon"><Globe2 size={19}/></span><div><h3>Time-zone converter</h3><p>Compare working hours across locations.</p></div><span className="quick-tool-preview">{formattedZoneTime(timezoneTo)}</span><span className={`quick-tool-expand-icon ${expandedQuickTool === "timezone" ? "open" : ""}`}><Plus size={16}/></span></button><div id="quick-tool-panel-timezone" className="quick-tool-panel" hidden={expandedQuickTool !== "timezone"}>
            <label className="utility-label">Date and time<input type="datetime-local" value={timezoneInput} onChange={e => setTimezoneInput(e.target.value)}/></label>
            <div className="utility-inline-fields"><label className="utility-label">From<select value={timezoneFrom} onChange={e => setTimezoneFrom(e.target.value)}>{zones.map(zone => <option key={zone} value={zone}>{zone.replaceAll("_", " ")}</option>)}</select></label><label className="utility-label">To<select value={timezoneTo} onChange={e => setTimezoneTo(e.target.value)}>{zones.map(zone => <option key={zone} value={zone}>{zone.replaceAll("_", " ")}</option>)}</select></label></div>
            <div className="timezone-result"><span>{timezoneFrom.replaceAll("_", " ")}</span><strong>{formattedZoneTime(timezoneFrom)}</strong><span>{timezoneTo.replaceAll("_", " ")}</span><strong>{formattedZoneTime(timezoneTo)}</strong></div>
          </div></section>
        </div>
      </div>
    );
  }

  function renderChatLibrary() {
    return (
      <div className="chat-library chat-library-compact">
        {toastMessage && (
          <div
            role="status"
            aria-live="polite"
            style={{
              position: "fixed",
              right: "28px",
              bottom: "28px",
              zIndex: 120,
              display: "flex",
              alignItems: "center",
              gap: "9px",
              padding: "13px 17px",
              borderRadius: "12px",
              background: darkMode ? "#173b32" : "#e8f7ef",
              color: darkMode ? "#b9f3d5" : "#17633d",
              border: "1px solid",
              borderColor: darkMode ? "#28634f" : "#b8e5ca",
              boxShadow: "0 12px 35px rgba(0,0,0,.18)",
              fontSize: "13px",
              fontWeight: 650,
            }}
          >
            <Check size={16} />
            {toastMessage}
          </div>
        )}
        <div className="chat-library-heading">
          <div>
            <div className="section-kicker">RESPONSE TOOLKIT</div>
            <h2>Your Chat Library</h2>
            <p>
              Find the right words, respond confidently and save time.
            </p>
          </div>

          <button className="add-template-button" onClick={openNewTemplate}>
            <Plus size={17} />
            Create template
          </button>
        </div>

        <div className="chat-library-stats">
          <div className="library-stat">
            <span className="library-stat-icon">
              <MessagesSquare size={18} />
            </span>
            <div>
              <strong>{templates.length}</strong>
              <span>Total templates</span>
            </div>
          </div>

          <div className="library-stat">
            <span className="library-stat-icon">
              <ClipboardList size={18} />
            </span>
            <div>
              <strong>{categories.length - 1}</strong>
              <span>Categories</span>
            </div>
          </div>

          <div className="library-stat">
            <span className="library-stat-icon">
              <Sparkles size={18} />
            </span>
            <div>
              <strong>{templates.filter((t) => t.custom).length}</strong>
              <span>My templates</span>
            </div>
          </div>
        </div>

        <div className="library-controls">
          <div className="library-search">
            <Search size={18} />
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search templates by title, keyword or category…"
              aria-label="Search chat response templates"
              autoComplete="off"
              spellCheck={false}
            />
            {search && (
              <button
                className="clear-search"
                onClick={() => setSearch("")}
                aria-label="Clear search"
              >
                <X size={16} />
              </button>
            )}
          </div>
        </div>

        <div className="category-filters">
          {categories.map((category) => (
            <button
              key={category}
              className={`category-chip ${
                selectedCategory === category ? "selected active" : ""
              }`}
              onClick={() => setSelectedCategory(category)}
            >
              {category}
              {category === "All" && (
                <span>{templates.length}</span>
              )}
            </button>
          ))}
        </div>

        <div className="results-heading">
          <div>
            <h3>
              {selectedCategory === "All"
                ? "All responses"
                : `${selectedCategory} responses`}
            </h3>
            <p>{filteredTemplates.length} responses found</p>
          </div>
        </div>

        {filteredTemplates.length > 0 ? (
          <div className="template-grid">
            {filteredTemplates.map((template) => (
              <article className="template-card" key={template.id}>
                <div className="template-card-top">
                  <span
                    className={`template-category category-${template.category.toLowerCase()}`}
                  >
                    {template.category}
                  </span>

                  {template.custom && (
                    <span className="custom-label">MY TEMPLATE</span>
                  )}
                </div>

                <h3>{template.title}</h3>

                <p className="template-text">{template.text}</p>

                <div className="template-card-footer">
                  <button
                    className={`copy-button ${
                      copiedId === template.id ? "copied" : ""
                    }`}
                    data-haptic="success" onClick={() => copyTemplate(template)}
                  >
                    {copiedId === template.id ? (
                      <>
                        <Check size={15} />
                        Copied
                      </>
                    ) : (
                      <>
                        <Copy size={15} />
                        Copy
                      </>
                    )}
                  </button>

                  <div className="template-actions">
                    <button
                      className="template-action"
                      onClick={() => setPreviewTemplate(template)}
                      aria-label={`Preview ${template.title}`}
                      title="Preview response"
                    >
                      <Eye size={15} />
                    </button>
                    <button
                      className="template-action"
                      onClick={() => openEditTemplate(template)}
                      aria-label={`Edit ${template.title}`}
                      title="Edit template"
                    >
                      <Pencil size={15} />
                    </button>

                    <button
                      className="template-action delete-action"
                      data-haptic="delete" onClick={() => deleteTemplate(template.id)}
                      aria-label={`Delete ${template.title}`}
                      title="Delete template"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="library-empty">
            <MessagesSquare size={30} />
            <h3>No responses found</h3>
            <p>Try another search or choose a different category.</p>
            <button
              onClick={() => {
                setSearch("");
                setSelectedCategory("All");
              }}
            >
              Clear filters
            </button>
          </div>
        )}

        {previewTemplate && (
          <div
            className="editor-overlay"
            onMouseDown={(event) => {
              if (event.target === event.currentTarget) setPreviewTemplate(null);
            }}
          >
            <div className="template-editor" role="dialog" aria-modal="true" aria-labelledby="preview-title">
              <div className="editor-header">
                <div>
                  <div className="section-kicker">RESPONSE PREVIEW</div>
                  <h2 id="preview-title">{previewTemplate.title}</h2>
                </div>
                <button
                  className="editor-close"
                  onClick={() => setPreviewTemplate(null)}
                  aria-label="Close preview"
                >
                  <X size={20} />
                </button>
              </div>
              <div className="template-card-top" style={{ marginBottom: "16px" }}>
                <span className={`template-category category-${previewTemplate.category.toLowerCase()}`}>
                  {previewTemplate.category}
                </span>
                {previewTemplate.custom && <span className="custom-label">MY TEMPLATE</span>}
              </div>
              <div
                style={{
                  padding: "18px",
                  borderRadius: "12px",
                  background: darkMode ? "rgba(255,255,255,.045)" : "#f5f7fb",
                  border: "1px solid var(--border-color, rgba(120,130,150,.18))",
                  lineHeight: 1.75,
                  whiteSpace: "pre-wrap",
                  overflowWrap: "anywhere",
                  fontSize: "14px",
                }}
              >
                {previewTemplate.text}
              </div>
              <div className="editor-footer">
                <button className="cancel-button" onClick={() => setPreviewTemplate(null)}>
                  Close
                </button>
                <button
                  className="save-button"
                  onClick={() => {
                    copyTemplate(previewTemplate);
                    setPreviewTemplate(null);
                  }}
                >
                  <Copy size={16} />
                  Copy
                </button>
              </div>
            </div>
          </div>
        )}

        {editorOpen && (
          <div className="editor-overlay">
            <div className="template-editor">
              <div className="editor-header">
                <div>
                  <div className="section-kicker">
                    PERSONAL RESPONSE LIBRARY
                  </div>
                  <h2>
                    {editingId !== null
                      ? "Edit template"
                      : "Create a template"}
                  </h2>
                </div>

                <button
                  className="editor-close"
                  onClick={() => setEditorOpen(false)}
                  aria-label="Close editor"
                >
                  <X size={20} />
                </button>
              </div>

              <label className="editor-label">
                Template title
                <input
                  value={draftTitle}
                  onChange={(event) => setDraftTitle(event.target.value)}
                  placeholder="e.g. Refund status update"
                  maxLength={70}
                />
              </label>

              <label className="editor-label">
                Category
                <select
                  value={draftCategory}
                  onChange={(event) => setDraftCategory(event.target.value)}
                >
                  {categories
                    .filter((category) => category !== "All")
                    .map((category) => (
                      <option key={category} value={category}>
                        {category}
                      </option>
                    ))}
                </select>
              </label>

              <label className="editor-label">
                Response text
                <textarea
                  value={draftText}
                  onChange={(event) => setDraftText(event.target.value)}
                  placeholder="Write your reusable response here..."
                  rows={6}
                  maxLength={1500}
                />
              </label>

              <div className="editor-hint">
                Tip: Use placeholders like [Customer Name], [Order ID] or
                [Next Step] to customise your response before sending.
              </div>

              <div className="editor-footer">
                <button
                  className="cancel-button"
                  onClick={() => setEditorOpen(false)}
                >
                  Cancel
                </button>

                <button className="save-button" data-haptic="success" onClick={saveTemplate}>
                  <Save size={16} />
                  Save template
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  function openKnowledgeEditor(item?: KnowledgeItem) {
    setKnowledgeEditingId(item?.id ?? null);
    setKnowledgeTitle(item?.title ?? "");
    setKnowledgeSummary(item?.summary ?? "");
    setKnowledgeContent(item?.content ?? "");
    setKnowledgeDraftCategory(item?.category ?? "Notes");
    setKnowledgeEditorOpen(true);
  }

  function saveKnowledgeItem() {
    if (!knowledgeTitle.trim() || !knowledgeContent.trim()) {
      setToastMessage("Add a title and content before saving.");
      window.setTimeout(() => setToastMessage(""), 2200);
      return;
    }
    const now = new Date().toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
    if (knowledgeEditingId !== null) {
      setKnowledgeItems(items => items.map(item => item.id === knowledgeEditingId ? { ...item, title: knowledgeTitle.trim(), summary: knowledgeSummary.trim(), content: knowledgeContent.trim(), category: knowledgeDraftCategory, updatedAt: now } : item));
    } else {
      setKnowledgeItems(items => [{ id: Date.now(), title: knowledgeTitle.trim(), summary: knowledgeSummary.trim(), content: knowledgeContent.trim(), category: knowledgeDraftCategory, favorite: false, updatedAt: now, custom: true }, ...items]);
    }
    setKnowledgeEditorOpen(false);
    setToastMessage("Knowledge item saved");
    window.setTimeout(() => setToastMessage(""), 2200);
  }

  function startNewAIChat() {
    const conversation: AIConversation = { id: Date.now(), title: "New conversation", messages: [], updatedAt: Date.now() };
    setAiUndoStack(stack => [...stack, aiConversations]);
    setAiRedoStack([]);
    setAiConversations(items => [conversation, ...items]);
    setActiveAIConversationId(conversation.id);
    setAiPrompt("");
  }

  function deleteAIChat(conversationId: number) {
    const remaining = aiConversations.filter(item => item.id !== conversationId);
    setAiUndoStack(stack => [...stack, aiConversations]);
    setAiRedoStack([]);
    setAiConversations(remaining);
    if (activeAIConversationId === conversationId) {
      setActiveAIConversationId(remaining[0]?.id ?? null);
    }
  }

  function undoAIChange() {
    if (!aiUndoStack.length) return;
    const previous = aiUndoStack[aiUndoStack.length - 1];
    setAiRedoStack(stack => [...stack, aiConversations]);
    setAiUndoStack(stack => stack.slice(0, -1));
    setAiConversations(previous);
    if (!previous.some(item => item.id === activeAIConversationId)) {
      setActiveAIConversationId(previous[0]?.id ?? null);
    }
  }

  function redoAIChange() {
    if (!aiRedoStack.length) return;
    const next = aiRedoStack[aiRedoStack.length - 1];
    setAiUndoStack(stack => [...stack, aiConversations]);
    setAiRedoStack(stack => stack.slice(0, -1));
    setAiConversations(next);
    if (!next.some(item => item.id === activeAIConversationId)) {
      setActiveAIConversationId(next[0]?.id ?? null);
    }
  }

  function undoLastAIExchange() {
    const conversation = aiConversations.find(item => item.id === activeAIConversationId);
    if (!conversation || conversation.messages.length === 0) return;
    setAiUndoStack(stack => [...stack, aiConversations]);
    setAiRedoStack(stack => [...stack, aiConversations]);
    const trimmed = conversation.messages.slice(0, -2);
    setAiConversations(items => items.map(item => item.id === conversation.id
      ? { ...item, messages: trimmed, updatedAt: Date.now() }
      : item));
  }

  async function sendAIPrompt() {
    const typedPrompt = aiPrompt.trim();
    const attachmentContext = aiAttachments.map(file => `\n\n[Attached file: ${file.name}]\n${file.content}`).join("");
    const prompt = `${typedPrompt}${attachmentContext}`.trim().slice(0, 11000);
    if (!prompt || aiSending) return;

    let conversationId = activeAIConversationId;
    let base = aiConversations.find(item => item.id === conversationId);
    if (!base) {
      conversationId = Date.now();
      base = {
        id: conversationId,
        title: prompt.slice(0, 42) || "New conversation",
        messages: [],
        updatedAt: Date.now(),
      };
    }

    const userMessage: AIMessage = {
      id: Date.now(),
      role: "user",
      content: prompt,
      createdAt: Date.now(),
    };
    const updated: AIConversation = {
      ...base,
      model: selectedAIModel,
      title: base.messages.length
        ? base.title
        : prompt.replace(/\s+/g, " ").slice(0, 42),
      messages: [...base.messages, userMessage],
      updatedAt: Date.now(),
    };

    setAiUndoStack(stack => [...stack, aiConversations]);
    setAiRedoStack([]);
    setAiConversations(items => [updated, ...items.filter(item => item.id !== updated.id)]);
    setActiveAIConversationId(conversationId);
    setAiPrompt("");
    setAiAttachments([]);
    setAiSending(true);
    setAiPendingConversationId(conversationId);

    try {
      const response = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          provider: selectedAIModel === "gemini" ? "gemini" : "openrouter",
          model: selectedAIModel,
          messages: updated.messages.map(message => ({
            role: message.role,
            content: message.content,
          })),
        }),
      });

      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(data.error || `AI request failed (${response.status}).`);
      }
      if (typeof data.answer !== "string" || !data.answer.trim()) {
        throw new Error("The AI returned an empty response. Please try again.");
      }

      const assistantMessage: AIMessage = {
        id: Date.now(),
        role: "assistant",
        content: data.answer.trim(),
        createdAt: Date.now(),
      };
      setAiConversations(items => items.map(item => item.id === conversationId
        ? { ...item, messages: [...item.messages, assistantMessage], updatedAt: Date.now() }
        : item));
    } catch (error) {
      const errorMessage = error instanceof Error
        ? error.message
        : "Unable to connect to ShiftPilot AI. Please try again.";
      const assistantMessage: AIMessage = {
        id: Date.now(),
        role: "assistant",
        content: `**I couldn't complete that request.**\n\n${errorMessage}\n\nPlease check your connection and try again.`,
        createdAt: Date.now(),
      };
      setAiConversations(items => items.map(item => item.id === conversationId
        ? { ...item, messages: [...item.messages, assistantMessage], updatedAt: Date.now() }
        : item));
    } finally {
      setAiSending(false);
      setAiPendingConversationId(null);
    }
  }

  function renderAIAssistant() {
    const activeConversation = aiConversations.find(item => item.id === activeAIConversationId) ?? null;
    const messages = activeConversation?.messages ?? [];
    const suggestions = [
      { icon: <Mail size={16}/>, title: "Draft a professional email", prompt: "Help me draft a professional customer-service email using a fictional scenario." },
      { icon: <MessagesSquare size={16}/>, title: "Improve a customer response", prompt: "Help me improve a customer-service response to make it clear, empathetic and concise." },
      { icon: <AlignLeft size={16}/>, title: "Summarise some text", prompt: "Help me summarise a piece of text into key points and action items." },
      { icon: <ClipboardList size={16}/>, title: "Plan my tasks", prompt: "Help me prioritise my tasks and create a practical step-by-step plan." },
    ];
    return (
      <>
      <section className={`ai-chat-page ${aiHistoryVisible ? "ai-history-visible" : "ai-history-hidden"}`}>
        <aside className="ai-chat-history">
          <div className="ai-history-head">
            <div><div className="section-kicker">WORKSPACE</div><h3>Your chats</h3></div>
            <button onClick={startNewAIChat} aria-label="New chat"><Plus size={16}/></button>
          </div>
          <button className="ai-new-chat" onClick={startNewAIChat}><Plus size={15}/> New conversation</button>
          <div className="ai-history-list">
            {aiConversations.map(conversation => (
              <div key={conversation.id} className={`ai-history-row ${conversation.id === activeAIConversationId ? "active" : ""}`}>
                <button className="ai-history-item" onClick={() => { setActiveAIConversationId(conversation.id); setSelectedAIModel(conversation.model ?? "gemini"); }}>
                  <MessagesSquare size={15}/><span>{conversation.title}</span>
                </button>
                <button className="ai-delete-chat" data-haptic="delete" onClick={() => deleteAIChat(conversation.id)} aria-label={`Delete ${conversation.title}`} title="Delete chat"><Trash2 size={14}/></button>
              </div>
            ))}
            {aiConversations.length === 0 && <p className="ai-history-empty">Your recent conversations will appear here.</p>}
          </div>
          <div className="ai-history-foot"><Sparkles size={14}/> Private to this browser</div>
        </aside>
        <div className="ai-chat-main">
          <div className="ai-chat-topbar">
            <div className="ai-chat-title-wrap"><button className="ai-history-toggle" onClick={() => setAiHistoryVisible(value => !value)} aria-label={aiHistoryVisible ? "Hide conversation history" : "Show conversation history"} title={aiHistoryVisible ? "Hide chats" : "Show chats"}><Menu size={17}/></button><div><div className="section-kicker">SHIFTPILOT AI</div><h2>AI Assistant</h2><p>Ask naturally. Explore ideas. Get help with your work.</p></div></div>
            <div className="ai-chat-controls">
              <button onClick={undoAIChange} disabled={!aiUndoStack.length} title="Undo last chat change" aria-label="Undo"><RotateCcw size={15}/> Undo</button>
              <button onClick={redoAIChange} disabled={!aiRedoStack.length} title="Redo chat change" aria-label="Redo"><RotateCw size={15}/> Redo</button>
              <button onClick={undoLastAIExchange} disabled={!messages.length || aiSending} title="Remove the last message exchange" aria-label="Undo last exchange">Undo message</button>
              <label className="ai-model-picker">
                <span>Model</span>
                <select value={selectedAIModel} onChange={event => setSelectedAIModel(event.target.value)} disabled={aiSending}>
                  <option value="gemini">Gemini · Free tier</option>
                  {openRouterModels.map(model => <option key={model.id} value={model.id}>{model.name} · Free</option>)}
                </select>
              </label>
            </div>
          </div>
          <div className="ai-chat-scroll" ref={aiChatScrollRef} key={activeAIConversationId ?? "empty"}>
            {messages.length === 0 ? (
              <div className="ai-chat-welcome"><div className="ai-welcome-icon"><Sparkles size={27}/></div><h2>How can I help you today?</h2><p>Start with a prompt or choose a suggestion below.</p><div className="ai-suggestion-grid">{suggestions.map(item => <button key={item.title} className="ai-cloud-card" onClick={() => setAiPrompt(item.prompt)}><span className="ai-cloud-icon">{item.icon}</span><div className="ai-cloud-copy"><strong>{item.title}</strong><small>Start with a suggested prompt <ArrowUpRight size={12}/></small></div></button>)}</div></div>
            ) : (
              <div className="ai-message-list">
                {messages.map(message => (
                  <article key={message.id} className={`ai-message ${message.role}`}>
                    <div className="ai-message-avatar">{message.role === "user" ? "S" : <Sparkles size={16}/>}</div>
                    <div className="ai-message-body">
                      <div className="ai-message-author">{message.role === "user" ? "You" : "ShiftPilot Assistant"}</div>
                      <div className="ai-message-content">
                        <ReactMarkdown remarkPlugins={[remarkGfm]}>{message.content}</ReactMarkdown>
                      </div>
                      {message.role === "assistant" && <div className="ai-message-actions"><button className={aiCopiedMessageId === message.id ? "copied" : ""} data-haptic="success" onClick={() => { navigator.clipboard.writeText(message.content).then(() => { setAiCopiedMessageId(message.id); window.setTimeout(() => setAiCopiedMessageId(null), 1800); }).catch(() => setToastMessage("Clipboard unavailable")); }}>{aiCopiedMessageId === message.id ? <Check size={13}/> : <Copy size={13}/>} {aiCopiedMessageId === message.id ? "Copied" : "Copy"}</button></div>}
                    </div>
                  </article>
                ))}
                {aiSending && aiPendingConversationId === activeAIConversationId && <div className="ai-message assistant ai-typing-message"><div className="ai-message-avatar"><Sparkles size={16}/></div><div className="ai-message-body"><div className="ai-message-author">ShiftPilot Assistant</div><div className="ai-typing-indicator"><span/><span/><span/></div></div></div>}
              </div>
            )}
          </div>
          <div className="ai-chat-composer-wrap">
            <div className="ai-chat-composer">
              {aiAttachments.length > 0 && <div className="ai-attachment-list">{aiAttachments.map((file, index) => <div className="ai-attachment-chip" key={`${file.name}-${index}`}><AttachmentFileIcon size={14}/><span>{file.name}</span><button type="button" aria-label={`Remove ${file.name}`} onClick={() => setAiAttachments(items => items.filter((_, itemIndex) => itemIndex !== index))}><X size={13}/></button></div>)}</div>}
              <textarea value={aiPrompt} onChange={event => { setAiPrompt(event.target.value); const field = event.currentTarget; field.style.height = "auto"; field.style.height = `${Math.min(field.scrollHeight, 160)}px`; }} onKeyDown={event => { if (event.key === "Enter" && !event.shiftKey) { event.preventDefault(); sendAIPrompt(); } }} placeholder="Message ShiftPilot Assistant..." rows={1}/>
              <div className="ai-composer-bottom">
                <div className="ai-composer-tools"><input ref={aiFileInputRef} type="file" accept=".txt,.md,.csv,.json,.log,.ts,.tsx,.js,.jsx,.css,.html,.xml" multiple hidden onChange={async event => { const files = Array.from(event.target.files ?? []); const readable: { name: string; content: string }[] = []; for (const file of files) { if (file.size > 1024 * 1024) { setToastMessage(`${file.name} is over the 1 MB limit`); continue; } try { readable.push({ name: file.name, content: await file.text() }); } catch { setToastMessage(`Could not read ${file.name}`); } } setAiAttachments(items => [...items, ...readable].slice(0, 5)); event.target.value = ""; }}/><button type="button" className="ai-attach-button" onClick={() => aiFileInputRef.current?.click()} disabled={aiSending}><Paperclip size={16}/> Attach file</button><span><kbd>Enter</kbd> to send · <kbd>Shift + Enter</kbd> for a new line</span></div>
                <button data-haptic="medium" onClick={sendAIPrompt} disabled={(!aiPrompt.trim() && aiAttachments.length === 0) || aiSending}><Sparkles size={15}/> Send</button>
              </div>
            </div>
          </div>
        </div>
      </section>
      <p className="ai-chat-disclaimer ai-chat-disclaimer-outside"><CircleHelp size={13}/> Attach text, code, CSV or JSON files (max 1 MB each, up to 5). Avoid customer personal data or confidential workplace information.</p>
      </>
    );
  }

  function renderKnowledgeHub() {
    const categories = ["All", "Quality", "Communication", "Best practices", "Workflows", "Notes"];
    const visible = knowledgeItems.filter(item =>
      (knowledgeCategory === "All" || item.category === knowledgeCategory) &&
      (!knowledgeFavoritesOnly || item.favorite) &&
      `${item.title} ${item.summary} ${item.content} ${item.category}`.toLowerCase().includes(knowledgeSearch.toLowerCase())
    );
    const toggleFavorite = (id: number) => setKnowledgeItems(items => items.map(item => item.id === id ? { ...item, favorite: !item.favorite } : item));
    const deleteKnowledge = (id: number) => {
      setKnowledgeItems(items => items.filter(item => item.id !== id));
      setKnowledgeSelected(null);
      setToastMessage("Knowledge item deleted");
      window.setTimeout(() => setToastMessage(""), 2200);
    };
    return (
      <section className="knowledge-hub">
        {toastMessage && <div className="email-action-toast" role="status"><Check size={16}/>{toastMessage}</div>}
        <div className="knowledge-heading">
          <div><div className="section-kicker">YOUR REFERENCE SPACE</div><h2>Knowledge Hub</h2><p>Keep useful guides, practical reminders and personal notes easy to find.</p></div>
          <button className="add-template-button" onClick={() => openKnowledgeEditor()}><Plus size={16}/> Add knowledge</button>
        </div>
        <div className="knowledge-stats">
          <div><BookOpen size={18}/><strong>{knowledgeItems.length}</strong><span>Library items</span></div>
          <div><Star size={18}/><strong>{knowledgeItems.filter(item => item.favorite).length}</strong><span>Bookmarked</span></div>
          <div><FileText size={18}/><strong>{knowledgeItems.filter(item => item.custom).length}</strong><span>My notes</span></div>
        </div>
        <div className="knowledge-toolbar">
          <div className="knowledge-search"><Search size={17}/><input value={knowledgeSearch} onChange={e => setKnowledgeSearch(e.target.value)} placeholder="Search guides, notes and topics..."/></div>
          <button className={`knowledge-favorites ${knowledgeFavoritesOnly ? "active" : ""}`} onClick={() => setKnowledgeFavoritesOnly(value => !value)}><Star size={15}/>{knowledgeFavoritesOnly ? "Showing saved" : "Saved only"}</button>
        </div>
        <div className="knowledge-category-row">{categories.map(category => <button key={category} className={knowledgeCategory === category ? "active" : ""} onClick={() => setKnowledgeCategory(category)}>{category}</button>)}</div>
        <div className="knowledge-results-heading"><div><h3>{knowledgeFavoritesOnly ? "Bookmarked knowledge" : knowledgeCategory === "All" ? "All knowledge" : knowledgeCategory}</h3><p>{visible.length} {visible.length === 1 ? "item" : "items"} found</p></div></div>
        <div className="knowledge-grid">
          {visible.map(item => <article className="knowledge-card" key={item.id}>
            <div className="knowledge-card-top"><span className="knowledge-category-tag"><Tag size={12}/>{item.category}</span><button className={`knowledge-star ${item.favorite ? "saved" : ""}`} onClick={() => toggleFavorite(item.id)} aria-label={item.favorite ? "Remove bookmark" : "Bookmark item"}><Star size={17} fill={item.favorite ? "currentColor" : "none"}/></button></div>
            <h3>{item.title}</h3><p>{item.summary || "Open this reference to read the full guide."}</p>
            <div className="knowledge-card-footer"><span>{item.updatedAt}</span><div><button onClick={() => setKnowledgeSelected(item)}><Eye size={15}/> Read</button>{item.custom && <button onClick={() => openKnowledgeEditor(item)} aria-label="Edit"><Pencil size={15}/></button>}{item.custom && <button data-haptic="delete" onClick={() => deleteKnowledge(item.id)} aria-label="Delete" className="knowledge-delete"><Trash2 size={15}/></button>}</div></div>
          </article>)}
          {visible.length === 0 && <div className="knowledge-empty"><BookMarked size={26}/><strong>No matching knowledge found</strong><span>Try another search or add a new note.</span></div>}
        </div>
        <p className="knowledge-safety-note"><CheckCircle2 size={14}/> Saved in this browser. Use generic notes only; don't store customer personal data or confidential workplace information.</p>
        {knowledgeSelected && <div className="editor-overlay" onMouseDown={e => { if (e.target === e.currentTarget) setKnowledgeSelected(null); }}><div className="template-editor knowledge-reader" role="dialog" aria-modal="true"><div className="editor-header"><div><div className="section-kicker">{knowledgeSelected.category.toUpperCase()}</div><h2>{knowledgeSelected.title}</h2><p>{knowledgeSelected.summary}</p></div><button className="editor-close" onClick={() => setKnowledgeSelected(null)} aria-label="Close"><X size={20}/></button></div><div className="knowledge-reader-content">{knowledgeSelected.content}</div><div className="editor-footer"><button className="email-preview-close-button" onClick={() => setKnowledgeSelected(null)}>Close</button><button className="email-preview-copy-button" onClick={() => { navigator.clipboard.writeText(knowledgeSelected.content).then(() => { setToastMessage("Article copied"); window.setTimeout(() => setToastMessage(""), 2200); }).catch(() => setToastMessage("Clipboard unavailable")); }}><Copy size={15}/> Copy content</button></div></div></div>}
        {knowledgeEditorOpen && <div className="editor-overlay" onMouseDown={e => { if (e.target === e.currentTarget) setKnowledgeEditorOpen(false); }}><div className="template-editor" role="dialog" aria-modal="true"><div className="editor-header"><div><div className="section-kicker">PERSONAL KNOWLEDGE</div><h2>{knowledgeEditingId === null ? "Add knowledge" : "Edit knowledge"}</h2></div><button className="editor-close" onClick={() => setKnowledgeEditorOpen(false)} aria-label="Close"><X size={20}/></button></div><div className="editor-fields"><label>Title<input value={knowledgeTitle} onChange={e => setKnowledgeTitle(e.target.value)} placeholder="e.g. Refund process reminders"/></label><label>Category<select value={knowledgeDraftCategory} onChange={e => setKnowledgeDraftCategory(e.target.value)}>{categories.filter(c => c !== "All").map(c => <option key={c} value={c}>{c}</option>)}</select></label><label>Short description<input value={knowledgeSummary} onChange={e => setKnowledgeSummary(e.target.value)} placeholder="What is this reference about?"/></label><label>Content<textarea rows={10} value={knowledgeContent} onChange={e => setKnowledgeContent(e.target.value)} placeholder="Write your guide or personal note..."/></label></div><div className="editor-footer"><button className="email-preview-close-button" onClick={() => setKnowledgeEditorOpen(false)}>Cancel</button><button className="save-button" onClick={saveKnowledgeItem}><Save size={15}/> Save item</button></div></div></div>}
      </section>
    );
  }

  function renderShiftPlanner() {
    const selectedDay = plannerWeek.find((day) => day.date === plannerDate) ?? null;
    const selectedTasks = plannerTasks.filter((task) => task.date === plannerDate);
    const completedTasks = selectedTasks.filter((task) => task.done).length;
    const weekStart = plannerWeek.length ? dateFromKey(plannerWeek[0].date) : dateFromKey(currentDateKey || "2000-01-03");
    const weekEnd = plannerWeek.length ? dateFromKey(plannerWeek[6].date) : dateFromKey(currentDateKey || "2000-01-03");
    const rawShiftHours = selectedDay && !selectedDay.isOff
      ? (new Date(`2000-01-01T${selectedDay.end}:00`).getTime() - new Date(`2000-01-01T${selectedDay.start}:00`).getTime()) / 3600000
      : 0;
    const shiftDuration = Number.isFinite(rawShiftHours) ? (rawShiftHours > 0 ? rawShiftHours : rawShiftHours + 24) : 0;
    const breakMinutes = selectedDay && !selectedDay.isOff ? selectedDay.breaks.filter((b) => b.kind !== "npt" && b.label.toLowerCase() !== "npt").reduce((sum, b) => sum + durationMinutes(b.start, b.end), 0) : 0;
    const nptMinutes = selectedDay && !selectedDay.isOff ? selectedDay.breaks.filter((b) => b.kind === "npt" || b.label.toLowerCase() === "npt").reduce((sum, b) => sum + durationMinutes(b.start, b.end), 0) : 0;
    const totalShiftMinutes = Math.round(shiftDuration * 60);
    const productionMinutes = Math.max(0, totalShiftMinutes - breakMinutes - nptMinutes);
    const plannedLoginMinutes = Math.max(0, totalShiftMinutes - breakMinutes);
    const actualLoginMinutes = selectedDay && !selectedDay.isOff && Number.isFinite(selectedDay.actualLoginHours)
      ? Math.max(0, Number(selectedDay.actualLoginHours) * 60)
      : plannedLoginMinutes;
    const saNumeratorMinutes = productionMinutes + nptMinutes;
    const saPercent = actualLoginMinutes > 0 ? Math.min(100, (saNumeratorMinutes / actualLoginMinutes) * 100) : 0;
    const freeMinutes = nptMinutes;
    const now = new Date(currentTime ?? 0);
    const startToday = selectedDay ? new Date(`${selectedDay.date}T${selectedDay.start}:00`) : new Date(now);
    const endToday = selectedDay ? new Date(`${selectedDay.date}T${selectedDay.end}:00`) : new Date(now);
    if (selectedDay && !selectedDay.isOff && endToday <= startToday) endToday.setDate(endToday.getDate() + 1);
    const remainingMs = endToday.getTime() - now.getTime();
    const shiftStatus = !selectedDay || selectedDay.isOff ? "Day off" : now < startToday ? "Upcoming" : now <= endToday ? "In progress" : "Completed";
    const countdown = remainingMs > 0 ? `${Math.floor(remainingMs / 3600000)}h ${Math.floor((remainingMs % 3600000) / 60000)}m left` : shiftStatus === "In progress" ? "Shift ending" : shiftStatus;
    const moveWeek = (amount: number) => {
      const next = new Date(weekStart);
      next.setDate(next.getDate() + amount * 7);
      const nextWeek = makeWeek(next);
      setPlannerWeek((current) => {
        const existing = new Map(current.map((day) => [day.date, day]));
        const weekdayPattern = new Map<number, ShiftDay>(current.map((day) => [dateFromKey(day.date).getDay(), day] as [number, ShiftDay]));
        return nextWeek.map((day) => {
          const exact = existing.get(day.date);
          if (exact) return exact;
          const pattern = weekdayPattern.get(dateFromKey(day.date).getDay());
          return pattern ? { ...pattern, date: day.date, breaks: pattern.breaks.map((item, index) => ({ ...item, id: Date.now() + index })) } : day;
        });
      });
      setPlannerDate(localDateKey(next));
    };
    const updateSelectedDay = (patch: Partial<ShiftDay>) => {
      if (!selectedDay) return;
      if (patch.isOff === true && !selectedDay.isOff) {
        const offCount = plannerWeek.filter((day) => day.isOff).length;
        if (offCount >= 2) { setToastMessage("Two weekly offs are already selected. Unselect one before choosing another day."); window.setTimeout(() => setToastMessage(""), 2600); return; }
      }
      setPlannerWeek((current) => current.map((day) => day.date === plannerDate ? { ...day, ...patch } : day));
    };
    const addPlannerTask = () => {
      if (!taskDraft.trim()) return;
      setPlannerTasks((current) => [...current, { id: Date.now(), date: plannerDate, title: taskDraft.trim(), priority: taskPriority, done: false }]);
      setTaskDraft("");
    };
    const toggleTask = (id: number) => setPlannerTasks((current) => current.map((task) => task.id === id ? { ...task, done: !task.done } : task));
    const deleteTask = (id: number) => setPlannerTasks((current) => current.filter((task) => task.id !== id));
    const addBreak = () => updateSelectedDay({ breaks: [...(selectedDay?.breaks ?? []), { id: Date.now(), label: "Break", start: "15:00", end: "15:15", kind: "break" }] });
    const addNpt = () => updateSelectedDay({ breaks: [...(selectedDay?.breaks ?? []), { id: Date.now(), label: "NPT", start: "16:00", end: "16:15", kind: "npt" }] });
    const updateBreak = (id: number, patch: Partial<ShiftDay["breaks"][number]>) => updateSelectedDay({ breaks: (selectedDay?.breaks ?? []).map((item) => item.id === id ? { ...item, ...patch } : item) });
    const removeBreak = (id: number) => updateSelectedDay({ breaks: (selectedDay?.breaks ?? []).filter((item) => item.id !== id) });

    return (
      <section className="shift-planner">
        <div className="planner-heading">
          <div><div className="section-kicker">YOUR WORK RHYTHM</div><h2>Shift Planner</h2><p>Plan rotating shifts, breaks and daily priorities in one place.</p></div>
          <button className="planner-today-button" onClick={() => setPlannerDate(localDateKey(new Date()))}>Today</button>
        </div>
        <div className="planner-summary-grid">
          <div className="planner-summary-card"><span><CalendarCheck size={16}/> THIS WEEK</span><strong>{plannerWeek.filter((day) => !day.isOff).length} <small>working days</small></strong><p>{weekStart.toLocaleDateString("en-IN", { day: "numeric", month: "short" })} – {weekEnd.toLocaleDateString("en-IN", { day: "numeric", month: "short" })}</p></div>
          <div className="planner-summary-card planner-shift-breakdown"><span><Timer size={16}/> SELECTED SHIFT · {shiftStatus}</span><strong>{selectedDay?.isOff ? "Day off" : formatDuration(totalShiftMinutes)}</strong><div className="planner-breakdown-grid"><div><b>{formatDuration(productionMinutes)}</b><small>Production / login</small></div><div><b>{formatDuration(breakMinutes)}</b><small>Breaks</small></div><div><b>{formatDuration(freeMinutes)}</b><small>NPT / free time</small></div></div><p>{selectedDay && !selectedDay.isOff ? countdown : "No shift scheduled"}</p></div>
          <div className="planner-summary-card planner-sa-card"><span><CheckCircle2 size={16}/> SCHEDULE ADHERENCE · SA</span><strong>{selectedDay?.isOff ? "—" : `${saPercent.toFixed(1)}%`}</strong><div className="planner-sa-track"><i style={{ width: `${selectedDay?.isOff ? 0 : saPercent}%` }}/></div><p>Production + NPT ÷ actual login hours. NPT is included in SA.</p></div>
          <div className="planner-summary-card"><span><CheckCircle2 size={16}/> DAILY TASKS</span><strong>{completedTasks}<small> / {selectedTasks.length} done</small></strong><p>{selectedTasks.length ? `${Math.round(completedTasks / selectedTasks.length * 100)}% completed` : "No tasks added yet"}</p></div>
        </div>
        <div className="planner-weekbar"><div><h3>Weekly roster</h3><p>Choose any two days of the week as your weekly offs. ({plannerWeek.filter((day) => day.isOff).length}/2 selected)</p></div><div className="planner-week-controls"><button aria-label="Previous week" onClick={() => moveWeek(-1)}><ChevronLeft size={17}/></button><strong>{weekStart.toLocaleDateString("en-IN", { month: "short", day: "numeric" })} – {weekEnd.toLocaleDateString("en-IN", { month: "short", day: "numeric", year: "numeric" })}</strong><button aria-label="Next week" onClick={() => moveWeek(1)}><ChevronRight size={17}/></button></div></div>
        <div className="planner-week-grid">{plannerWeek.map((day) => { const date = dateFromKey(day.date); const isSelected = day.date === plannerDate; return <button key={day.date} className={`planner-day ${isSelected ? "selected" : ""} ${day.isOff ? "day-off" : ""}`} onClick={() => setPlannerDate(day.date)}><span>{date.toLocaleDateString("en-IN", { weekday: "short" })}</span><strong>{date.getDate()}</strong><small>{day.isOff ? "Day off" : `${day.start} – ${day.end}`}</small><i/></button>; })}</div>
        <div className="planner-main-grid">
          <div className="planner-panel">
            <div className="planner-panel-heading"><div><h3>{selectedDay ? dateFromKey(selectedDay.date).toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long" }) : "Shift details"}</h3><p>Configure the selected day's working hours.</p></div><label className={`planner-off-toggle ${!selectedDay?.isOff && plannerWeek.filter((day) => day.isOff).length >= 2 ? "limit-reached" : ""}`}><input type="checkbox" checked={selectedDay?.isOff ?? false} disabled={!selectedDay?.isOff && plannerWeek.filter((day) => day.isOff).length >= 2} onChange={(event) => updateSelectedDay({ isOff: event.target.checked })}/> Day off</label></div>
            {selectedDay && <div className={`planner-shift-fields ${selectedDay.isOff ? "is-off" : ""}`}><label>Shift starts<input type="text" inputMode="numeric" placeholder="HH:MM" maxLength={5} pattern="([01]?[0-9]|2[0-3]):[0-5][0-9]" value={selectedDay.start} disabled={selectedDay.isOff} onChange={(event) => updateSelectedDay({ start: event.target.value.replace(/[^0-9:]/g, "").slice(0, 5) })}/></label><label>Shift ends<input type="text" inputMode="numeric" placeholder="HH:MM" maxLength={5} pattern="([01]?[0-9]|2[0-3]):[0-5][0-9]" value={selectedDay.end} disabled={selectedDay.isOff} onChange={(event) => updateSelectedDay({ end: event.target.value.replace(/[^0-9:]/g, "").slice(0, 5) })}/></label><div className="planner-duration"><Clock3 size={17}/><strong>{selectedDay.isOff ? "Rest day" : `${shiftDuration.toFixed(1)} hours`}</strong><span>planned duration</span></div><label className="planner-login-hours-field">Actual login hours<input type="number" min="0" max="24" step="0.25" placeholder={(plannedLoginMinutes / 60).toFixed(2)} value={selectedDay.actualLoginHours ?? (plannedLoginMinutes / 60).toFixed(2)} disabled={selectedDay.isOff} onChange={(event) => updateSelectedDay({ actualLoginHours: Math.max(0, Math.min(24, Number(event.target.value) || 0)) })}/><small>Used as the SA denominator. Production and NPT count toward adherence.</small></label></div>}
          </div>
          <div className="planner-panel planner-tasks-panel">
            <div className="planner-panel-heading"><div><h3>Daily priorities</h3><p>Keep track of what needs to get done.</p></div><span className="planner-task-count">{completedTasks}/{selectedTasks.length}</span></div>
            <form className="planner-add-task" onSubmit={(event) => { event.preventDefault(); addPlannerTask(); }}><input value={taskDraft} onChange={(event) => setTaskDraft(event.target.value)} placeholder="Add a task for this day..."/><select value={taskPriority} onChange={(event) => setTaskPriority(event.target.value as "Low" | "Medium" | "High")}><option>Low</option><option>Medium</option><option>High</option></select><button type="submit" disabled={!taskDraft.trim()}><Plus size={16}/></button></form>
            <div className="planner-task-list">{selectedTasks.map((task) => <div className={`planner-task ${task.done ? "done" : ""}`} key={task.id}><button aria-label={task.done ? "Mark task incomplete" : "Complete task"} onClick={() => toggleTask(task.id)}>{task.done ? <CheckCircle2 size={19}/> : <Circle size={19}/>}</button><span>{task.title}<small className={`priority-${task.priority.toLowerCase()}`}>{task.priority} priority</small></span><button aria-label="Delete task" data-haptic="delete" onClick={() => deleteTask(task.id)}><Trash2 size={15}/></button></div>)}{selectedTasks.length === 0 && <div className="planner-empty planner-task-empty"><ClipboardList size={24}/><strong>Your day, your priorities.</strong><span>Add a task above to get started.</span></div>}</div>
            {selectedTasks.length > 0 && <div className="planner-progress"><div><span>Daily progress</span><strong>{Math.round(completedTasks / selectedTasks.length * 100)}%</strong></div><div className="planner-progress-track"><i style={{ width: `${completedTasks / selectedTasks.length * 100}%` }}/></div></div>}
          </div>
        </div>
        <p className="planner-storage-note"><Check size={14}/> Your roster and tasks are saved automatically in this browser.</p>
      </section>
    );
  }

  return (
    <main className={`${darkMode ? "app-shell dark-mode" : "app-shell"} ${sidebarCollapsed ? "sidebar-collapsed" : ""}`}>
      {sidebarOpen && (
        <button
          className="mobile-overlay"
          aria-label="Close navigation"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside className={`sidebar ${sidebarOpen ? "sidebar-open" : ""}`}>
        <div className="brand">
          <div className="brand-mark">
            <Command size={22} strokeWidth={2.5} />
          </div>

          <div>
            <div className="brand-name">ShiftPilot</div>
            <div className="brand-caption">YOUR WORKDAY, SIMPLIFIED</div>
          </div>

          <button
            className="mobile-close"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close sidebar"
          >
            <X size={19} />
          </button>
        </div>

        <div className="workspace-label">WORKSPACE</div>

        <nav className="navigation">
          {navigation.map((item) => {
            const Icon = item.icon;

            return (
              <button
                key={item.name}
                data-tooltip={item.name}
                onClick={() => openPage(item.name)}
                className={`nav-item ${
                  activePage === item.name ? "active" : ""
                }`}
              >
                <Icon size={19} />
                <span>{item.name}</span>
                {activePage === item.name && (
                  <span className="active-indicator" />
                )}
              </button>
            );
          })}
        </nav>

        <div className="sidebar-bottom">
          <button
            className={`nav-item settings-item ${
              activePage === "Settings" ? "active" : ""
            }`}
            data-tooltip="Settings"
            onClick={() => openPage("Settings")}
          >
            <Settings size={19} />
            <span>Settings</span>
          </button>

          <button
            className="nav-item support-item"
            data-tooltip="Support"
            type="button"
            onClick={() => { setSupportOpen(true); setUpiCopied(false); }}
            aria-haspopup="dialog"
            aria-expanded={supportOpen}
            aria-label="Support ShiftPilot"
            title="Support"
          >
            <Heart size={19} />
            <span>Support</span>
          </button>

          <div className="profile">
            <div className="avatar">{(colleagueAlias || "?").charAt(0).toUpperCase()}</div>
            <div className="profile-info">
              <strong>{colleagueAlias || "My Workspace"}</strong>
              <span>Colleague workspace</span>
            </div>

            <button
              className="theme-toggle"
              onClick={() => setDarkMode(!darkMode)}
              aria-label="Toggle dark mode"
              title="Toggle dark mode"
            >
              {darkMode ? <Sun size={17} /> : <Moon size={17} />}
            </button>
          </div>
        </div>
      </aside>

      <section className="main-area">
        <header className="topbar">
          <div className="topbar-left">
            <button
              className="mobile-menu"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open navigation"
            >
              <Menu size={22} />
            </button>
            <button
              className="desktop-sidebar-toggle"
              onClick={() => setSidebarCollapsed(value => !value)}
              aria-label={sidebarCollapsed ? "Expand navigation" : "Collapse navigation"}
              title={sidebarCollapsed ? "Show navigation" : "Hide navigation"}
            >
              <Menu size={19} />
            </button>

            <div className="breadcrumb">
              Workspace <span>/</span> <strong>{activePage}</strong>
            </div>
          </div>

          <div className="topbar-right">
            <div className="search-box">
              <Search size={17} />
              <input
                ref={searchInputRef}
                placeholder="Search this workspace..."
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key !== "Enter" || !search.trim()) return;
                  const match = navigation.find((item) => item.name.toLowerCase().includes(search.trim().toLowerCase()));
                  if (match) openPage(match.name);
                }}
                aria-label="Search workspace and press Enter to open a matching section"
              />
              <kbd>⌘ K</kbd>
            </div>

            <div className="notification-wrap">
              <button
                className={`notification-button ${notificationsOpen ? "is-open" : ""}`}
                aria-label="Notifications"
                aria-expanded={notificationsOpen}
                aria-haspopup="dialog"
                onClick={() => setNotificationsOpen((value) => !value)}
              >
                <Bell size={19} />
                {notificationItems.length > 0 && <span />}
              </button>
              {notificationsOpen && (
                <div className="notification-popover" role="dialog" aria-label="Workspace notifications">
                  <div className="notification-popover-heading">
                    <div><strong>Notifications</strong><small>{notificationItems.length ? `${notificationItems.length} items need your attention` : "You're all caught up"}</small></div>
                    <button type="button" onClick={() => setNotificationsOpen(false)} aria-label="Close notifications"><X size={16}/></button>
                  </div>
                  {notificationItems.length ? (
                    <div className="notification-list">
                      {notificationItems.map((item) => {
                        const Icon = item.icon;
                        return <div className="notification-item" key={item.id}><span className="notification-item-icon"><Icon size={16}/></span><button type="button" className="notification-item-main" onClick={() => openPage(item.action)}><strong>{item.title}</strong><small>{item.detail}</small></button><button type="button" className="notification-dismiss" aria-label={`Dismiss ${item.title}`} onClick={() => setDismissedNotifications((current) => [...current, item.id])}><X size={14}/></button></div>;
                      })}
                    </div>
                  ) : <div className="notification-empty"><CheckCircle2 size={24}/><strong>All caught up</strong><span>New reminders from your workspace will appear here.</span></div>}
                  {notificationItems.length > 0 && <button type="button" className="notification-clear" onClick={() => setDismissedNotifications((current) => [...new Set([...current, ...notificationItems.map((item) => item.id)])])}>Clear all notifications</button>}
                </div>
              )}
            </div>

            <div className="avatar-menu-wrap" ref={avatarMenuRef}>
              <button
                className={`top-avatar avatar-trigger ${avatarMenuOpen ? "is-open" : ""}`}
                type="button"
                aria-label={`Open profile menu for ${colleagueAlias || "colleague"}`}
                aria-haspopup="menu"
                aria-expanded={avatarMenuOpen}
                onClick={() => setAvatarMenuOpen(value => !value)}
              >
                {profilePhoto ? <img src={profilePhoto} alt="" /> : (colleagueAlias || "?").charAt(0).toUpperCase()}
              </button>
              {avatarMenuOpen && (
                <div className="avatar-popover" role="menu" aria-label="Profile menu">
                  <div className="avatar-popover-user">
                    <div className="avatar-popover-photo">
                      {profilePhoto ? <img src={profilePhoto} alt="" /> : (colleagueAlias || "?").charAt(0).toUpperCase()}
                    </div>
                    <div className="avatar-popover-identity">
                      <strong>{colleagueAlias || "My Workspace"}</strong>
                      <span>Colleague workspace</span>
                    </div>
                  </div>
                  <div className="avatar-popover-divider" />
                  <input
                    ref={profilePhotoInputRef}
                    className="avatar-photo-input"
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    onChange={event => {
                      const file = event.target.files?.[0];
                      if (!file) return;
                      if (file.size > 2 * 1024 * 1024) {
                        setToastMessage("Choose a profile photo smaller than 2 MB.");
                        event.target.value = "";
                        return;
                      }
                      const reader = new FileReader();
                      reader.onload = () => {
                        const result = typeof reader.result === "string" ? reader.result : "";
                        if (!result) return;
                        setProfilePhoto(result);
                        try { window.localStorage.setItem("shiftpilot-profile-photo-v1", result); }
                        catch { setToastMessage("Photo couldn't be saved in this browser."); }
                      };
                      reader.readAsDataURL(file);
                      event.target.value = "";
                    }}
                  />
                  <button className="avatar-menu-item" type="button" role="menuitem" onClick={() => profilePhotoInputRef.current?.click()}>
                    <Camera size={16}/><span>{profilePhoto ? "Change profile photo" : "Add profile photo"}</span>
                  </button>
                  {profilePhoto && (
                    <button className="avatar-menu-item" type="button" role="menuitem" onClick={() => {
                      setProfilePhoto("");
                      try { window.localStorage.removeItem("shiftpilot-profile-photo-v1"); } catch {}
                    }}>
                      <X size={16}/><span>Remove photo</span>
                    </button>
                  )}
                  <button className="avatar-menu-item" type="button" role="menuitem" onClick={() => {
                    setProfileNameDraft(colleagueAlias);
                    setProfileEditOpen(value => !value);
                  }}>
                    <Pencil size={16}/><span>Edit display name</span>
                  </button>
                  {profileEditOpen && (
                    <form className="avatar-edit-form" onSubmit={event => {
                      event.preventDefault();
                      const clean = profileNameDraft.trim().replace(/\s+/g, " ").slice(0, 32);
                      if (!clean) return;
                      setColleagueAlias(clean);
                      try { window.sessionStorage.setItem("shiftpilot-colleague-alias-v1", clean); } catch {}
                      setProfileEditOpen(false);
                      setAvatarMenuOpen(false);
                    }}>
                      <input aria-label="Display name" maxLength={32} value={profileNameDraft} onChange={event => setProfileNameDraft(event.target.value)} autoFocus />
                      <button type="submit" disabled={!profileNameDraft.trim()}>Save</button>
                    </form>
                  )}
                  <button className="avatar-menu-item" type="button" role="menuitem" onClick={() => {
                    setDarkMode(value => !value);
                    setAvatarMenuOpen(false);
                  }}>
                    {darkMode ? <Sun size={16}/> : <Moon size={16}/>}<span>{darkMode ? "Switch to light mode" : "Switch to dark mode"}</span>
                  </button>
                  <button className="avatar-menu-item" type="button" role="menuitem" onClick={() => {
                    setActivePage("Settings");
                    setAvatarMenuOpen(false);
                  }}>
                    <Settings size={16}/><span>Settings</span>
                  </button>
                  <div className="avatar-popover-divider" />
                  <button className="avatar-menu-item avatar-menu-signout" type="button" role="menuitem" onClick={() => {
                    try { window.sessionStorage.removeItem("shiftpilot-colleague-alias-v1"); } catch {}
                    setColleagueAlias("");
                    setAliasDraft("");
                    setAvatarMenuOpen(false);
                    setAliasGateOpen(true);
                  }}>
                    <LogOut size={16}/><span>Change workspace identity</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        <div className="content">
          {activePage === "Email Studio" ? (
            renderEmailStudio()
          ) : activePage === "Quick Tools" ? (
            renderQuickTools()
          ) : activePage === "Chat Library" ? (
            renderChatLibrary()
          ) : activePage === "Shift Planner" ? (
            renderShiftPlanner()
          ) : activePage === "Knowledge Hub" ? (
            renderKnowledgeHub()
          ) : activePage === "AI Assistant" ? (
            renderAIAssistant()
          ) : activePage === "Settings" ? (
            renderSettings()
          ) : activePage === "Overview" ? (
            <div className="overview-redesign">
              <section className="overview-intro">
                <div className="overview-intro-copy">
                  <div className="overview-kicker"><span className="overview-live-dot" /> YOUR WORKSPACE</div>
                  <h1>A better workday<br /><span>starts here.</span></h1>
                  <p>Everything you need to stay focused, organised and one step ahead.</p>
                  <div className="overview-intro-actions">
                    <button type="button" className="overview-primary-action" onClick={() => openPage("Shift Planner")}>Plan your day <ArrowUpRight size={16}/></button>
                    <button type="button" className="overview-text-action" onClick={() => openPage("AI Assistant")}>Open AI assistant <ChevronRight size={15}/></button>
                  </div>
                </div>
                <div className="overview-date-chip">
                  <span className="overview-date-icon"><CalendarDays size={18}/></span>
                  <span><small>TODAY</small><strong>{today || "Your day, at a glance"}</strong></span>
                </div>
                <div className="overview-orbit orbit-a"/><div className="overview-orbit orbit-b"/>
                <div className="overview-spark"><Zap size={25}/></div>
              </section>

              <section className="overview-metrics" aria-label="Today's summary">
                <button type="button" className="overview-metric" onClick={() => openPage("Shift Planner")}>
                  <span className="overview-metric-icon metric-indigo"><Clock3 size={19}/></span>
                  <span className="overview-metric-copy"><small>YOUR SHIFT</small><strong>{!todayPlan ? "Not set up" : todayPlan.isOff ? "Day off" : `${todayPlan.start} – ${todayPlan.end}`}</strong><em>{todayPlan?.isOff ? "Enjoy your time off" : todayPlan ? "Today's schedule" : "Add your working hours"}</em></span>
                  <ArrowUpRight size={16} className="overview-metric-arrow"/>
                </button>
                <button type="button" className="overview-metric" onClick={() => openPage("Shift Planner")}>
                  <span className="overview-metric-icon metric-mint"><CheckCircle2 size={19}/></span>
                  <span className="overview-metric-copy"><small>TASKS TO DO</small><strong>{todayOpenTasks.length}</strong><em>{todayOpenTasks.length ? "Keep your priorities moving" : "You're all caught up"}</em></span>
                  <ArrowUpRight size={16} className="overview-metric-arrow"/>
                </button>
                <button type="button" className="overview-metric" onClick={() => openPage("AI Assistant")}>
                  <span className="overview-metric-icon metric-peach"><Sparkles size={19}/></span>
                  <span className="overview-metric-copy"><small>AI WORKSPACE</small><strong>{aiConversations.length} chats</strong><em>Ideas, writing and clarity</em></span>
                  <ArrowUpRight size={16} className="overview-metric-arrow"/>
                </button>
              </section>

              <section className="overview-tools-section">
                <div className="overview-section-head">
                  <div><span className="section-kicker">MADE FOR YOUR WORKFLOW</span><h2>Your everyday tools</h2><p>Jump back into what you need, without the extra steps.</p></div>
                  <span className="overview-tool-count">{filteredTools.length} TOOLS</span>
                </div>
                <div className="overview-tool-grid">
                  {filteredTools.map((tool) => {
                    const Icon = tool.icon;
                    return <button type="button" className="overview-tool-card" key={tool.title} onClick={() => openPage(tool.title)}>
                      <span className={`overview-tool-icon ${tool.color}`}><Icon size={21}/></span>
                      <span className="overview-tool-arrow"><ArrowUpRight size={17}/></span>
                      <strong>{tool.title}</strong><small>{tool.description}</small>
                      <span className="overview-tool-link">{tool.label}<ChevronRight size={14}/></span>
                    </button>;
                  })}
                </div>
                {filteredTools.length === 0 && <div className="empty-state">No tools found. Try another search.</div>}
              </section>

              <section className="overview-lower-grid">
                <div className="overview-focus-card">
                  <div className="overview-focus-heading">
                    <div><span className="section-kicker">A SMALL PLAN, A BIG DIFFERENCE</span><h2>Daily focus</h2><p>Three simple steps to set yourself up for success.</p></div>
                    <span className="overview-focus-symbol"><Target size={20}/></span>
                  </div>
                  <div className="overview-progress-row"><span>{focusDone.filter(Boolean).length} of 3 completed</span><strong>{Math.round((focusDone.filter(Boolean).length / 3) * 100)}%</strong></div>
                  <div className="overview-progress-track"><span style={{ width: `${(focusDone.filter(Boolean).length / 3) * 100}%` }}/></div>
                  <div className="overview-focus-list">
                    {focusItems.map((item, index) => {
                      const Icon = item.icon;
                      return <div className={`overview-focus-item ${focusDone[index] ? "is-complete" : ""}`} key={item.title}>
                        <button type="button" className="overview-focus-check" aria-label={`${focusDone[index] ? "Mark incomplete" : "Complete"}: ${item.title}`} aria-pressed={focusDone[index]} onClick={() => setFocusDone((current) => current.map((done, i) => i === index ? !done : done))}>{focusDone[index] ? <Check size={15}/> : <span/>}</button>
                        <span className="overview-focus-item-icon"><Icon size={17}/></span>
                        <span className="overview-focus-item-copy"><strong>{item.title}</strong><small>{item.description}</small></span>
                        <button type="button" className="overview-focus-open" aria-label={`Open ${index === 0 ? "Shift Planner" : index === 1 ? "Chat Library" : "Quick Tools"}`} onClick={() => openPage(index === 0 ? "Shift Planner" : index === 1 ? "Chat Library" : "Quick Tools")}><ChevronRight size={17}/></button>
                      </div>;
                    })}
                  </div>
                </div>

                <div className="overview-quote-card">
                  <span className="overview-quote-mark">“</span>
                  <span className="section-kicker">A THOUGHT TO TAKE WITH YOU</span>
                  <h2>Make room for<br/><span>meaningful work.</span></h2>
                  <p>Progress isn't about doing everything. It's about making the next thing count.</p>
                  <div className="overview-quote-footer"><span/> THE SHIFTPILOT MINDSET</div>
                  <Sparkles className="overview-quote-spark" size={62}/>
                </div>
              </section>
            </div>
          ) : (
            <section className="placeholder-page">
              <div className="placeholder-icon">
                <Sparkles size={28} />
              </div>
              <div className="section-kicker">COMING NEXT</div>
              <h2>{activePage}</h2>
              <p>{activeDescription[activePage]}</p>
              <button
                className="add-template-button"
                onClick={() => openPage("Overview")}
              >
                Back to overview
                <ArrowUpRight size={16} />
              </button>
            </section>
          )}

          <footer className="footer">
            <span>© ShiftPilot</span>
            <span>Built for better workdays.</span>
            <span className="footer-version">VERSION 0.2.0</span>
          </footer>
        </div>
      </section>


      {supportOpen && (
        <div className="support-overlay" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setSupportOpen(false); }}>
          <section className="support-modal" role="dialog" aria-modal="true" aria-labelledby="support-title">
            <button className="support-close" type="button" onClick={() => setSupportOpen(false)} aria-label="Close support window"><X size={18}/></button>
            <div className="support-orbit support-orbit-one"/><div className="support-orbit support-orbit-two"/>
            <div className="support-kicker"><span><Heart size={15}/></span> SUPPORT THE BUILD</div>
            <h2 id="support-title">Help make better workdays possible.</h2>
            <p className="support-intro">ShiftPilot is being built with care for the people behind every customer conversation. If it makes your day a little easier, you can support its continued development.</p>
            <div className="support-content">
              <div className="support-qr-panel">
                <div className="support-qr-frame">
                  <img src={`https://api.qrserver.com/v1/create-qr-code/?size=260x260&margin=10&data=${encodeURIComponent("upi://pay?pa=my.youtube@ptaxis&pn=Suraj%20Belwal&cu=INR")}`} alt="UPI payment QR code for Suraj Belwal" />
                </div>
                <span className="support-scan-label">SCAN WITH ANY UPI APP</span>
              </div>
              <div className="support-details">
                <span className="support-label">CONTRIBUTION TO</span>
                <strong className="support-recipient">Suraj Belwal</strong>
                <span className="support-label support-upi-label">UPI ID</span>
                <div className="support-upi-value"><span>my.youtube@ptaxis</span><button type="button" onClick={async () => { try { await navigator.clipboard.writeText("my.youtube@ptaxis"); setUpiCopied(true); window.setTimeout(() => setUpiCopied(false), 1800); } catch { setUpiCopied(false); } }} aria-label="Copy UPI ID">{upiCopied ? <Check size={16}/> : <Copy size={16}/>}</button></div>
                <a className="support-pay-button" href="upi://pay?pa=my.youtube@ptaxis&pn=Suraj%20Belwal&cu=INR">Open UPI app <ArrowUpRight size={16}/></a>
                <p className="support-voluntary">Every contribution is completely voluntary. Any amount is appreciated.</p>
              </div>
            </div>
            <div className="support-trust-note"><CircleHelp size={14}/> Before confirming, verify the recipient name <strong>Suraj Belwal</strong> in your UPI app.</div>
            <p className="support-thanks">Thank you for being part of the journey. <span>♥</span></p>
          </section>
        </div>
      )}

      {aliasGateOpen && (
        <div className="alias-gate" role="dialog" aria-modal="true" aria-labelledby="alias-gate-title">
          <div className="alias-gate-card">
            <div className="alias-gate-brand"><span className="alias-gate-mark"><Command size={22} strokeWidth={2.5}/></span><span>SHIFTPILOT <small>COLLEAGUE WORKSPACE</small></span></div>
            <div className="alias-gate-icon"><Sparkles size={24}/></div>
            <p className="alias-gate-eyebrow">WELCOME ABOARD</p>
            <h1 id="alias-gate-title">What should we call you?</h1>
            <p className="alias-gate-copy">Enter your alias to personalise your workspace for this visit.</p>
            <form className="alias-gate-form" onSubmit={(event) => { event.preventDefault(); submitColleagueAlias(); }}>
              <label htmlFor="colleague-alias">Your alias</label>
              <input ref={aliasInputRef} id="colleague-alias" type="text" autoComplete="nickname" maxLength={32} placeholder="e.g. Alex, Sam, Team Lead" value={aliasDraft} onChange={(event) => setAliasDraft(event.target.value)} required />
              <button type="submit" disabled={!aliasDraft.trim()}>Continue <ArrowUpRight size={17}/></button>
            </form>
            <p className="alias-gate-footnote"><CircleHelp size={13}/> This is a display alias, not a sign-in or access verification.</p>
          </div>
        </div>
      )}
    </main>
  );
}
