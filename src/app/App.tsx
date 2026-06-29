import { useState } from "react";
import {
  Users,
  CreditCard,
  Dumbbell,
  BookOpen,
  Waves,
  Store,
  TreePine,
  Building2,
  CheckCircle,
  XCircle,
  Clock,
  ChevronRight,
  LogOut,
  Menu,
  X,
  Plus,
  Trash2,
  Eye,
  Shield,
  AlertCircle,
} from "lucide-react";

// ─── Types ────────────────────────────────────────────────────────────────────

type Page =
  | "home"
  | "membership"
  | "facilities"
  | "venues"
  | "admin"
  | "my-subscriptions"
  | "my-bookings";

type MembershipStatus = "pending" | "approved" | "rejected" | "cancelled";
type SubscriptionPlan = "monthly" | "quarterly" | "half-yearly" | "yearly";
type FacilityType = "gymnasium" | "library" | "swimming";
type VenueType = "stall" | "garden" | "hall";
type RenterType = "employee" | "third-party";
type BookingPurpose = "personal-event" | "shop-setup";

interface Dependent {
  id: string;
  name: string;
  relation: string;
  dob: string;
}

interface MembershipApplication {
  id: string;
  employeeId: string;
  employeeName: string;
  department: string;
  designation: string;
  phone: string;
  email: string;
  dependents: Dependent[];
  status: MembershipStatus;
  appliedDate: string;
  approvedDate?: string;
  cardNumber?: string;
}

interface Subscription {
  id: string;
  memberName: string;
  memberType: "employee" | "dependent";
  employeeId: string;
  facility: FacilityType;
  plan: SubscriptionPlan;
  startDate: string;
  endDate: string;
  active: boolean;
}

interface VenueBooking {
  id: string;
  renterName: string;
  renterType: RenterType;
  employeeId?: string;
  phone: string;
  email: string;
  venue: VenueType;
  purpose: BookingPurpose;
  eventDate: string;
  duration: string;
  programDetails: string;
  status: "pending" | "confirmed" | "rejected";
  appliedDate: string;
}

// ─── Seed Data ────────────────────────────────────────────────────────────────

const seedMemberships: MembershipApplication[] = [
  {
    id: "M001",
    employeeId: "NFL-1042",
    employeeName: "Rajesh Kumar Sharma",
    department: "Production",
    designation: "Senior Engineer",
    phone: "9876543210",
    email: "rajesh.sharma@nfl.co.in",
    dependents: [
      { id: "D1", name: "Sunita Sharma", relation: "Spouse", dob: "1982-05-14" },
      { id: "D2", name: "Aryan Sharma", relation: "Son", dob: "2010-08-22" },
    ],
    status: "pending",
    appliedDate: "2026-06-10",
  },
  {
    id: "M002",
    employeeId: "NFL-0887",
    employeeName: "Priya Nair",
    department: "HR",
    designation: "HR Manager",
    phone: "9845678901",
    email: "priya.nair@nfl.co.in",
    dependents: [
      { id: "D3", name: "Vinod Nair", relation: "Spouse", dob: "1979-11-03" },
    ],
    status: "approved",
    appliedDate: "2026-05-22",
    approvedDate: "2026-05-28",
    cardNumber: "VKC-2026-0887",
  },
  {
    id: "M003",
    employeeId: "NFL-1155",
    employeeName: "Arun Mehta",
    department: "Finance",
    designation: "Accounts Officer",
    phone: "9712345678",
    email: "arun.mehta@nfl.co.in",
    dependents: [],
    status: "approved",
    appliedDate: "2026-04-15",
    approvedDate: "2026-04-20",
    cardNumber: "VKC-2026-1155",
  },
];

const seedSubscriptions: Subscription[] = [
  {
    id: "S001",
    memberName: "Priya Nair",
    memberType: "employee",
    employeeId: "NFL-0887",
    facility: "gymnasium",
    plan: "quarterly",
    startDate: "2026-06-01",
    endDate: "2026-08-31",
    active: true,
  },
  {
    id: "S002",
    memberName: "Vinod Nair",
    memberType: "dependent",
    employeeId: "NFL-0887",
    facility: "swimming",
    plan: "monthly",
    startDate: "2026-06-01",
    endDate: "2026-06-30",
    active: true,
  },
  {
    id: "S003",
    memberName: "Arun Mehta",
    memberType: "employee",
    employeeId: "NFL-1155",
    facility: "library",
    plan: "yearly",
    startDate: "2026-01-01",
    endDate: "2026-12-31",
    active: true,
  },
];

const seedBookings: VenueBooking[] = [
  {
    id: "B001",
    renterName: "Suresh Traders",
    renterType: "third-party",
    phone: "9900112233",
    email: "suresh@traders.com",
    venue: "stall",
    purpose: "shop-setup",
    eventDate: "2026-07-01",
    duration: "6 months",
    programDetails: "Grocery and provisions shop in Stall No. 3",
    status: "pending",
    appliedDate: "2026-06-20",
  },
  {
    id: "B002",
    renterName: "Arun Mehta",
    renterType: "employee",
    employeeId: "NFL-1155",
    phone: "9712345678",
    email: "arun.mehta@nfl.co.in",
    venue: "hall",
    purpose: "personal-event",
    eventDate: "2026-07-15",
    duration: "1 day",
    programDetails: "Son's birthday celebration — approx. 80 guests",
    status: "confirmed",
    appliedDate: "2026-06-18",
  },
];

// ─── Plan pricing ─────────────────────────────────────────────────────────────

const planPrices: Record<FacilityType, Record<SubscriptionPlan, number>> = {
  gymnasium: { monthly: 500, quarterly: 1350, "half-yearly": 2500, yearly: 4800 },
  library: { monthly: 200, quarterly: 540, "half-yearly": 1000, yearly: 1800 },
  swimming: { monthly: 600, quarterly: 1620, "half-yearly": 3000, yearly: 5760 },
};

const venueRates: Record<VenueType, { day: number; shopSetup?: number }> = {
  stall: { day: 2000, shopSetup: 8000 },
  garden: { day: 5000 },
  hall: { day: 8000 },
};

// ─── Helpers ──────────────────────────────────────────────────────────────────

const statusBadge = (status: string) => {
  const map: Record<string, string> = {
    pending: "bg-amber-100 text-amber-800 border border-amber-300",
    approved: "bg-emerald-100 text-emerald-800 border border-emerald-300",
    confirmed: "bg-emerald-100 text-emerald-800 border border-emerald-300",
    rejected: "bg-red-100 text-red-800 border border-red-300",
    cancelled: "bg-gray-100 text-gray-600 border border-gray-300",
    active: "bg-blue-100 text-blue-800 border border-blue-300",
  };
  return `inline-flex items-center px-2.5 py-0.5 text-xs font-mono font-medium rounded ${map[status] || map.pending}`;
};

const facilityIcon = (f: FacilityType) => {
  if (f === "gymnasium") return <Dumbbell className="w-4 h-4" />;
  if (f === "library") return <BookOpen className="w-4 h-4" />;
  return <Waves className="w-4 h-4" />;
};

const venueIcon = (v: VenueType) => {
  if (v === "stall") return <Store className="w-4 h-4" />;
  if (v === "garden") return <TreePine className="w-4 h-4" />;
  return <Building2 className="w-4 h-4" />;
};

function genId(prefix: string) {
  return `${prefix}${Date.now().toString().slice(-6)}`;
}

// ─── Input component ──────────────────────────────────────────────────────────

function Field({
  label,
  required,
  children,
}: {
  label: string;
  required?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-xs font-mono font-medium text-muted-foreground uppercase tracking-wider">
        {label}
        {required && <span className="text-accent ml-1">*</span>}
      </label>
      {children}
    </div>
  );
}

const inputCls =
  "w-full px-3 py-2 bg-input-background border border-border rounded text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent transition-all";

const selectCls =
  "w-full px-3 py-2 bg-input-background border border-border rounded text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent transition-all appearance-none cursor-pointer";

// ─── Section Header ───────────────────────────────────────────────────────────

function SectionHeader({
  title,
  subtitle,
  badge,
}: {
  title: string;
  subtitle?: string;
  badge?: string;
}) {
  return (
    <div className="mb-8 pb-5 border-b border-border">
      <div className="flex items-start justify-between">
        <div>
          {badge && (
            <p className="text-xs font-mono font-medium text-accent uppercase tracking-widest mb-2">
              {badge}
            </p>
          )}
          <h1 className="text-2xl font-display font-bold text-foreground">{title}</h1>
          {subtitle && <p className="mt-1.5 text-sm text-muted-foreground max-w-xl">{subtitle}</p>}
        </div>
      </div>
    </div>
  );
}

// ─── HOME PAGE ────────────────────────────────────────────────────────────────

function HomePage({ setPage }: { setPage: (p: Page) => void }) {
  const stats = [
    { label: "Active Members", value: "247" },
    { label: "Facility Subscribers", value: "89" },
    { label: "Pending Requests", value: "12" },
    { label: "Venue Bookings (June)", value: "8" },
  ];

  const services = [
    {
      icon: <Users className="w-6 h-6" />,
      title: "Club Membership",
      desc: "Employee membership covering you and your dependents. Apply online and receive your physical membership card upon approval.",
      page: "membership" as Page,
      tag: "Employees Only",
    },
    {
      icon: <Dumbbell className="w-6 h-6" />,
      title: "Facility Subscriptions",
      desc: "Subscribe to the Gymnasium, Library, or Swimming Pool on monthly, quarterly, half-yearly, or yearly plans.",
      page: "facilities" as Page,
      tag: "Members & Dependents",
    },
    {
      icon: <Building2 className="w-6 h-6" />,
      title: "Venue & Stall Rental",
      desc: "Book the Garden, Banquet Hall, or Stalls for personal programmes. Stalls also available for third-party shop operators.",
      page: "venues" as Page,
      tag: "Open to All",
    },
  ];

  return (
    <div>
      {/* Hero banner */}
      <div className="relative rounded overflow-hidden mb-8 h-52 bg-primary">
        <img
          src="https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=1400&h=420&fit=crop&auto=format"
          alt="Recreation club facility"
          className="w-full h-full object-cover opacity-30"
        />
        <div className="absolute inset-0 flex flex-col justify-end p-8">
          <p className="text-xs font-mono font-medium text-accent uppercase tracking-widest mb-2">
            National Fertilizers Limited · Vijaypur
          </p>
          <h1 className="text-3xl font-display font-bold text-white leading-tight">
            Vinod Kendra Club
          </h1>
          <p className="text-sm text-white/70 mt-1 font-body">
            Member services portal — membership, facilities & venue management
          </p>
        </div>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-8">
        {stats.map((s) => (
          <div key={s.label} className="bg-card border border-border rounded p-4">
            <p className="text-2xl font-display font-bold text-foreground">{s.value}</p>
            <p className="text-xs font-mono text-muted-foreground mt-0.5">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Services grid */}
      <div className="grid md:grid-cols-3 gap-4">
        {services.map((svc) => (
          <button
            key={svc.title}
            onClick={() => setPage(svc.page)}
            className="text-left bg-card border border-border rounded p-6 hover:border-accent hover:shadow-md transition-all group"
          >
            <div className="w-10 h-10 bg-primary/10 rounded flex items-center justify-center text-primary mb-4 group-hover:bg-accent group-hover:text-white transition-all">
              {svc.icon}
            </div>
            <span className="inline-block text-xs font-mono font-medium text-accent bg-accent/10 px-2 py-0.5 rounded mb-3">
              {svc.tag}
            </span>
            <h3 className="text-base font-display font-semibold text-foreground mb-2">
              {svc.title}
            </h3>
            <p className="text-sm text-muted-foreground leading-relaxed">{svc.desc}</p>
            <div className="mt-4 flex items-center gap-1 text-xs font-mono font-medium text-accent">
              Access Portal <ChevronRight className="w-3 h-3" />
            </div>
          </button>
        ))}
      </div>

      {/* Notice */}
      <div className="mt-6 flex items-start gap-3 bg-amber-50 border border-amber-200 rounded p-4">
        <AlertCircle className="w-4 h-4 text-amber-600 mt-0.5 shrink-0" />
        <p className="text-sm text-amber-800 font-body">
          <strong>Notice:</strong> Membership applications are subject to admin verification. Please
          carry your employee ID during the membership card collection at the Club Office.
        </p>
      </div>
    </div>
  );
}

// ─── MEMBERSHIP PAGE ──────────────────────────────────────────────────────────

function MembershipPage({
  memberships,
  setMemberships,
}: {
  memberships: MembershipApplication[];
  setMemberships: React.Dispatch<React.SetStateAction<MembershipApplication[]>>;
}) {
  const [tab, setTab] = useState<"apply" | "status">("apply");
  const [dependents, setDependents] = useState<Dependent[]>([]);
  const [form, setForm] = useState({
    employeeId: "",
    employeeName: "",
    department: "",
    designation: "",
    phone: "",
    email: "",
  });
  const [submitted, setSubmitted] = useState(false);
  const [lookupId, setLookupId] = useState("");

  const departments = [
    "Production",
    "HR",
    "Finance",
    "Engineering",
    "Safety",
    "Maintenance",
    "Purchase",
    "Admin",
    "IT",
  ];

  const addDependent = () => {
    setDependents([
      ...dependents,
      { id: genId("D"), name: "", relation: "Spouse", dob: "" },
    ]);
  };

  const updateDependent = (id: string, key: keyof Dependent, val: string) => {
    setDependents(dependents.map((d) => (d.id === id ? { ...d, [key]: val } : d)));
  };

  const removeDependent = (id: string) => {
    setDependents(dependents.filter((d) => d.id !== id));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newApp: MembershipApplication = {
      id: genId("M"),
      ...form,
      dependents,
      status: "pending",
      appliedDate: new Date().toISOString().split("T")[0],
    };
    setMemberships([...memberships, newApp]);
    setSubmitted(true);
    setForm({ employeeId: "", employeeName: "", department: "", designation: "", phone: "", email: "" });
    setDependents([]);
  };

  const lookedUp = memberships.find(
    (m) =>
      m.employeeId.toLowerCase() === lookupId.toLowerCase() ||
      m.id.toLowerCase() === lookupId.toLowerCase()
  );

  const cancelMembership = (id: string) => {
    setMemberships(
      memberships.map((m) =>
        m.id === id ? { ...m, status: "cancelled" as MembershipStatus } : m
      )
    );
  };

  return (
    <div>
      <SectionHeader
        badge="Club Services"
        title="Club Membership"
        subtitle="Membership is available to NFL Vijaypur employees and their registered dependents. Fill the online form — your application will be reviewed by the Club Admin before your membership card is issued."
      />

      {/* Tabs */}
      <div className="flex gap-1 mb-6 bg-secondary rounded p-1 w-fit">
        {(["apply", "status"] as const).map((t) => (
          <button
            key={t}
            onClick={() => { setTab(t); setSubmitted(false); }}
            className={`px-4 py-2 text-sm font-mono font-medium rounded transition-all ${
              tab === t
                ? "bg-primary text-primary-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            {t === "apply" ? "Apply for Membership" : "Check Status"}
          </button>
        ))}
      </div>

      {tab === "apply" && (
        <>
          {submitted ? (
            <div className="bg-emerald-50 border border-emerald-200 rounded p-8 text-center">
              <CheckCircle className="w-12 h-12 text-emerald-500 mx-auto mb-3" />
              <h3 className="text-lg font-display font-semibold text-emerald-800 mb-1">
                Application Submitted Successfully
              </h3>
              <p className="text-sm text-emerald-700 font-body">
                Your membership application has been received. The Club Admin will review and notify
                you via your registered email. Please note your Application ID for tracking.
              </p>
              <button
                onClick={() => setSubmitted(false)}
                className="mt-4 px-4 py-2 bg-primary text-primary-foreground text-sm font-mono rounded hover:opacity-90 transition-opacity"
              >
                Submit Another Application
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="max-w-2xl space-y-6">
              {/* Employee details */}
              <div className="bg-card border border-border rounded p-6">
                <h3 className="text-sm font-mono font-semibold text-muted-foreground uppercase tracking-wider mb-5">
                  Employee Details
                </h3>
                <div className="grid grid-cols-2 gap-4">
                  <Field label="Employee ID" required>
                    <input
                      required
                      className={inputCls}
                      placeholder="NFL-XXXX"
                      value={form.employeeId}
                      onChange={(e) => setForm({ ...form, employeeId: e.target.value })}
                    />
                  </Field>
                  <Field label="Full Name" required>
                    <input
                      required
                      className={inputCls}
                      placeholder="As per service record"
                      value={form.employeeName}
                      onChange={(e) => setForm({ ...form, employeeName: e.target.value })}
                    />
                  </Field>
                  <Field label="Department" required>
                    <select
                      required
                      className={selectCls}
                      value={form.department}
                      onChange={(e) => setForm({ ...form, department: e.target.value })}
                    >
                      <option value="">Select department</option>
                      {departments.map((d) => (
                        <option key={d} value={d}>{d}</option>
                      ))}
                    </select>
                  </Field>
                  <Field label="Designation" required>
                    <input
                      required
                      className={inputCls}
                      placeholder="Current designation"
                      value={form.designation}
                      onChange={(e) => setForm({ ...form, designation: e.target.value })}
                    />
                  </Field>
                  <Field label="Mobile Number" required>
                    <input
                      required
                      type="tel"
                      className={inputCls}
                      placeholder="10-digit mobile"
                      value={form.phone}
                      onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    />
                  </Field>
                  <Field label="Official Email" required>
                    <input
                      required
                      type="email"
                      className={inputCls}
                      placeholder="name@nfl.co.in"
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                    />
                  </Field>
                </div>
              </div>

              {/* Dependents */}
              <div className="bg-card border border-border rounded p-6">
                <div className="flex items-center justify-between mb-5">
                  <h3 className="text-sm font-mono font-semibold text-muted-foreground uppercase tracking-wider">
                    Dependents
                  </h3>
                  <button
                    type="button"
                    onClick={addDependent}
                    className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-mono font-medium bg-accent text-white rounded hover:opacity-90 transition-opacity"
                  >
                    <Plus className="w-3.5 h-3.5" /> Add Dependent
                  </button>
                </div>
                {dependents.length === 0 ? (
                  <p className="text-sm text-muted-foreground text-center py-4">
                    No dependents added. Click "Add Dependent" to include family members.
                  </p>
                ) : (
                  <div className="space-y-4">
                    {dependents.map((dep, i) => (
                      <div
                        key={dep.id}
                        className="grid grid-cols-3 gap-3 p-4 bg-secondary rounded border border-border"
                      >
                        <div className="col-span-3 flex items-center justify-between">
                          <span className="text-xs font-mono text-muted-foreground">
                            Dependent #{i + 1}
                          </span>
                          <button
                            type="button"
                            onClick={() => removeDependent(dep.id)}
                            className="text-red-400 hover:text-red-600 transition-colors"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <Field label="Full Name">
                          <input
                            required
                            className={inputCls}
                            placeholder="Name"
                            value={dep.name}
                            onChange={(e) => updateDependent(dep.id, "name", e.target.value)}
                          />
                        </Field>
                        <Field label="Relation">
                          <select
                            className={selectCls}
                            value={dep.relation}
                            onChange={(e) => updateDependent(dep.id, "relation", e.target.value)}
                          >
                            {["Spouse", "Son", "Daughter", "Father", "Mother"].map((r) => (
                              <option key={r}>{r}</option>
                            ))}
                          </select>
                        </Field>
                        <Field label="Date of Birth">
                          <input
                            required
                            type="date"
                            className={inputCls}
                            value={dep.dob}
                            onChange={(e) => updateDependent(dep.id, "dob", e.target.value)}
                          />
                        </Field>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex items-center gap-3 text-xs text-muted-foreground bg-secondary border border-border rounded p-3">
                <AlertCircle className="w-4 h-4 shrink-0 text-accent" />
                <span>
                  By submitting, you certify that the information is accurate and that you are a
                  current NFL Vijaypur employee. False information may result in cancellation of
                  membership.
                </span>
              </div>

              <button
                type="submit"
                className="px-6 py-2.5 bg-primary text-primary-foreground text-sm font-mono font-semibold rounded hover:opacity-90 transition-opacity"
              >
                Submit Application
              </button>
            </form>
          )}
        </>
      )}

      {tab === "status" && (
        <div className="max-w-2xl">
          <div className="flex gap-3 mb-6">
            <input
              className={`${inputCls} flex-1`}
              placeholder="Enter Employee ID (e.g. NFL-1042) or Application ID"
              value={lookupId}
              onChange={(e) => setLookupId(e.target.value)}
            />
          </div>

          {lookupId && !lookedUp && (
            <div className="text-center py-12 text-muted-foreground">
              <Eye className="w-8 h-8 mx-auto mb-2 opacity-40" />
              <p className="text-sm font-body">No application found for "{lookupId}"</p>
            </div>
          )}

          {lookedUp && (
            <div className="bg-card border border-border rounded overflow-hidden">
              <div className="px-6 py-4 bg-primary/5 border-b border-border flex items-center justify-between">
                <div>
                  <p className="text-xs font-mono text-muted-foreground mb-0.5">
                    Application {lookedUp.id}
                  </p>
                  <p className="font-display font-semibold text-foreground">
                    {lookedUp.employeeName}
                  </p>
                </div>
                <span className={statusBadge(lookedUp.status)}>{lookedUp.status.toUpperCase()}</span>
              </div>
              <div className="p-6 grid grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-xs font-mono text-muted-foreground mb-0.5">Employee ID</p>
                  <p className="font-medium">{lookedUp.employeeId}</p>
                </div>
                <div>
                  <p className="text-xs font-mono text-muted-foreground mb-0.5">Department</p>
                  <p className="font-medium">{lookedUp.department}</p>
                </div>
                <div>
                  <p className="text-xs font-mono text-muted-foreground mb-0.5">Applied Date</p>
                  <p className="font-medium">{lookedUp.appliedDate}</p>
                </div>
                {lookedUp.cardNumber && (
                  <div>
                    <p className="text-xs font-mono text-muted-foreground mb-0.5">Card Number</p>
                    <p className="font-mono font-medium text-accent">{lookedUp.cardNumber}</p>
                  </div>
                )}
                {lookedUp.dependents.length > 0 && (
                  <div className="col-span-2">
                    <p className="text-xs font-mono text-muted-foreground mb-2">
                      Dependents ({lookedUp.dependents.length})
                    </p>
                    <div className="space-y-1.5">
                      {lookedUp.dependents.map((d) => (
                        <div
                          key={d.id}
                          className="flex items-center justify-between bg-secondary rounded px-3 py-2 text-xs"
                        >
                          <span className="font-medium">{d.name}</span>
                          <span className="font-mono text-muted-foreground">
                            {d.relation} · {d.dob}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
              {lookedUp.status === "approved" && (
                <div className="px-6 pb-5">
                  <button
                    onClick={() => cancelMembership(lookedUp.id)}
                    className="px-4 py-2 text-xs font-mono font-medium border border-red-300 text-red-600 rounded hover:bg-red-50 transition-colors"
                  >
                    Cancel Membership
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// ─── FACILITIES PAGE ──────────────────────────────────────────────────────────

function FacilitiesPage({
  subscriptions,
  setSubscriptions,
  memberships,
}: {
  subscriptions: Subscription[];
  setSubscriptions: React.Dispatch<React.SetStateAction<Subscription[]>>;
  memberships: MembershipApplication[];
}) {
  const [tab, setTab] = useState<"subscribe" | "active">("subscribe");
  const [submitted, setSubmitted] = useState(false);
  const [form, setForm] = useState({
    employeeId: "",
    memberName: "",
    memberType: "employee" as "employee" | "dependent",
    facility: "gymnasium" as FacilityType,
    plan: "monthly" as SubscriptionPlan,
    startDate: "",
  });

  const planDurations: Record<SubscriptionPlan, number> = {
    monthly: 1,
    quarterly: 3,
    "half-yearly": 6,
    yearly: 12,
  };

  const calcEndDate = (start: string, plan: SubscriptionPlan) => {
    if (!start) return "";
    const d = new Date(start);
    d.setMonth(d.getMonth() + planDurations[plan]);
    return d.toISOString().split("T")[0];
  };

  const price = planPrices[form.facility][form.plan];

  const verifiedMember = memberships.find(
    (m) =>
      m.employeeId.toLowerCase() === form.employeeId.toLowerCase() &&
      m.status === "approved"
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const endDate = calcEndDate(form.startDate, form.plan);
    const newSub: Subscription = {
      id: genId("S"),
      memberName: form.memberName,
      memberType: form.memberType,
      employeeId: form.employeeId,
      facility: form.facility,
      plan: form.plan,
      startDate: form.startDate,
      endDate,
      active: true,
    };
    setSubscriptions([...subscriptions, newSub]);
    setSubmitted(true);
    setForm({ employeeId: "", memberName: "", memberType: "employee", facility: "gymnasium", plan: "monthly", startDate: "" });
  };

  const facilities: { type: FacilityType; label: string; desc: string; img: string }[] = [
    {
      type: "gymnasium",
      label: "Gymnasium",
      desc: "Fully equipped with cardio, strength training, and group fitness equipment.",
      img: "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=400&h=200&fit=crop&auto=format",
    },
    {
      type: "library",
      label: "Library",
      desc: "Well-stocked reading room with books, journals, digital resources, and newspapers.",
      img: "https://images.unsplash.com/photo-1481627834876-b7833e8f5570?w=400&h=200&fit=crop&auto=format",
    },
    {
      type: "swimming",
      label: "Swimming Pool",
      desc: "25-metre heated pool with separate lanes for lap swimming and leisure.",
      img: "https://images.unsplash.com/photo-1576013551627-0cc20b96c2a7?w=400&h=200&fit=crop&auto=format",
    },
  ];

  return (
    <div>
      <SectionHeader
        badge="Club Facilities"
        title="Facility Subscriptions"
        subtitle="Subscribe to the Gymnasium, Library, or Swimming Pool. Subscriptions are per individual — an employee and each dependent must subscribe separately."
      />

      {/* Facility cards */}
      <div className="grid md:grid-cols-3 gap-4 mb-8">
        {facilities.map((f) => (
          <div key={f.type} className="bg-card border border-border rounded overflow-hidden">
            <img src={f.img} alt={f.label} className="w-full h-32 object-cover bg-muted" />
            <div className="p-4">
              <div className="flex items-center gap-2 mb-2">
                <span className="text-accent">{facilityIcon(f.type)}</span>
                <h4 className="font-display font-semibold text-sm">{f.label}</h4>
              </div>
              <p className="text-xs text-muted-foreground font-body leading-relaxed">{f.desc}</p>
              <div className="mt-3 grid grid-cols-2 gap-1 text-xs font-mono">
                {(["monthly", "quarterly", "half-yearly", "yearly"] as SubscriptionPlan[]).map((p) => (
                  <span key={p} className="bg-secondary rounded px-2 py-1 text-muted-foreground">
                    {p.charAt(0).toUpperCase() + p.slice(1)}: ₹{planPrices[f.type][p]}
                  </span>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div className="flex gap-1 mb-6 bg-secondary rounded p-1 w-fit">
        {(["subscribe", "active"] as const).map((t) => (
          <button
            key={t}
            onClick={() => { setTab(t); setSubmitted(false); }}
            className={`px-4 py-2 text-sm font-mono font-medium rounded transition-all ${
              tab === t
                ? "bg-primary text-primary-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            {t === "subscribe" ? "New Subscription" : "Active Subscriptions"}
          </button>
        ))}
      </div>

      {tab === "subscribe" && (
        <>
          {submitted ? (
            <div className="bg-emerald-50 border border-emerald-200 rounded p-8 text-center max-w-lg">
              <CheckCircle className="w-10 h-10 text-emerald-500 mx-auto mb-3" />
              <h3 className="text-base font-display font-semibold text-emerald-800 mb-1">
                Subscription Activated
              </h3>
              <p className="text-sm text-emerald-700 font-body">
                Your facility subscription has been recorded successfully.
              </p>
              <button
                onClick={() => setSubmitted(false)}
                className="mt-4 px-4 py-2 bg-primary text-primary-foreground text-sm font-mono rounded hover:opacity-90 transition-opacity"
              >
                Add Another Subscription
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="max-w-xl space-y-5">
              <div className="bg-card border border-border rounded p-6 space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <Field label="Employee ID" required>
                    <input
                      required
                      className={inputCls}
                      placeholder="NFL-XXXX"
                      value={form.employeeId}
                      onChange={(e) => setForm({ ...form, employeeId: e.target.value })}
                    />
                  </Field>
                  <Field label="Subscriber Type" required>
                    <select
                      className={selectCls}
                      value={form.memberType}
                      onChange={(e) =>
                        setForm({ ...form, memberType: e.target.value as "employee" | "dependent" })
                      }
                    >
                      <option value="employee">Employee</option>
                      <option value="dependent">Dependent</option>
                    </select>
                  </Field>
                  <div className="col-span-2">
                    <Field label="Subscriber Full Name" required>
                      <input
                        required
                        className={inputCls}
                        placeholder={
                          form.memberType === "employee"
                            ? "Employee name"
                            : "Dependent name as per membership"
                        }
                        value={form.memberName}
                        onChange={(e) => setForm({ ...form, memberName: e.target.value })}
                      />
                    </Field>
                  </div>
                  <Field label="Facility" required>
                    <select
                      className={selectCls}
                      value={form.facility}
                      onChange={(e) =>
                        setForm({ ...form, facility: e.target.value as FacilityType })
                      }
                    >
                      <option value="gymnasium">Gymnasium</option>
                      <option value="library">Library</option>
                      <option value="swimming">Swimming Pool</option>
                    </select>
                  </Field>
                  <Field label="Subscription Plan" required>
                    <select
                      className={selectCls}
                      value={form.plan}
                      onChange={(e) =>
                        setForm({ ...form, plan: e.target.value as SubscriptionPlan })
                      }
                    >
                      <option value="monthly">Monthly</option>
                      <option value="quarterly">Quarterly</option>
                      <option value="half-yearly">Half-Yearly</option>
                      <option value="yearly">Yearly</option>
                    </select>
                  </Field>
                  <div className="col-span-2">
                    <Field label="Start Date" required>
                      <input
                        required
                        type="date"
                        className={inputCls}
                        value={form.startDate}
                        onChange={(e) => setForm({ ...form, startDate: e.target.value })}
                      />
                    </Field>
                  </div>
                </div>

                {form.startDate && (
                  <div className="flex items-center justify-between bg-primary/5 border border-primary/20 rounded px-4 py-3 text-sm">
                    <span className="font-mono text-muted-foreground">
                      Valid: {form.startDate} → {calcEndDate(form.startDate, form.plan)}
                    </span>
                    <span className="font-display font-bold text-accent text-lg">₹{price}</span>
                  </div>
                )}

                {form.employeeId && !verifiedMember && (
                  <div className="flex items-center gap-2 text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded px-3 py-2">
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                    <span>
                      No approved membership found for this Employee ID. Ensure the employee has
                      an active membership before subscribing.
                    </span>
                  </div>
                )}
              </div>

              <button
                type="submit"
                className="px-6 py-2.5 bg-primary text-primary-foreground text-sm font-mono font-semibold rounded hover:opacity-90 transition-opacity"
              >
                Confirm Subscription — ₹{price}
              </button>
            </form>
          )}
        </>
      )}

      {tab === "active" && (
        <div className="space-y-3 max-w-2xl">
          {subscriptions.filter((s) => s.active).length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-12">
              No active subscriptions found.
            </p>
          ) : (
            subscriptions
              .filter((s) => s.active)
              .map((s) => (
                <div
                  key={s.id}
                  className="bg-card border border-border rounded flex items-center gap-4 p-4"
                >
                  <div className="w-9 h-9 bg-primary/10 rounded flex items-center justify-center text-primary shrink-0">
                    {facilityIcon(s.facility)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-display font-semibold text-sm text-foreground">
                      {s.memberName}
                    </p>
                    <p className="text-xs font-mono text-muted-foreground">
                      {s.employeeId} · {s.memberType} · {s.facility}
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-xs font-mono font-medium text-accent capitalize">
                      {s.plan}
                    </p>
                    <p className="text-xs font-mono text-muted-foreground">
                      {s.startDate} → {s.endDate}
                    </p>
                  </div>
                  <span className={statusBadge("active")}>ACTIVE</span>
                </div>
              ))
          )}
        </div>
      )}
    </div>
  );
}

// ─── VENUES PAGE ──────────────────────────────────────────────────────────────

function VenuesPage({
  bookings,
  setBookings,
}: {
  bookings: VenueBooking[];
  setBookings: React.Dispatch<React.SetStateAction<VenueBooking[]>>;
}) {
  const [tab, setTab] = useState<"book" | "status">("book");
  const [submitted, setSubmitted] = useState(false);
  const [lookupId, setLookupId] = useState("");
  const [form, setForm] = useState({
    renterName: "",
    renterType: "employee" as RenterType,
    employeeId: "",
    phone: "",
    email: "",
    venue: "hall" as VenueType,
    purpose: "personal-event" as BookingPurpose,
    eventDate: "",
    duration: "1 day",
    programDetails: "",
  });

  const venues: {
    type: VenueType;
    label: string;
    desc: string;
    capacity: string;
    img: string;
  }[] = [
    {
      type: "hall",
      label: "Banquet Hall",
      desc: "Air-conditioned banquet hall suitable for ceremonies, conferences, and cultural programmes.",
      capacity: "Up to 200 guests",
      img: "https://images.unsplash.com/photo-1519167758481-83f550bb49b3?w=400&h=200&fit=crop&auto=format",
    },
    {
      type: "garden",
      label: "Club Garden",
      desc: "Spacious landscaped garden ideal for outdoor events, garden parties, and exhibitions.",
      capacity: "Up to 300 guests",
      img: "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400&h=200&fit=crop&auto=format",
    },
    {
      type: "stall",
      label: "Commercial Stalls",
      desc: "4 commercial stalls available for daily rental (events) or longer-term shop operations.",
      capacity: "4 stalls available",
      img: "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=400&h=200&fit=crop&auto=format",
    },
  ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newBooking: VenueBooking = {
      id: genId("B"),
      ...form,
      status: "pending",
      appliedDate: new Date().toISOString().split("T")[0],
    };
    setBookings([...bookings, newBooking]);
    setSubmitted(true);
    setForm({
      renterName: "",
      renterType: "employee",
      employeeId: "",
      phone: "",
      email: "",
      venue: "hall",
      purpose: "personal-event",
      eventDate: "",
      duration: "1 day",
      programDetails: "",
    });
  };

  const lookedUpBookings = bookings.filter(
    (b) =>
      b.id.toLowerCase() === lookupId.toLowerCase() ||
      (b.employeeId && b.employeeId.toLowerCase() === lookupId.toLowerCase()) ||
      b.renterName.toLowerCase().includes(lookupId.toLowerCase())
  );

  const rate =
    form.purpose === "shop-setup" && form.venue === "stall"
      ? venueRates.stall.shopSetup
      : venueRates[form.venue].day;

  return (
    <div>
      <SectionHeader
        badge="Venue Services"
        title="Venue & Stall Rental"
        subtitle="Book the Banquet Hall, Club Garden, or Stalls for personal programmes. NFL employees and third parties may both apply. Stalls can also be rented on a long-term basis for commercial shop operations."
      />

      {/* Venue cards */}
      <div className="grid md:grid-cols-3 gap-4 mb-8">
        {venues.map((v) => (
          <div key={v.type} className="bg-card border border-border rounded overflow-hidden">
            <img src={v.img} alt={v.label} className="w-full h-32 object-cover bg-muted" />
            <div className="p-4">
              <div className="flex items-center gap-2 mb-1">
                <span className="text-accent">{venueIcon(v.type)}</span>
                <h4 className="font-display font-semibold text-sm">{v.label}</h4>
              </div>
              <p className="text-xs font-mono text-muted-foreground mb-2">{v.capacity}</p>
              <p className="text-xs text-muted-foreground font-body leading-relaxed">{v.desc}</p>
              <div className="mt-3 space-y-1 text-xs font-mono">
                <span className="block bg-secondary rounded px-2 py-1 text-muted-foreground">
                  Day Rate: ₹{venueRates[v.type].day.toLocaleString()}
                </span>
                {v.type === "stall" && venueRates.stall.shopSetup && (
                  <span className="block bg-secondary rounded px-2 py-1 text-muted-foreground">
                    Shop Setup (monthly): ₹{venueRates.stall.shopSetup.toLocaleString()}
                  </span>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div className="flex gap-1 mb-6 bg-secondary rounded p-1 w-fit">
        {(["book", "status"] as const).map((t) => (
          <button
            key={t}
            onClick={() => { setTab(t); setSubmitted(false); }}
            className={`px-4 py-2 text-sm font-mono font-medium rounded transition-all ${
              tab === t
                ? "bg-primary text-primary-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            {t === "book" ? "Book a Venue" : "Check Booking Status"}
          </button>
        ))}
      </div>

      {tab === "book" && (
        <>
          {submitted ? (
            <div className="bg-emerald-50 border border-emerald-200 rounded p-8 text-center max-w-lg">
              <CheckCircle className="w-10 h-10 text-emerald-500 mx-auto mb-3" />
              <h3 className="text-base font-display font-semibold text-emerald-800 mb-1">
                Booking Request Submitted
              </h3>
              <p className="text-sm text-emerald-700 font-body">
                Your venue booking request is under review. You will be notified via email upon
                confirmation. Please quote your Booking ID for follow-up.
              </p>
              <button
                onClick={() => setSubmitted(false)}
                className="mt-4 px-4 py-2 bg-primary text-primary-foreground text-sm font-mono rounded hover:opacity-90"
              >
                Submit Another Request
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="max-w-xl space-y-5">
              <div className="bg-card border border-border rounded p-6 space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <Field label="Renter Type" required>
                    <select
                      className={selectCls}
                      value={form.renterType}
                      onChange={(e) =>
                        setForm({ ...form, renterType: e.target.value as RenterType })
                      }
                    >
                      <option value="employee">NFL Employee</option>
                      <option value="third-party">Third Party</option>
                    </select>
                  </Field>
                  {form.renterType === "employee" && (
                    <Field label="Employee ID" required>
                      <input
                        required
                        className={inputCls}
                        placeholder="NFL-XXXX"
                        value={form.employeeId}
                        onChange={(e) => setForm({ ...form, employeeId: e.target.value })}
                      />
                    </Field>
                  )}
                  <div className={form.renterType === "employee" ? "col-span-2" : "col-span-2"}>
                    <Field label="Full Name / Organisation" required>
                      <input
                        required
                        className={inputCls}
                        placeholder="Name or organisation"
                        value={form.renterName}
                        onChange={(e) => setForm({ ...form, renterName: e.target.value })}
                      />
                    </Field>
                  </div>
                  <Field label="Mobile Number" required>
                    <input
                      required
                      type="tel"
                      className={inputCls}
                      placeholder="10-digit mobile"
                      value={form.phone}
                      onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    />
                  </Field>
                  <Field label="Email" required>
                    <input
                      required
                      type="email"
                      className={inputCls}
                      placeholder="contact@example.com"
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                    />
                  </Field>
                  <Field label="Venue" required>
                    <select
                      className={selectCls}
                      value={form.venue}
                      onChange={(e) => setForm({ ...form, venue: e.target.value as VenueType })}
                    >
                      <option value="hall">Banquet Hall</option>
                      <option value="garden">Club Garden</option>
                      <option value="stall">Stall</option>
                    </select>
                  </Field>
                  <Field label="Purpose" required>
                    <select
                      className={selectCls}
                      value={form.purpose}
                      onChange={(e) =>
                        setForm({ ...form, purpose: e.target.value as BookingPurpose })
                      }
                    >
                      <option value="personal-event">Personal Programme / Event</option>
                      {form.venue === "stall" && (
                        <option value="shop-setup">Commercial Shop Setup</option>
                      )}
                    </select>
                  </Field>
                  <Field label={form.purpose === "shop-setup" ? "Intended Start Date" : "Event Date"} required>
                    <input
                      required
                      type="date"
                      className={inputCls}
                      value={form.eventDate}
                      onChange={(e) => setForm({ ...form, eventDate: e.target.value })}
                    />
                  </Field>
                  <Field label="Duration" required>
                    <select
                      className={selectCls}
                      value={form.duration}
                      onChange={(e) => setForm({ ...form, duration: e.target.value })}
                    >
                      {form.purpose === "shop-setup"
                        ? ["1 month", "3 months", "6 months", "1 year"].map((d) => (
                            <option key={d}>{d}</option>
                          ))
                        : ["Half day (AM)", "Half day (PM)", "1 day", "2 days"].map((d) => (
                            <option key={d}>{d}</option>
                          ))}
                    </select>
                  </Field>
                  <div className="col-span-2">
                    <Field label="Programme / Purpose Details" required>
                      <textarea
                        required
                        rows={3}
                        className={`${inputCls} resize-none`}
                        placeholder="Briefly describe the programme or intended use, expected guests, special requirements..."
                        value={form.programDetails}
                        onChange={(e) => setForm({ ...form, programDetails: e.target.value })}
                      />
                    </Field>
                  </div>
                </div>

                {form.venue && (
                  <div className="flex items-center justify-between bg-primary/5 border border-primary/20 rounded px-4 py-3 text-sm">
                    <span className="font-mono text-muted-foreground">
                      {form.purpose === "shop-setup" ? "Shop Setup Rate" : "Day Rate"} ·{" "}
                      {form.venue}
                    </span>
                    <span className="font-display font-bold text-accent text-lg">
                      ₹{rate?.toLocaleString()}
                    </span>
                  </div>
                )}
              </div>

              <button
                type="submit"
                className="px-6 py-2.5 bg-primary text-primary-foreground text-sm font-mono font-semibold rounded hover:opacity-90 transition-opacity"
              >
                Submit Booking Request
              </button>
            </form>
          )}
        </>
      )}

      {tab === "status" && (
        <div className="max-w-2xl">
          <input
            className={`${inputCls} mb-6`}
            placeholder="Search by Booking ID, Employee ID, or name"
            value={lookupId}
            onChange={(e) => setLookupId(e.target.value)}
          />
          {lookupId && lookedUpBookings.length === 0 && (
            <p className="text-sm text-muted-foreground text-center py-12">No bookings found.</p>
          )}
          {lookedUpBookings.map((b) => (
            <div key={b.id} className="bg-card border border-border rounded mb-3 overflow-hidden">
              <div className="px-5 py-3 bg-primary/5 border-b border-border flex items-center justify-between">
                <div>
                  <span className="text-xs font-mono text-muted-foreground">{b.id} · </span>
                  <span className="text-xs font-mono text-muted-foreground capitalize">
                    {b.venue}
                  </span>
                </div>
                <span className={statusBadge(b.status)}>{b.status.toUpperCase()}</span>
              </div>
              <div className="p-5 grid grid-cols-2 gap-3 text-sm">
                <div>
                  <p className="text-xs font-mono text-muted-foreground mb-0.5">Renter</p>
                  <p className="font-medium">{b.renterName}</p>
                </div>
                <div>
                  <p className="text-xs font-mono text-muted-foreground mb-0.5">Type</p>
                  <p className="font-medium capitalize">{b.renterType}</p>
                </div>
                <div>
                  <p className="text-xs font-mono text-muted-foreground mb-0.5">Date</p>
                  <p className="font-medium">{b.eventDate}</p>
                </div>
                <div>
                  <p className="text-xs font-mono text-muted-foreground mb-0.5">Purpose</p>
                  <p className="font-medium capitalize">{b.purpose.replace("-", " ")}</p>
                </div>
                <div className="col-span-2">
                  <p className="text-xs font-mono text-muted-foreground mb-0.5">Details</p>
                  <p className="text-sm text-muted-foreground">{b.programDetails}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ─── ADMIN PAGE ───────────────────────────────────────────────────────────────

function AdminPage({
  memberships,
  setMemberships,
  bookings,
  setBookings,
}: {
  memberships: MembershipApplication[];
  setMemberships: React.Dispatch<React.SetStateAction<MembershipApplication[]>>;
  bookings: VenueBooking[];
  setBookings: React.Dispatch<React.SetStateAction<VenueBooking[]>>;
}) {
  const [tab, setTab] = useState<"memberships" | "bookings">("memberships");
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const approveMembership = (id: string) => {
    setMemberships(
      memberships.map((m) =>
        m.id === id
          ? {
              ...m,
              status: "approved" as MembershipStatus,
              approvedDate: new Date().toISOString().split("T")[0],
              cardNumber: `VKC-2026-${m.employeeId.split("-")[1]}`,
            }
          : m
      )
    );
  };

  const rejectMembership = (id: string) => {
    setMemberships(
      memberships.map((m) =>
        m.id === id ? { ...m, status: "rejected" as MembershipStatus } : m
      )
    );
  };

  const updateBooking = (id: string, status: "confirmed" | "rejected") => {
    setBookings(bookings.map((b) => (b.id === id ? { ...b, status } : b)));
  };

  const pending = memberships.filter((m) => m.status === "pending");
  const all = memberships;

  return (
    <div>
      <div className="mb-8 pb-5 border-b border-border flex items-center justify-between">
        <div>
          <p className="text-xs font-mono font-medium text-accent uppercase tracking-widest mb-2">
            Admin Panel
          </p>
          <h1 className="text-2xl font-display font-bold text-foreground">
            Club Administration
          </h1>
          <p className="mt-1.5 text-sm text-muted-foreground">
            Review membership applications, issue cards, and manage venue bookings.
          </p>
        </div>
        <div className="flex items-center gap-2 bg-amber-50 border border-amber-200 rounded px-3 py-2 text-xs font-mono text-amber-700">
          <Shield className="w-3.5 h-3.5" />
          Admin Access Only
        </div>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-7">
        {[
          { label: "Pending Memberships", value: memberships.filter((m) => m.status === "pending").length, color: "text-amber-600" },
          { label: "Approved Members", value: memberships.filter((m) => m.status === "approved").length, color: "text-emerald-600" },
          { label: "Pending Bookings", value: bookings.filter((b) => b.status === "pending").length, color: "text-amber-600" },
          { label: "Confirmed Bookings", value: bookings.filter((b) => b.status === "confirmed").length, color: "text-emerald-600" },
        ].map((s) => (
          <div key={s.label} className="bg-card border border-border rounded p-4">
            <p className={`text-2xl font-display font-bold ${s.color}`}>{s.value}</p>
            <p className="text-xs font-mono text-muted-foreground mt-0.5">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div className="flex gap-1 mb-6 bg-secondary rounded p-1 w-fit">
        {(["memberships", "bookings"] as const).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`px-4 py-2 text-sm font-mono font-medium rounded transition-all ${
              tab === t
                ? "bg-primary text-primary-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            {t === "memberships" ? `Membership Applications (${all.length})` : `Venue Bookings (${bookings.length})`}
          </button>
        ))}
      </div>

      {tab === "memberships" && (
        <div className="space-y-3">
          {all.map((m) => (
            <div key={m.id} className="bg-card border border-border rounded overflow-hidden">
              <div
                className="flex items-center gap-4 px-5 py-4 cursor-pointer hover:bg-secondary/50 transition-colors"
                onClick={() => setExpandedId(expandedId === m.id ? null : m.id)}
              >
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="font-display font-semibold text-sm text-foreground">
                      {m.employeeName}
                    </p>
                    <span className="text-xs font-mono text-muted-foreground">
                      {m.employeeId}
                    </span>
                  </div>
                  <p className="text-xs font-mono text-muted-foreground mt-0.5">
                    {m.department} · {m.designation} · Applied: {m.appliedDate} ·{" "}
                    {m.dependents.length} dependent(s)
                  </p>
                </div>
                <span className={statusBadge(m.status)}>{m.status.toUpperCase()}</span>
                {m.status === "pending" && (
                  <div className="flex gap-2 shrink-0">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        approveMembership(m.id);
                      }}
                      className="flex items-center gap-1 px-3 py-1.5 bg-emerald-600 text-white text-xs font-mono rounded hover:bg-emerald-700 transition-colors"
                    >
                      <CheckCircle className="w-3.5 h-3.5" /> Approve & Issue Card
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        rejectMembership(m.id);
                      }}
                      className="flex items-center gap-1 px-3 py-1.5 bg-red-100 text-red-700 text-xs font-mono rounded hover:bg-red-200 border border-red-300 transition-colors"
                    >
                      <XCircle className="w-3.5 h-3.5" /> Reject
                    </button>
                  </div>
                )}
              </div>

              {expandedId === m.id && (
                <div className="border-t border-border px-5 py-4 bg-secondary/30">
                  <div className="grid grid-cols-3 gap-4 text-sm mb-4">
                    <div>
                      <p className="text-xs font-mono text-muted-foreground mb-0.5">Phone</p>
                      <p>{m.phone}</p>
                    </div>
                    <div>
                      <p className="text-xs font-mono text-muted-foreground mb-0.5">Email</p>
                      <p>{m.email}</p>
                    </div>
                    {m.cardNumber && (
                      <div>
                        <p className="text-xs font-mono text-muted-foreground mb-0.5">Card No.</p>
                        <p className="font-mono text-accent font-medium">{m.cardNumber}</p>
                      </div>
                    )}
                  </div>
                  {m.dependents.length > 0 && (
                    <>
                      <p className="text-xs font-mono text-muted-foreground mb-2">
                        Dependents ({m.dependents.length})
                      </p>
                      <div className="space-y-1.5">
                        {m.dependents.map((d) => (
                          <div
                            key={d.id}
                            className="flex items-center justify-between bg-card rounded px-3 py-2 border border-border text-xs"
                          >
                            <span className="font-medium">{d.name}</span>
                            <span className="font-mono text-muted-foreground">
                              {d.relation} · DOB: {d.dob}
                            </span>
                          </div>
                        ))}
                      </div>
                    </>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {tab === "bookings" && (
        <div className="space-y-3">
          {bookings.map((b) => (
            <div key={b.id} className="bg-card border border-border rounded overflow-hidden">
              <div className="flex items-center gap-4 px-5 py-4">
                <div className="w-9 h-9 bg-primary/10 rounded flex items-center justify-center text-primary shrink-0">
                  {venueIcon(b.venue)}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-display font-semibold text-sm text-foreground">
                    {b.renterName}
                  </p>
                  <p className="text-xs font-mono text-muted-foreground mt-0.5">
                    {b.id} · {b.venue} · {b.purpose.replace("-", " ")} · {b.eventDate}
                  </p>
                  <p className="text-xs text-muted-foreground mt-0.5 font-body">{b.programDetails}</p>
                </div>
                <span className={statusBadge(b.status)}>{b.status.toUpperCase()}</span>
                {b.status === "pending" && (
                  <div className="flex gap-2 shrink-0">
                    <button
                      onClick={() => updateBooking(b.id, "confirmed")}
                      className="flex items-center gap-1 px-3 py-1.5 bg-emerald-600 text-white text-xs font-mono rounded hover:bg-emerald-700 transition-colors"
                    >
                      <CheckCircle className="w-3.5 h-3.5" /> Confirm
                    </button>
                    <button
                      onClick={() => updateBooking(b.id, "rejected")}
                      className="flex items-center gap-1 px-3 py-1.5 bg-red-100 text-red-700 text-xs font-mono rounded hover:bg-red-200 border border-red-300 transition-colors"
                    >
                      <XCircle className="w-3.5 h-3.5" /> Reject
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ─── LAYOUT ───────────────────────────────────────────────────────────────────

const navItems: { page: Page; label: string; icon: React.ReactNode }[] = [
  { page: "home", label: "Home", icon: <Building2 className="w-4 h-4" /> },
  { page: "membership", label: "Membership", icon: <CreditCard className="w-4 h-4" /> },
  { page: "facilities", label: "Facilities", icon: <Dumbbell className="w-4 h-4" /> },
  { page: "venues", label: "Venues & Stalls", icon: <TreePine className="w-4 h-4" /> },
  { page: "admin", label: "Admin Panel", icon: <Shield className="w-4 h-4" /> },
];

export default function App() {
  const [page, setPage] = useState<Page>("home");
  const [memberships, setMemberships] = useState<MembershipApplication[]>(seedMemberships);
  const [subscriptions, setSubscriptions] = useState<Subscription[]>(seedSubscriptions);
  const [bookings, setBookings] = useState<VenueBooking[]>(seedBookings);
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="min-h-screen bg-background font-body">
      <div className="flex min-h-screen">
        {/* Sidebar */}
        <aside
          className={`
            fixed inset-y-0 left-0 z-40 w-64 bg-primary flex flex-col
            transform transition-transform duration-200
            ${mobileOpen ? "translate-x-0" : "-translate-x-full"}
            lg:relative lg:translate-x-0 lg:flex
          `}
        >
          {/* Logo */}
          <div className="px-5 py-6 border-b border-white/10">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 bg-accent rounded flex items-center justify-center shrink-0">
                <Users className="w-5 h-5 text-white" />
              </div>
              <div>
                <p className="text-white font-display font-bold text-sm leading-tight">
                  Vinod Kendra Club
                </p>
                <p className="text-white/50 text-xs font-mono mt-0.5">NFL Vijaypur</p>
              </div>
            </div>
          </div>

          {/* Nav */}
          <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
            {navItems.map((item) => (
              <button
                key={item.page}
                onClick={() => { setPage(item.page); setMobileOpen(false); }}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded text-sm font-mono font-medium transition-all ${
                  page === item.page
                    ? "bg-accent text-white"
                    : "text-white/60 hover:text-white hover:bg-white/10"
                }`}
              >
                {item.icon}
                {item.label}
                {item.page === "admin" && memberships.filter((m) => m.status === "pending").length > 0 && (
                  <span className="ml-auto bg-amber-400 text-amber-900 text-xs font-bold px-1.5 py-0.5 rounded-full">
                    {memberships.filter((m) => m.status === "pending").length}
                  </span>
                )}
              </button>
            ))}
          </nav>

          {/* Footer */}
          <div className="px-5 py-4 border-t border-white/10">
            <p className="text-xs font-mono text-white/30">
              © 2026 NFL Vijaypur
            </p>
          </div>
        </aside>

        {/* Mobile overlay */}
        {mobileOpen && (
          <div
            className="fixed inset-0 bg-black/50 z-30 lg:hidden"
            onClick={() => setMobileOpen(false)}
          />
        )}

        {/* Main */}
        <div className="flex-1 flex flex-col min-w-0">
          {/* Top bar */}
          <header className="sticky top-0 z-20 bg-background/95 backdrop-blur border-b border-border px-6 py-3 flex items-center gap-4">
            <button
              className="lg:hidden p-1.5 rounded text-foreground hover:bg-secondary transition-colors"
              onClick={() => setMobileOpen(!mobileOpen)}
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
            <div className="flex-1">
              <p className="text-xs font-mono text-muted-foreground">
                {navItems.find((n) => n.page === page)?.label}
              </p>
            </div>
            <div className="flex items-center gap-3">
              <div className="text-right hidden sm:block">
                <p className="text-xs font-mono font-medium text-foreground">Club Admin</p>
                <p className="text-xs font-mono text-muted-foreground">admin@nfl.co.in</p>
              </div>
              <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center">
                <span className="text-white text-xs font-mono font-bold">CA</span>
              </div>
            </div>
          </header>

          {/* Content */}
          <main className="flex-1 px-6 py-7 max-w-5xl w-full">
            {page === "home" && <HomePage setPage={setPage} />}
            {page === "membership" && (
              <MembershipPage memberships={memberships} setMemberships={setMemberships} />
            )}
            {page === "facilities" && (
              <FacilitiesPage
                subscriptions={subscriptions}
                setSubscriptions={setSubscriptions}
                memberships={memberships}
              />
            )}
            {page === "venues" && (
              <VenuesPage bookings={bookings} setBookings={setBookings} />
            )}
            {page === "admin" && (
              <AdminPage
                memberships={memberships}
                setMemberships={setMemberships}
                bookings={bookings}
                setBookings={setBookings}
              />
            )}
          </main>
        </div>
      </div>
    </div>
  );
}
