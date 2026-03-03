import { createElement, Globe, Server, Shield, Mail, Bell, BellRing, BellOff, Check, Zap, AlertTriangle, Sun, Moon, Plus, Search, Filter, Edit3, Trash2, Clock, RefreshCw, ChevronLeft, ChevronDown, X, Calendar, Banknote, User, Package, MoreVertical, History, Home, BarChart2, Settings, FileText, ArrowUpDown, Eye, HardDrive, Download, Upload, Palette, Info, Monitor, Send, MessageSquare, LogOut } from 'lucide';

/**
 * Creates an SVG Element for a requested Lucide icon
 * @param {import('lucide').Icon} iconDef - The lucide icon definition
 * @param {number} size - Icon size in px
 * @returns {SVGElement} - The SVG element
 */
export function icon(iconDef, size = 20) {
    if (!iconDef) return document.createTextNode('');
    const el = createElement(iconDef);
    el.setAttribute('width', size);
    el.setAttribute('height', size);
    el.classList.add('inline-block', 'shrink-0');
    return el;
}

export const icons = {
    globe: Globe,
    server: Server,
    shield: Shield,
    mail: Mail,
    bell: Bell,
    check: Check,
    zap: Zap,
    alert: AlertTriangle,
    sun: Sun,
    moon: Moon,
    plus: Plus,
    search: Search,
    filter: Filter,
    edit: Edit3,
    trash: Trash2,
    clock: Clock,
    refresh: RefreshCw,
    chevronLeft: ChevronLeft,
    chevronDown: ChevronDown,
    x: X,
    calendar: Calendar,
    dollar: Banknote,
    user: User,
    logOut: LogOut,
    package: Package,
    moreVertical: MoreVertical,
    history: History,
    home: Home,
    chart: BarChart2,
    settings: Settings,
    file: FileText,
    sort: ArrowUpDown,
    eye: Eye,
    hardDrive: HardDrive,
    download: Download,
    upload: Upload,
    palette: Palette,
    info: Info,
    monitor: Monitor,
    bellRing: BellRing,
    bellOff: BellOff,
    send: Send,
    messageSquare: MessageSquare,
};

/**
 * Map service types to their icons
 */
export const typeIcons = {
    domain: Globe,
    hosting: Server,
    ssl: Shield,
    email: Mail,
    storage: HardDrive,
    other: Package,
};
