import { useCallback, useEffect, useState } from "react";
import { Link, Navigate } from "react-router-dom";
import toast from "react-hot-toast";
import {
  Activity, ArrowLeft, BarChart3, CheckCircle2, ChevronLeft, ChevronRight,
  ClipboardList, LayoutDashboard, Loader2, Search, ShieldCheck, Trash2,
  UserRound, Users, UserX, RefreshCw, ShieldAlert
} from "lucide-react";
import Header from "../components/layout/Header";
import DeveloperInfoEditor from "../components/admin/DeveloperInfoEditor";
import { api, errorMessage } from "../services/api";

const panel = "rounded-2xl border border-white/[.07] bg-[#292e38] shadow-lg shadow-black/[.08]";
const muted = "text-[#A0A9B8]";
const button = "inline-flex min-h-9 items-center justify-center gap-2 rounded-lg border border-white/[.09] bg-[#323845] px-3 text-xs font-semibold text-[#D8DEE9] transition hover:border-[#B9C9CD]/30 hover:bg-[#3A4351] disabled:opacity-50";
const formatDate = (value) => value ? new Date(value).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" }) : "—";

function Metric({ icon: Icon, label, value, detail }) {
  return <div className={`${panel} p-4 sm:p-5`}>
    <div className="flex items-start justify-between gap-3">
      <div><p className={`text-xs ${muted}`}>{label}</p><p className="mt-2 text-2xl font-semibold tracking-tight text-[#E1E6EF] tabular-nums">{Number(value || 0).toLocaleString()}</p><p className={`mt-1 text-[11px] ${muted}`}>{detail}</p></div>
      <span className="grid size-10 place-items-center rounded-xl border border-[#B9C9CD]/10 bg-[#B9C9CD]/[.08] text-[#B9C9CD]"><Icon size={19}/></span>
    </div>
  </div>;
}

function Empty({ children = "No records found." }) {
  return <div className={`px-4 py-12 text-center text-sm ${muted}`}>{children}</div>;
}

export default function AdminPage() {
  const [authorized, setAuthorized] = useState(null);
  const [tab, setTab] = useState("overview");
  const [overview, setOverview] = useState(null);
  const [users, setUsers] = useState({ items: [], total: 0, page: 1, pages: 1 });
  const [todos, setTodos] = useState({ items: [], total: 0, page: 1, pages: 1 });
  const [deletedTodos, setDeletedTodos] = useState({ items: [], total: 0, page: 1, pages: 1 });
  const [reports, setReports] = useState({ items: [], total: 0, page: 1, pages: 1 });
  const [selectedUser, setSelectedUser] = useState(null);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [priority, setPriority] = useState("");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [busyId, setBusyId] = useState("");

  const loadOverview = useCallback(async () => {
    const { data } = await api.get("/admin/overview");
    setOverview(data);
  }, []);

  useEffect(() => {
    api.get("/admin/me").then(() => setAuthorized(true)).catch(() => setAuthorized(false));
  }, []);

  const loadList = useCallback(async () => {
    if (!authorized || tab === "overview" || tab === "developer") return;
    setLoading(true);
    try {
      if (tab === "users") {
        const { data } = await api.get("/admin/users", { params: { search, page, limit: 10 } });
        setUsers(data);
      } else if (tab === "todos") {
        const { data } = await api.get("/admin/todos", { params: { search, status, priority, page, limit: 10 } });
        setTodos(data);
      } else if (tab === "deleted") {
        const { data } = await api.get("/admin/deleted-todos", { params: { search, page, limit: 10 } });
        setDeletedTodos(data);
      } else if (tab === "reports") {
        const { data } = await api.get("/admin/reports", { params: { search, status, page, limit: 10 } });
        setReports(data);
      }
    } catch (error) {
      toast.error(errorMessage(error));
    } finally { setLoading(false); }
  }, [authorized, tab, search, status, priority, page]);

  useEffect(() => {
    if (!authorized) return;
    if (tab === "overview") {
      setLoading(true);
      loadOverview().catch(error => toast.error(errorMessage(error))).finally(() => setLoading(false));
    } else loadList();
  }, [authorized, tab, loadOverview, loadList]);

  function changeTab(next) { setTab(next); setPage(1); setSearch(""); setStatus(""); setPriority(""); }

  async function toggleUser(user) {
    const action = user.isSuspended ? "reactivate" : "suspend";
    if (!window.confirm(`Are you sure you want to ${action} @${user.username}?`)) return;
    setBusyId(String(user._id));
    try {
      await api.patch(`/admin/users/${user._id}/status`, { isSuspended: !user.isSuspended });
      toast.success(user.isSuspended ? "User reactivated" : "User suspended");
      await loadList();
      await loadOverview();
    } catch (error) { toast.error(errorMessage(error)); }
    finally { setBusyId(""); }
  }

  async function removeTodo(todo) {
    if (!window.confirm(`Delete "${todo.title}" permanently?`)) return;
    setBusyId(String(todo._id));
    try {
      await api.delete(`/admin/todos/${todo._id}`);
      toast.success("Todo deleted");
      await loadList();
      await loadOverview();
    } catch (error) { toast.error(errorMessage(error)); }
    finally { setBusyId(""); }
  }

  if (authorized === null) return <div className="grid min-h-screen place-items-center bg-[#22262e] text-[#B9C9CD]"><Loader2 className="animate-spin" size={26}/></div>;
  if (!authorized) return <Navigate to="/" replace />;

  const stats = overview?.stats;
  const nav = [
    { id: "overview", label: "Overview", icon: LayoutDashboard },
    { id: "users", label: "Users", icon: Users },
    { id: "todos", label: "All todos", icon: ClipboardList },
    { id: "deleted", label: "Deleted todos", icon: Trash2 },
    { id: "reports", label: "Reports & support", icon: Activity },
    { id: "developer", label: "Developer info", icon: UserRound },
  ];
  const maxDaily = Math.max(1, ...(overview?.daily || []).map(x => x.count));

  return <div className="min-h-screen bg-[#22262e] text-[#D8DEE9]">
    <Header />
    <main className="mx-auto max-w-7xl px-3 pb-10 pt-5 sm:px-6 sm:pt-7 lg:px-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link to="/" className={`mb-3 inline-flex items-center gap-1.5 text-xs ${muted} transition hover:text-[#B9C9CD]`}><ArrowLeft size={14}/> Back to my todos</Link>
          <div className="flex items-center gap-3">
            <div className="grid size-11 place-items-center rounded-xl border border-[#B9C9CD]/15 bg-[#B9C9CD]/[.09] text-[#B9C9CD]"><ShieldCheck size={22}/></div>
            <div><h1 className="text-xl font-semibold tracking-tight sm:text-2xl">Admin control center</h1><p className={`mt-0.5 text-xs ${muted}`}>Manage your workspace and monitor platform activity.</p></div>
          </div>
        </div>
        {tab !== "developer" && <button className={button} onClick={() => tab === "overview" ? loadOverview().catch(e => toast.error(errorMessage(e))) : loadList()}><RefreshCw size={14}/> Refresh</button>}
      </div>

      <div className="mb-5 flex gap-1 overflow-x-auto rounded-xl border border-white/[.06] bg-[#1f232b] p-1">
        {nav.map(item => <button key={item.id} onClick={() => changeTab(item.id)} className={`inline-flex min-h-10 shrink-0 items-center gap-2 rounded-lg px-4 text-xs font-semibold transition ${tab === item.id ? "bg-[#B9C9CD] text-[#263238] shadow-sm" : "text-[#A0A9B8] hover:bg-white/[.05] hover:text-[#D8DEE9]"}`}><item.icon size={15}/>{item.label}</button>)}
      </div>

      {loading && <div className="mb-3 flex items-center gap-2 text-xs text-[#B9C9CD]"><Loader2 size={14} className="animate-spin"/> Updating dashboard…</div>}

      {tab === "overview" && <>
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <Metric icon={Users} label="Total users" value={stats?.users} detail={`${stats?.normalUsers || 0} regular accounts`}/>
          <Metric icon={ClipboardList} label="Total todos" value={stats?.todos} detail="Across all accounts"/>
          <Metric icon={CheckCircle2} label="Completed" value={stats?.completed} detail={`${stats?.todos ? Math.round(stats.completed / stats.todos * 100) : 0}% completion rate`}/>
          <Metric icon={UserX} label="Suspended users" value={stats?.suspended} detail={`${stats?.pending || 0} pending todos`}/>
        </div>
        <div className="mt-4 grid gap-4 lg:grid-cols-[1.35fr_1fr]">
          <section className={`${panel} p-4 sm:p-5`}>
            <div className="mb-5 flex items-center justify-between"><div><h2 className="text-sm font-semibold">Todo activity</h2><p className={`mt-1 text-xs ${muted}`}>Created over the last 7 days</p></div><BarChart3 className="text-[#B9C9CD]" size={19}/></div>
            <div className="flex h-40 items-end gap-2 sm:gap-4">
              {(overview?.daily || []).map(day => <div key={day._id} className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-2">
                <span className={`text-[10px] ${muted}`}>{day.count}</span>
                <div className="flex w-full flex-1 items-end"><div className="w-full rounded-t-md bg-gradient-to-t from-[#899DA3] to-[#B9C9CD]" style={{ height: `${Math.max(5, day.count / maxDaily * 100)}%` }}/></div>
                <span className={`text-[9px] ${muted}`}>{new Date(`${day._id}T00:00:00`).toLocaleDateString(undefined,{weekday:"short"})}</span>
              </div>)}
              {!overview?.daily?.length && <Empty>No recent activity yet.</Empty>}
            </div>
            <div className="mt-5 grid grid-cols-3 gap-2 border-t border-white/[.07] pt-4">
              {[["Pending",stats?.pending],["In progress",stats?.inProgress],["Done",stats?.completed]].map(([label,value]) => <div key={label}><p className={`text-[11px] ${muted}`}>{label}</p><p className="mt-1 text-lg font-semibold tabular-nums">{value || 0}</p></div>)}
            </div>
          </section>
          <section className={`${panel} p-4 sm:p-5`}>
            <div className="mb-4 flex items-center gap-2"><UserRound size={17} className="text-[#B9C9CD]"/><h2 className="text-sm font-semibold">Recently joined</h2></div>
            <div className="divide-y divide-white/[.06]">{(overview?.recentUsers || []).map(user => <div key={user._id} className="flex items-center justify-between gap-3 py-3 first:pt-0"><div className="min-w-0"><p className="truncate text-sm font-medium">@{user.username}</p><p className={`mt-1 text-[11px] ${muted}`}>{formatDate(user.createdAt)}</p></div><span className={`rounded-full px-2 py-1 text-[10px] ${user.isSuspended ? "bg-rose-400/10 text-rose-300" : "bg-emerald-400/10 text-emerald-300"}`}>{user.isSuspended ? "Suspended" : "Active"}</span></div>)}
              {!overview?.recentUsers?.length && <Empty>No users yet.</Empty>}</div>
          </section>
        </div>
        <section className={`${panel} mt-4 p-4 sm:p-5`}>
          <div className="mb-3 flex items-center gap-2"><Activity size={17} className="text-[#B9C9CD]"/><h2 className="text-sm font-semibold">Latest todos</h2></div>
          <div className="divide-y divide-white/[.06]">{(overview?.recentTodos || []).map(todo => <div key={todo._id} className="flex flex-wrap items-center justify-between gap-2 py-3 first:pt-0"><div className="min-w-0"><p className="truncate text-sm font-medium">{todo.title}</p><p className={`mt-1 text-[11px] ${muted}`}>@{todo.username} · {formatDate(todo.createdAt)}</p></div><span className="rounded-full bg-[#B9C9CD]/[.09] px-2.5 py-1 text-[10px] text-[#B9C9CD]">{todo.status}</span></div>)}{!overview?.recentTodos?.length && <Empty>No todos yet.</Empty>}</div>
        </section>
      </>}

      {tab === "users" && <section className={panel}>
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[.07] p-4 sm:p-5"><div><h2 className="text-sm font-semibold">User management</h2><p className={`mt-1 text-xs ${muted}`}>{users.total.toLocaleString()} accounts</p></div><div className="relative w-full sm:w-72"><Search size={15} className={`absolute left-3 top-1/2 -translate-y-1/2 ${muted}`}/><input value={search} onChange={e => {setSearch(e.target.value);setPage(1)}} placeholder="Search username…" className="h-10 w-full rounded-lg border border-white/[.09] bg-[#22262e] pl-9 pr-3 text-xs text-[#D8DEE9] outline-none placeholder:text-[#778292] focus:border-[#B9C9CD]/40"/></div></div>
        <div className="overflow-x-auto"><table className="w-full min-w-[650px] text-left text-xs"><thead className="bg-[#323845]/60 text-[#A0A9B8]"><tr>{["User","Role","Todos","Joined","Status","Action"].map(x => <th key={x} className="px-4 py-3 font-medium">{x}</th>)}</tr></thead><tbody className="divide-y divide-white/[.06]">{users.items.map(user => <tr key={user._id} className="hover:bg-white/[.02]"><td className="px-4 py-3 font-semibold"><button className="text-[#B9C9CD] hover:underline" onClick={async () => { try { const {data}=await api.get(`/admin/users/${user._id}`); setSelectedUser(data); } catch(e) { toast.error(errorMessage(e)); } }}>@{user.username} · View</button></td><td className="px-4 py-3"><span className="rounded-full bg-[#B9C9CD]/[.09] px-2 py-1 text-[#B9C9CD]">{user.role}</span></td><td className="px-4 py-3 tabular-nums">{user.todoCount}</td><td className={`px-4 py-3 ${muted}`}>{formatDate(user.createdAt)}</td><td className="px-4 py-3"><span className={user.isSuspended ? "text-rose-300" : "text-emerald-300"}>{user.isSuspended ? "Suspended" : "Active"}</span></td><td className="px-4 py-3">{user.role === "admin" ? <span className={muted}>Protected</span> : <div className="flex gap-1"><button disabled={busyId === String(user._id)} onClick={() => toggleUser(user)} className={`${button} min-h-8 px-2.5 ${user.isSuspended ? "text-emerald-300" : "text-rose-300"}`}>{busyId === String(user._id) ? <Loader2 size={13} className="animate-spin"/> : user.isSuspended ? "Reactivate" : "Suspend"}</button><button className={`${button} min-h-8 px-2.5 text-rose-300`} onClick={async()=>{if(!window.confirm(`Permanently delete @${user.username} and all associated data?`))return;try{await api.delete(`/admin/users/${user._id}`);toast.success("User permanently deleted");await loadList();await loadOverview()}catch(e){toast.error(errorMessage(e))}}}>Delete</button></div>}</td></tr>)}</tbody></table>{!users.items.length && <Empty>No matching users.</Empty>}</div>
        <Pagination page={users.page} pages={users.pages} setPage={setPage}/>
      </section>}

      {tab === "todos" && <section className={panel}>
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[.07] p-4 sm:p-5"><div><h2 className="text-sm font-semibold">All user todos</h2><p className={`mt-1 text-xs ${muted}`}>{todos.total.toLocaleString()} tasks across all accounts</p></div><div className="flex w-full flex-wrap gap-2 sm:w-auto"><div className="relative min-w-0 flex-1 sm:w-56"><Search size={14} className={`absolute left-3 top-1/2 -translate-y-1/2 ${muted}`}/><input value={search} onChange={e => {setSearch(e.target.value);setPage(1)}} placeholder="Search title or username…" className="h-9 w-full rounded-lg border border-white/[.09] bg-[#22262e] pl-8 pr-2 text-xs outline-none focus:border-[#B9C9CD]/40"/></div><select value={status} onChange={e => {setStatus(e.target.value);setPage(1)}} className="h-9 rounded-lg border border-white/[.09] bg-[#22262e] px-2 text-xs"><option value="">All status</option><option>Pending</option><option>In Progress</option><option>Done</option></select><select value={priority} onChange={e => {setPriority(e.target.value);setPage(1)}} className="h-9 rounded-lg border border-white/[.09] bg-[#22262e] px-2 text-xs"><option value="">All priority</option><option>Low</option><option>Medium</option><option>High</option><option>Urgent</option></select></div></div>
        <div className="overflow-x-auto"><table className="w-full min-w-[700px] text-left text-xs"><thead className="bg-[#323845]/60 text-[#A0A9B8]"><tr>{["Todo","Owner","Priority","Status","Created","Action"].map(x => <th key={x} className="px-4 py-3 font-medium">{x}</th>)}</tr></thead><tbody className="divide-y divide-white/[.06]">{todos.items.map(todo => <tr key={todo._id} className="hover:bg-white/[.02]"><td className="max-w-[260px] px-4 py-3"><p className="truncate font-semibold">{todo.title}</p><p className={`mt-1 truncate text-[10px] ${muted}`}>{todo.serialId}</p></td><td className="px-4 py-3"><button className="text-[#B9C9CD] hover:underline" onClick={async()=>{try{const {data}=await api.get(`/admin/users/${todo.userId?._id}`);setSelectedUser(data)}catch(e){toast.error(errorMessage(e))}}}>@{todo.username}</button></td><td className="px-4 py-3"><span className="inline-flex rounded-full border border-[#B9C9CD]/15 bg-[#B9C9CD]/[.055] px-2 py-1 text-[10px] text-[#C4D0D3]">{todo.priority}</span></td><td className="px-4 py-3"><span className="inline-flex rounded-full border border-[#B9C9CD]/15 bg-[#B9C9CD]/[.055] px-2 py-1 text-[10px] text-[#C4D0D3]">{todo.status}</span></td><td className={`px-4 py-3 ${muted}`}>{formatDate(todo.createdAt)}</td><td className="px-4 py-3"><button title="Delete todo" disabled={busyId === String(todo._id)} onClick={() => removeTodo(todo)} className="grid size-8 place-items-center rounded-lg text-rose-300 transition hover:bg-rose-400/10 disabled:opacity-50">{busyId === String(todo._id) ? <Loader2 size={14} className="animate-spin"/> : <Trash2 size={14}/>}</button></td></tr>)}</tbody></table>{!todos.items.length && <Empty>No matching todos.</Empty>}</div>
        <Pagination page={todos.page} pages={todos.pages} setPage={setPage}/>
      </section>}
      {tab === "deleted" && <section className={panel}>
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[.07] p-4 sm:p-5"><div><h2 className="text-sm font-semibold">User-deleted todos</h2><p className={`mt-1 text-xs ${muted}`}>{deletedTodos.total.toLocaleString()} hidden tasks · permanently remove only from here</p></div><div className="relative w-full sm:w-72"><Search size={15} className={`absolute left-3 top-1/2 -translate-y-1/2 ${muted}`}/><input value={search} onChange={e=>{setSearch(e.target.value);setPage(1)}} placeholder="Search task or username…" className="h-10 w-full rounded-lg border border-white/[.09] bg-[#22262e] pl-9 pr-3 text-xs outline-none focus:border-[#B9C9CD]/40"/></div></div>
        <div className="overflow-x-auto"><table className="w-full min-w-[680px] text-left text-xs"><thead className="bg-[#323845]/60 text-[#A0A9B8]"><tr>{["Todo","Owner","Deleted at","Action"].map(x=><th key={x} className="px-4 py-3 font-medium">{x}</th>)}</tr></thead><tbody className="divide-y divide-white/[.06]">{deletedTodos.items.map(todo=><tr key={todo._id}><td className="px-4 py-3"><p className="font-semibold">{todo.title}</p><p className={`mt-1 ${muted}`}>{todo.serialId}</p></td><td className="px-4 py-3">@{todo.username}</td><td className={`px-4 py-3 ${muted}`}>{formatDate(todo.deletedAt)}</td><td className="px-4 py-3"><button className="text-rose-300 hover:text-rose-200" onClick={async()=>{if(!window.confirm(`Permanently delete ${todo.serialId}?`))return;try{await api.delete(`/admin/todos/${todo._id}`);toast.success("Todo permanently deleted");await loadList()}catch(e){toast.error(errorMessage(e))}}}>Permanently delete</button></td></tr>)}</tbody></table>{!deletedTodos.items.length&&<Empty>No deleted todos.</Empty>}</div><Pagination page={deletedTodos.page} pages={deletedTodos.pages} setPage={setPage}/>
      </section>}

      {tab === "developer" && <DeveloperInfoEditor />}

      {tab === "reports" && <section className={panel}>
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[.07] p-4 sm:p-5"><div><h2 className="text-sm font-semibold">Reports & support</h2><p className={`mt-1 text-xs ${muted}`}>{reports.total.toLocaleString()} submitted reports</p></div><div className="flex gap-2"><input value={search} onChange={e=>{setSearch(e.target.value);setPage(1)}} placeholder="Search reports or username…" className="h-9 min-w-0 rounded-lg border border-white/[.09] bg-[#22262e] px-3 text-xs outline-none focus:border-[#B9C9CD]/40"/><select value={status} onChange={e=>{setStatus(e.target.value);setPage(1)}} className="h-9 rounded-lg border border-white/[.09] bg-[#22262e] px-2 text-xs"><option value="">All status</option>{["Pending","In Progress","Resolved","Rejected"].map(x=><option key={x}>{x}</option>)}</select></div></div>
        <div className="divide-y divide-white/[.06]">{reports.items.map(report=><ReportAdminItem key={report._id} report={report} onSaved={loadList}/>)}{!reports.items.length&&<Empty>No reports found.</Empty>}</div><Pagination page={reports.page} pages={reports.pages} setPage={setPage}/>
      </section>}

      {selectedUser && <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/60 p-3" onClick={()=>setSelectedUser(null)}><section className="max-h-[88vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-white/10 bg-[#292e38] p-5 shadow-2xl" onClick={e=>e.stopPropagation()}><div className="flex items-center justify-between"><div><p className="text-xs text-[#A0A9B8]">User details</p><h2 className="mt-1 text-xl font-semibold text-[#B9C9CD]">@{selectedUser.user.username}</h2></div><button className={button} onClick={()=>setSelectedUser(null)}>Close</button></div><div className="mt-4 grid grid-cols-3 gap-2">{[["Active todos",selectedUser.stats.todoCount],["Deleted todos",selectedUser.stats.deletedTodoCount],["Reports",selectedUser.stats.reportCount]].map(([label,value])=><div key={label} className="rounded-xl bg-[#323845] p-3"><p className={`text-[11px] ${muted}`}>{label}</p><p className="mt-1 text-xl font-semibold">{value}</p></div>)}</div><h3 className="mt-5 text-sm font-semibold">Todo history</h3><div className="mt-2 divide-y divide-white/[.06]">{selectedUser.todos.map(todo=><div key={todo._id} className="py-2"><p className="text-sm">{todo.title}</p><p className={`mt-1 text-[11px] ${muted}`}>{todo.serialId} · {todo.status} · {formatDate(todo.createdAt)}</p></div>)}{!selectedUser.todos.length&&<Empty>No active todos.</Empty>}</div><h3 className="mt-5 text-sm font-semibold">Deleted todos</h3><div className="mt-2 divide-y divide-white/[.06]">{selectedUser.deletedTodos.map(todo=><div key={todo._id} className="py-2"><p className="text-sm">{todo.title}</p><p className={`mt-1 text-[11px] ${muted}`}>{todo.serialId} · Deleted {formatDate(todo.deletedAt)}</p></div>)}{!selectedUser.deletedTodos.length&&<Empty>No deleted todos.</Empty>}</div><h3 className="mt-5 text-sm font-semibold">Recent reports</h3><div className="mt-2 divide-y divide-white/[.06]">{selectedUser.reports.map(r=><div key={r._id} className="py-2 text-sm">{r.subject}<span className={`ml-2 text-xs ${muted}`}>{r.status}</span></div>)}{!selectedUser.reports.length&&<Empty>No reports.</Empty>}</div></section></div>}

      <div className={`mt-5 flex items-start gap-2 rounded-xl border border-[#B9C9CD]/10 bg-[#B9C9CD]/[.045] p-3 text-[11px] leading-5 ${muted}`}><ShieldAlert size={15} className="mt-0.5 shrink-0 text-[#B9C9CD]"/> Admin actions are protected by server-side role checks. Suspended users are signed out and cannot access protected APIs. Your own admin account is protected from suspension.</div>
    </main>
  </div>;
}

function Pagination({ page, pages, setPage }) {
  if (pages <= 1) return null;
  return <div className="flex items-center justify-between border-t border-white/[.07] px-4 py-3"><span className="text-[11px] text-[#A0A9B8]">Page {page} of {pages}</span><div className="flex gap-2"><button className="grid size-8 place-items-center rounded-lg border border-white/[.08] text-[#A0A9B8] hover:bg-white/[.05] disabled:opacity-30" disabled={page <= 1} onClick={() => setPage(p => p - 1)}><ChevronLeft size={15}/></button><button className="grid size-8 place-items-center rounded-lg border border-white/[.08] text-[#A0A9B8] hover:bg-white/[.05] disabled:opacity-30" disabled={page >= pages} onClick={() => setPage(p => p + 1)}><ChevronRight size={15}/></button></div></div>;
}


function ReportAdminItem({ report, onSaved }) {
  const [status, setStatus] = useState(report.status);
  const [reply, setReply] = useState(report.adminReply || "");
  const [busy, setBusy] = useState(false);
  async function save() {
    setBusy(true);
    try { await api.patch(`/admin/reports/${report._id}`, { status, adminReply: reply }); toast.success("Report updated"); onSaved(); }
    catch (error) { toast.error(errorMessage(error)); }
    finally { setBusy(false); }
  }
  return <article className="p-4 sm:p-5"><div className="flex flex-wrap items-start justify-between gap-2"><div><p className="text-sm font-semibold">{report.subject}</p><p className="mt-1 text-[11px] text-[#A0A9B8]">@{report.username} · {report.category} · {formatDate(report.createdAt)}</p></div><select value={status} onChange={e=>setStatus(e.target.value)} className="h-8 rounded-lg border border-white/[.09] bg-[#22262e] px-2 text-xs">{["Pending","In Progress","Resolved","Rejected"].map(x=><option key={x}>{x}</option>)}</select></div><p className="mt-3 whitespace-pre-wrap text-sm leading-6 text-[#C5CDD9]">{report.message}</p><textarea value={reply} onChange={e=>setReply(e.target.value)} rows={2} placeholder="Write a reply to the user…" className="mt-3 w-full rounded-lg border border-white/[.09] bg-[#22262e] p-3 text-sm outline-none focus:border-[#B9C9CD]/40"/><div className="mt-2 flex justify-end"><button disabled={busy} onClick={save} className={button}>{busy?"Saving…":"Save status & reply"}</button></div></article>;
}
