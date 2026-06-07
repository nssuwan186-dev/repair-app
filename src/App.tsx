import { useState, useMemo, useEffect } from "react";
import { gapi } from "gapi-script";

const ROOMS = [
  { id:"A101",building:"A",floor:1,type:"Standard",price:"400",status:"" },
  { id:"A102",building:"A",floor:1,type:"Standard",price:"400",status:"" },
  { id:"A103",building:"A",floor:1,type:"Standard",price:"400",status:"" },
  { id:"A104",building:"A",floor:1,type:"Standard",price:"400",status:"" },
  { id:"A105",building:"A",floor:1,type:"Standard",price:"400",status:"" },
  { id:"A106",building:"A",floor:1,type:"Standard Twin",price:"500",status:"" },
  { id:"A107",building:"A",floor:1,type:"Standard Twin",price:"500",status:"" },
  { id:"A108",building:"A",floor:1,type:"Standard Twin",price:"500",status:"" },
  { id:"A109",building:"A",floor:1,type:"Standard Twin",price:"500",status:"" },
  { id:"A110",building:"A",floor:1,type:"Standard Twin",price:"500",status:"" },
  { id:"A111",building:"A",floor:1,type:"Standard",price:"400",status:"" },
  { id:"A201",building:"A",floor:2,type:"Standard",price:"400",status:"ปิดปรับปรุง" },
  { id:"A202",building:"A",floor:2,type:"Standard",price:"400",status:"" },
  { id:"A203",building:"A",floor:2,type:"Standard",price:"400",status:"" },
  { id:"A204",building:"A",floor:2,type:"Standard",price:"3500/เดือน",status:"ไม่ว่าง" },
  { id:"A205",building:"A",floor:2,type:"Standard",price:"3500/เดือน",status:"ไม่ว่าง" },
  { id:"A206",building:"A",floor:2,type:"Standard",price:"3500/เดือน",status:"ไม่ว่าง" },
  { id:"A207",building:"A",floor:2,type:"Standard",price:"400",status:"" },
  { id:"A208",building:"A",floor:2,type:"Standard",price:"3500/เดือน",status:"ไม่ว่าง" },
  { id:"A209",building:"A",floor:2,type:"Standard",price:"400",status:"" },
  { id:"A210",building:"A",floor:2,type:"Standard",price:"400",status:"" },
  { id:"A211",building:"A",floor:2,type:"Standard",price:"3500/เดือน",status:"ไม่ว่าง" },
  { id:"B101",building:"B",floor:1,type:"Standard",price:"400",status:"" },
  { id:"B102",building:"B",floor:1,type:"Standard",price:"400",status:"" },
  { id:"B103",building:"B",floor:1,type:"Standard",price:"400",status:"" },
  { id:"B104",building:"B",floor:1,type:"Standard",price:"400",status:"" },
  { id:"B105",building:"B",floor:1,type:"Standard",price:"400",status:"" },
  { id:"B106",building:"B",floor:1,type:"Standard",price:"400",status:"" },
  { id:"B107",building:"B",floor:1,type:"Standard",price:"400",status:"" },
  { id:"B108",building:"B",floor:1,type:"Standard",price:"400",status:"" },
  { id:"B109",building:"B",floor:1,type:"Standard",price:"400",status:"" },
  { id:"B110",building:"B",floor:1,type:"Standard",price:"400",status:"" },
  { id:"B111",building:"B",floor:1,type:"Standard Twin",price:"500",status:"" },
  { id:"B201",building:"B",floor:2,type:"Standard",price:"400",status:"" },
  { id:"B202",building:"B",floor:2,type:"Standard",price:"400",status:"" },
  { id:"B203",building:"B",floor:2,type:"Standard",price:"400",status:"" },
  { id:"B204",building:"B",floor:2,type:"Standard",price:"400",status:"" },
  { id:"B205",building:"B",floor:2,type:"Standard",price:"400",status:"" },
  { id:"B206",building:"B",floor:2,type:"Standard",price:"400",status:"" },
  { id:"B207",building:"B",floor:2,type:"Standard",price:"400",status:"" },
  { id:"B208",building:"B",floor:2,type:"Standard",price:"400",status:"" },
  { id:"B209",building:"B",floor:2,type:"Standard",price:"400",status:"" },
  { id:"B210",building:"B",floor:2,type:"Standard",price:"400",status:"" },
  { id:"B211",building:"B",floor:2,type:"Standard",price:"400",status:"" },
  { id:"N1",building:"N",floor:1,type:"Standard Twin",price:"600",status:"" },
  { id:"N2",building:"N",floor:1,type:"Standard",price:"500",status:"" },
  { id:"N3",building:"N",floor:1,type:"Standard",price:"500",status:"" },
  { id:"N4",building:"N",floor:1,type:"Standard Twin",price:"600",status:"" },
  { id:"N5",building:"N",floor:1,type:"Standard Twin",price:"600",status:"" },
  { id:"N6",building:"N",floor:1,type:"Standard Twin",price:"600",status:"" },
  { id:"N7",building:"N",floor:1,type:"Standard",price:"500",status:"" },
];

const ISSUE_CATEGORIES = [
  "ระบบไฟฟ้า","ระบบประปา","แอร์/พัดลม","เฟอร์นิเจอร์","ประตู/หน้าต่าง",
  "ห้องน้ำ","พื้น/ผนัง/เพดาน","ระบบอินเทอร์เน็ต","อื่นๆ"
];

const PRIORITY = [
  { label:"ด่วนมาก", color:"#ef4444", bg:"#fef2f2" },
  { label:"ด่วน",    color:"#f97316", bg:"#fff7ed" },
  { label:"ปกติ",   color:"#3b82f6", bg:"#eff6ff" },
];

const STATUS_CONFIG: any = {
  "pending":   { label:"รอดำเนินการ", color:"#f59e0b", dot:"#f59e0b" },
  "inprogress":{ label:"กำลังดำเนินการ", color:"#3b82f6", dot:"#3b82f6" },
  "done":      { label:"เสร็จสิ้น", color:"#22c55e", dot:"#22c55e" },
  "cancel":    { label:"ยกเลิก", color:"#9ca3af", dot:"#9ca3af" },
};

let nextId = 1;

// --- Google Configuration ---
const DISCOVERY_DOCS = ["https://www.googleapis.com/discovery/v1/apis/spreadsheets/v4/rest", "https://www.googleapis.com/discovery/v1/apis/drive/v3/rest"];
const SCOPES = "https://www.googleapis.com/auth/spreadsheets https://www.googleapis.com/auth/drive.file";

export default function App() {
  const [tab, setTab] = useState("list"); // list | form | detail | settings
  const [reports, setReports] = useState<any[]>([]);
  const [selected, setSelected] = useState<any>(null);
  const [filterStatus, setFilterStatus] = useState("all");
  const [filterBuilding, setFilterBuilding] = useState("all");
  const [filterPriority, setFilterPriority] = useState("all");
  const [search, setSearch] = useState("");
  const [toast, setToast] = useState<any>(null);

  // Google State
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [user, setUser] = useState<any>(null);
  const [spreadsheetId, setSpreadsheetId] = useState<string | null>(localStorage.getItem("spreadsheetId"));
  const [clientId, setClientId] = useState(localStorage.getItem("clientId") || "");
  const [apiKey, setApiKey] = useState(localStorage.getItem("apiKey") || "");

  // Form state
  const [form, setForm] = useState({
    roomId:"", category:"", priority:"ปกติ", detail:"", reporter:"", reportDate: new Date().toISOString().split("T")[0]
  });

  const showToast = (msg: string, type="success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 2800);
  };

  // Initialize GAPI
  useEffect(() => {
    const initClient = () => {
      if (!apiKey || !clientId) return;
      gapi.client.init({
        apiKey: apiKey,
        clientId: clientId,
        discoveryDocs: DISCOVERY_DOCS,
        scope: SCOPES,
      }).then(() => {
        const authInstance = gapi.auth2.getAuthInstance();
        setIsLoggedIn(authInstance.isSignedIn.get());
        setUser(authInstance.currentUser.get().getBasicProfile());
        authInstance.isSignedIn.listen((signedIn: boolean) => {
          setIsLoggedIn(signedIn);
          if (signedIn) setUser(authInstance.currentUser.get().getBasicProfile());
        });
      }).catch((err: any) => console.error("GAPI init error", err));
    };
    gapi.load("client:auth2", initClient);
  }, [apiKey, clientId]);

  // Load from Google Sheets
  const syncFromGoogle = async () => {
    if (!isLoggedIn || !spreadsheetId) return;
    try {
      const response = await gapi.client.sheets.spreadsheets.values.get({
        spreadsheetId: spreadsheetId,
        range: "Reports!A2:L",
      });
      const rows = response.result.values;
      if (rows && rows.length > 0) {
        const loadedReports = rows.map((row: any) => ({
          id: parseInt(row[0]),
          roomId: row[1],
          category: row[2],
          priority: row[3],
          detail: row[4],
          reporter: row[5],
          reportDate: row[6],
          status: row[7],
          createdAt: row[8],
          note: row[9] || "",
          room: ROOMS.find(r => r.id === row[1])
        }));
        setReports(loadedReports);
        nextId = Math.max(...loadedReports.map(r => r.id)) + 1;
        showToast("โหลดข้อมูลสำเร็จ ✓");
      }
    } catch (err: any) {
      console.error("Sync error", err);
      showToast("โหลดข้อมูลไม่สำเร็จ", "error");
    }
  };

  // Save to Google Sheets
  const syncToGoogle = async (data = reports) => {
    if (!isLoggedIn || !spreadsheetId) return;
    try {
      const values = data.map(r => [
        r.id, r.roomId, r.category, r.priority, r.detail, r.reporter, r.reportDate, r.status, r.createdAt, r.note
      ]);
      await gapi.client.sheets.spreadsheets.values.update({
        spreadsheetId: spreadsheetId,
        range: "Reports!A2",
        valueInputOption: "RAW",
        resource: { values },
      });
      showToast("บันทึกลง Google Sheet แล้ว ✓");
    } catch (err: any) {
      console.error("Save error", err);
      showToast("บันทึกไม่สำเร็จ", "error");
    }
  };

  const createSpreadsheet = async () => {
    try {
      const res = await gapi.client.sheets.spreadsheets.create({
        resource: {
          properties: { title: "Vipathotel_Repair_Data" },
          sheets: [{ properties: { title: "Reports" } }]
        }
      });
      const id = res.result.spreadsheetId;
      if (id) {
        setSpreadsheetId(id);
        localStorage.setItem("spreadsheetId", id);
        // Add headers
        await gapi.client.sheets.spreadsheets.values.update({
          spreadsheetId: id,
          range: "Reports!A1",
          valueInputOption: "RAW",
          resource: { values: [["ID", "RoomID", "Category", "Priority", "Detail", "Reporter", "Date", "Status", "CreatedAt", "Note"]] },
        });
        showToast("สร้างไฟล์เก็บข้อมูลแล้ว ✓");
      }
    } catch (err) {
      console.error(err);
      showToast("สร้างไฟล์ไม่สำเร็จ", "error");
    }
  };

  const handleLogin = () => gapi.auth2.getAuthInstance().signIn();
  const handleLogout = () => gapi.auth2.getAuthInstance().signOut();

  const submitReport = () => {
    if (!form.roomId || !form.detail.trim() || !form.reporter.trim() || !form.category) {
      showToast("กรุณากรอกข้อมูลให้ครบถ้วน", "error");
      return;
    }
    const room = ROOMS.find(r => r.id === form.roomId);
    const report = {
      id: nextId++,
      ...form,
      room,
      status: "pending",
      createdAt: new Date().toISOString(),
      note: "",
    };
    const newReports = [report, ...reports];
    setReports(newReports);
    setForm({ roomId:"", category:"", priority:"ปกติ", detail:"", reporter:"", reportDate: new Date().toISOString().split("T")[0] });
    setTab("list");
    showToast("แจ้งซ่อมสำเร็จ ✓");
    if (isLoggedIn && spreadsheetId) syncToGoogle(newReports);
  };

  const updateStatus = (id: number, status: string) => {
    const updated = reports.map(r => r.id === id ? { ...r, status } : r);
    setReports(updated);
    if (selected?.id === id) setSelected((prev: any) => ({ ...prev, status }));
    showToast("อัพเดทสถานะแล้ว ✓");
    if (isLoggedIn && spreadsheetId) syncToGoogle(updated);
  };

  const updateNote = (id: number, note: string) => {
    const updated = reports.map(r => r.id === id ? { ...r, note } : r);
    setReports(updated);
    if (selected?.id === id) setSelected((prev: any) => ({ ...prev, note }));
    if (isLoggedIn && spreadsheetId) syncToGoogle(updated);
  };

  const filtered = useMemo(() => {
    return reports.filter(r => {
      if (filterStatus !== "all" && r.status !== filterStatus) return false;
      if (filterBuilding !== "all" && r.room?.building !== filterBuilding) return false;
      if (filterPriority !== "all" && r.priority !== filterPriority) return false;
      if (search && !r.roomId.toLowerCase().includes(search.toLowerCase()) && !r.detail.toLowerCase().includes(search.toLowerCase()) && !r.reporter.toLowerCase().includes(search.toLowerCase())) return false;
      return true;
    });
  }, [reports, filterStatus, filterBuilding, filterPriority, search]);

  const stats = useMemo(() => ({
    total: reports.length,
    pending: reports.filter(r=>r.status==="pending").length,
    inprogress: reports.filter(r=>r.status==="inprogress").length,
    done: reports.filter(r=>r.status==="done").length,
  }), [reports]);

  const getPriorityConfig = (p: string) => PRIORITY.find(x=>x.label===p) || PRIORITY[2];

  const saveSettings = () => {
    localStorage.setItem("clientId", clientId);
    localStorage.setItem("apiKey", apiKey);
    showToast("บันทึกการตั้งค่าแล้ว ✓");
    window.location.reload();
  };

  return (
    <div style={{ fontFamily:"'Sarabun', 'Noto Sans Thai', sans-serif", minHeight:"100vh", background:"#f0f4f8", color:"#1e293b" }}>
      <style>{`
        * { box-sizing: border-box; margin:0; padding:0; }
        ::-webkit-scrollbar { width: 5px; } ::-webkit-scrollbar-track { background:#f1f5f9; } ::-webkit-scrollbar-thumb { background:#cbd5e1; border-radius:3px; }
        input, select, textarea { font-family: inherit; }
        .tab-btn { transition: all .18s; }
        .tab-btn:hover { opacity:.8; }
        .card-hover { transition: transform .15s, box-shadow .15s; cursor:pointer; }
        .card-hover:hover { transform: translateY(-2px); box-shadow: 0 8px 24px rgba(0,0,0,.12)!important; }
        .btn-primary { background:#1d4ed8; color:#fff; border:none; padding:10px 22px; border-radius:8px; font-size:14px; font-family:inherit; cursor:pointer; font-weight:600; transition:background .15s; }
        .btn-primary:hover { background:#1e40af; }
        .btn-secondary { background:#f1f5f9; color:#475569; border:1px solid #e2e8f0; padding:9px 18px; border-radius:8px; font-size:14px; font-family:inherit; cursor:pointer; font-weight:500; transition:background .15s; }
        .btn-secondary:hover { background:#e2e8f0; }
        .toast { position:fixed; bottom:24px; right:24px; padding:13px 20px; border-radius:10px; font-size:14px; font-weight:600; z-index:9999; animation: fadeUp .25s ease; box-shadow:0 4px 20px rgba(0,0,0,.18); }
        @keyframes fadeUp { from{opacity:0;transform:translateY(10px)} to{opacity:1;transform:translateY(0)} }
        .badge { display:inline-flex;align-items:center;gap:5px;padding:3px 10px;border-radius:20px;font-size:11px;font-weight:700;letter-spacing:.3px; }
      `}</style>

      {/* Header */}
      <div style={{ background:"#1e3a5f", color:"#fff", padding:"16px 20px", display:"flex", alignItems:"center", justifyContent:"space-between", boxShadow:"0 2px 12px rgba(0,0,0,.2)" }}>
        <div style={{ display:"flex", alignItems:"center", gap:12 }}>
          <div style={{ width:38, height:38, background:"#3b82f6", borderRadius:10, display:"flex", alignItems:"center", justifyContent:"center", fontSize:18 }}>🔧</div>
          <div>
            <div style={{ fontSize:16, fontWeight:700, letterSpacing:.3 }}>Vipathotel</div>
            <div style={{ fontSize:11, opacity:.7, marginTop:1 }}>ระบบแจ้งซ่อมห้องพัก</div>
          </div>
        </div>
        <div style={{ display:"flex", gap:8 }}>
          {["list","form","settings"].map(t => (
            <button key={t} className="tab-btn" onClick={()=>{setTab(t); setSelected(null);}} style={{ padding:"7px 16px", borderRadius:8, border:"none", cursor:"pointer", fontFamily:"inherit", fontSize:13, fontWeight:600, background: tab===t ? "#3b82f6" : "rgba(255,255,255,.12)", color: tab===t ? "#fff" : "rgba(255,255,255,.8)" }}>
              {t==="list" ? "📋 รายการ" : t==="form" ? "➕ แจ้งซ่อม" : "⚙️ ตั้งค่า"}
            </button>
          ))}
        </div>
      </div>

      {/* Google Sync Bar */}
      <div style={{ background:"#fff", borderBottom:"1px solid #e2e8f0", padding:"8px 20px", display:"flex", justifyContent:"space-between", alignItems:"center" }}>
        <div style={{ display:"flex", alignItems:"center", gap:10 }}>
          <div style={{ width:8, height:8, borderRadius:"50%", background: isLoggedIn ? "#22c55e" : "#ef4444" }}></div>
          <span style={{ fontSize:12, fontWeight:600 }}>{isLoggedIn ? `เชื่อมต่อ Google แล้ว: ${user?.getName()}` : "ยังไม่ได้เชื่อมต่อ Google Drive"}</span>
        </div>
        <div style={{ display:"flex", gap:8 }}>
          {isLoggedIn ? (
            <>
              <button onClick={syncFromGoogle} style={{ padding:"4px 10px", fontSize:11, borderRadius:4, border:"1px solid #e2e8f0", background:"#fff", cursor:"pointer" }}>🔄 ดึงข้อมูล</button>
              <button onClick={handleLogout} style={{ padding:"4px 10px", fontSize:11, borderRadius:4, border:"1px solid #fee2e2", background:"#fef2f2", color:"#dc2626", cursor:"pointer" }}>ออกจากระบบ</button>
            </>
          ) : (
            <button onClick={handleLogin} style={{ padding:"4px 10px", fontSize:11, borderRadius:4, border:"1px solid #3b82f6", background:"#3b82f6", color:"#fff", cursor:"pointer" }}>🔑 เข้าสู่ระบบ</button>
          )}
        </div>
      </div>

      {/* Stats Bar */}
      <div style={{ background:"#fff", borderBottom:"1px solid #e2e8f0", padding:"12px 20px", display:"flex", gap:16, overflowX:"auto" }}>
        {[
          { label:"ทั้งหมด", val:stats.total, color:"#64748b" },
          { label:"รอดำเนินการ", val:stats.pending, color:"#f59e0b" },
          { label:"กำลังดำเนินการ", val:stats.inprogress, color:"#3b82f6" },
          { label:"เสร็จสิ้น", val:stats.done, color:"#22c55e" },
        ].map(s => (
          <div key={s.label} style={{ display:"flex", alignItems:"center", gap:8, padding:"6px 14px", background:"#f8fafc", borderRadius:8, whiteSpace:"nowrap" }}>
            <span style={{ fontSize:20, fontWeight:800, color:s.color }}>{s.val}</span>
            <span style={{ fontSize:12, color:"#64748b", fontWeight:500 }}>{s.label}</span>
          </div>
        ))}
      </div>

      <div style={{ maxWidth:900, margin:"0 auto", padding:"20px 16px" }}>

        {/* SETTINGS TAB */}
        {tab === "settings" && (
          <div style={{ background:"#fff", borderRadius:14, padding:24, boxShadow:"0 2px 12px rgba(0,0,0,.07)" }}>
            <h2 style={{ fontSize:17, fontWeight:700, marginBottom:20, color:"#1e3a5f" }}>⚙️ การตั้งค่า Google API</h2>
            <p style={{ fontSize:13, color:"#64748b", marginBottom:20 }}>กรุณาระบุ Client ID และ API Key จาก Google Cloud Console เพื่อใช้งานการเก็บข้อมูลบน Google Sheets</p>
            
            <div style={{ display:"flex", flexDirection:"column", gap:16 }}>
              <div>
                <label style={{ fontSize:13, fontWeight:600, color:"#374151", display:"block", marginBottom:6 }}>Google Client ID</label>
                <input value={clientId} onChange={e=>setClientId(e.target.value)} placeholder="xxxxx.apps.googleusercontent.com" style={{ width:"100%", padding:"10px 12px", border:"1.5px solid #e2e8f0", borderRadius:8, fontSize:14, outline:"none" }} />
              </div>
              <div>
                <label style={{ fontSize:13, fontWeight:600, color:"#374151", display:"block", marginBottom:6 }}>Google API Key</label>
                <input value={apiKey} onChange={e=>setApiKey(e.target.value)} type="password" placeholder="AIza..." style={{ width:"100%", padding:"10px 12px", border:"1.5px solid #e2e8f0", borderRadius:8, fontSize:14, outline:"none" }} />
              </div>
              {isLoggedIn && (
                <div>
                  <label style={{ fontSize:13, fontWeight:600, color:"#374151", display:"block", marginBottom:6 }}>Spreadsheet ID (เก็บข้อมูล)</label>
                  <div style={{ display:"flex", gap:10 }}>
                    <input value={spreadsheetId || ""} onChange={e=>setSpreadsheetId(e.target.value)} placeholder="รหัสไฟล์ Google Sheet" style={{ flex:1, padding:"10px 12px", border:"1.5px solid #e2e8f0", borderRadius:8, fontSize:14, outline:"none" }} />
                    <button onClick={createSpreadsheet} className="btn-secondary" style={{ padding:"0 15px" }}>สร้างใหม่</button>
                  </div>
                </div>
              )}
            </div>

            <div style={{ marginTop:24, display:"flex", justifyContent:"flex-end" }}>
              <button className="btn-primary" onClick={saveSettings}>บันทึกและรีโหลด</button>
            </div>
          </div>
        )}

        {/* FORM TAB */}
        {tab === "form" && (
          <div style={{ background:"#fff", borderRadius:14, padding:24, boxShadow:"0 2px 12px rgba(0,0,0,.07)" }}>
            <h2 style={{ fontSize:17, fontWeight:700, marginBottom:20, color:"#1e3a5f" }}>📝 แบบฟอร์มแจ้งซ่อม</h2>
            <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:16 }}>
              
              <div style={{ gridColumn:"1/-1" }}>
                <label style={{ fontSize:13, fontWeight:600, color:"#374151", display:"block", marginBottom:6 }}>ห้องพัก <span style={{color:"#ef4444"}}>*</span></label>
                <select value={form.roomId} onChange={e=>setForm(f=>({...f,roomId:e.target.value}))} style={{ width:"100%", padding:"10px 12px", border:"1.5px solid #e2e8f0", borderRadius:8, fontSize:14, background:"#fff", color:"#1e293b" }}>
                  <option value="">-- เลือกห้อง --</option>
                  {["A","B","N"].map(b => (
                    <optgroup key={b} label={`ตึก ${b}`}>
                      {ROOMS.filter(r=>r.building===b).map(r => (
                        <option key={r.id} value={r.id}>{r.id} — {r.type} ({r.status||"ว่าง"})</option>
                      ))}
                    </optgroup>
                  ))}
                </select>
              </div>

              <div>
                <label style={{ fontSize:13, fontWeight:600, color:"#374151", display:"block", marginBottom:6 }}>ประเภทปัญหา <span style={{color:"#ef4444"}}>*</span></label>
                <select value={form.category} onChange={e=>setForm(f=>({...f,category:e.target.value}))} style={{ width:"100%", padding:"10px 12px", border:"1.5px solid #e2e8f0", borderRadius:8, fontSize:14, background:"#fff", color:"#1e293b" }}>
                  <option value="">-- เลือกประเภท --</option>
                  {ISSUE_CATEGORIES.map(c => <option key={c}>{c}</option>)}
                </select>
              </div>

              <div>
                <label style={{ fontSize:13, fontWeight:600, color:"#374151", display:"block", marginBottom:6 }}>ความเร่งด่วน</label>
                <div style={{ display:"flex", gap:8, flexWrap:"wrap" }}>
                  {PRIORITY.map(p => (
                    <button key={p.label} onClick={()=>setForm(f=>({...f,priority:p.label}))} style={{ padding:"7px 16px", borderRadius:20, border:`2px solid ${form.priority===p.label ? p.color : "#e2e8f0"}`, background: form.priority===p.label ? p.bg : "#fff", color: form.priority===p.label ? p.color : "#64748b", fontFamily:"inherit", fontSize:13, fontWeight:600, cursor:"pointer", transition:"all .15s" }}>
                      {p.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label style={{ fontSize:13, fontWeight:600, color:"#374151", display:"block", marginBottom:6 }}>ผู้แจ้ง <span style={{color:"#ef4444"}}>*</span></label>
                <input value={form.reporter} onChange={e=>setForm(f=>({...f,reporter:e.target.value}))} placeholder="ชื่อผู้แจ้ง" style={{ width:"100%", padding:"10px 12px", border:"1.5px solid #e2e8f0", borderRadius:8, fontSize:14, outline:"none" }} />
              </div>

              <div>
                <label style={{ fontSize:13, fontWeight:600, color:"#374151", display:"block", marginBottom:6 }}>วันที่แจ้ง</label>
                <input type="date" value={form.reportDate} onChange={e=>setForm(f=>({...f,reportDate:e.target.value}))} style={{ width:"100%", padding:"10px 12px", border:"1.5px solid #e2e8f0", borderRadius:8, fontSize:14, outline:"none" }} />
              </div>

              <div style={{ gridColumn:"1/-1" }}>
                <label style={{ fontSize:13, fontWeight:600, color:"#374151", display:"block", marginBottom:6 }}>รายละเอียดปัญหา <span style={{color:"#ef4444"}}>*</span></label>
                <textarea value={form.detail} onChange={e=>setForm(f=>({...f,detail:e.target.value}))} placeholder="อธิบายปัญหาที่พบ..." rows={4} style={{ width:"100%", padding:"10px 12px", border:"1.5px solid #e2e8f0", borderRadius:8, fontSize:14, resize:"vertical", outline:"none" }} />
              </div>
            </div>

            <div style={{ display:"flex", gap:10, marginTop:20, justifyContent:"flex-end" }}>
              <button className="btn-secondary" onClick={()=>setTab("list")}>ยกเลิก</button>
              <button className="btn-primary" onClick={submitReport}>✓ ส่งแจ้งซ่อม</button>
            </div>
          </div>
        )}

        {/* LIST TAB */}
        {tab === "list" && !selected && (
          <div>
            {/* Filters */}
            <div style={{ background:"#fff", borderRadius:12, padding:"14px 16px", marginBottom:16, boxShadow:"0 1px 6px rgba(0,0,0,.06)" }}>
              <div style={{ display:"flex", gap:10, flexWrap:"wrap", alignItems:"center" }}>
                <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="🔍 ค้นหาห้อง / ปัญหา / ผู้แจ้ง" style={{ flex:1, minWidth:160, padding:"8px 12px", border:"1.5px solid #e2e8f0", borderRadius:8, fontSize:13, outline:"none" }} />
                
                <select value={filterBuilding} onChange={e=>setFilterBuilding(e.target.value)} style={{ padding:"8px 12px", border:"1.5px solid #e2e8f0", borderRadius:8, fontSize:13, background:"#fff", outline:"none" }}>
                  <option value="all">ทุกตึก</option>
                  <option value="A">ตึก A</option>
                  <option value="B">ตึก B</option>
                  <option value="N">ตึก N</option>
                </select>

                <select value={filterStatus} onChange={e=>setFilterStatus(e.target.value)} style={{ padding:"8px 12px", border:"1.5px solid #e2e8f0", borderRadius:8, fontSize:13, background:"#fff", outline:"none" }}>
                  <option value="all">ทุกสถานะ</option>
                  {Object.entries(STATUS_CONFIG).map(([k,v]: any) => <option key={k} value={k}>{v.label}</option>)}
                </select>

                <select value={filterPriority} onChange={e=>setFilterPriority(e.target.value)} style={{ padding:"8px 12px", border:"1.5px solid #e2e8f0", borderRadius:8, fontSize:13, background:"#fff", outline:"none" }}>
                  <option value="all">ทุกระดับ</option>
                  {PRIORITY.map(p => <option key={p.label} value={p.label}>{p.label}</option>)}
                </select>
              </div>
            </div>

            {filtered.length === 0 ? (
              <div style={{ textAlign:"center", padding:"60px 20px", color:"#94a3b8" }}>
                <div style={{ fontSize:40, marginBottom:12 }}>🔧</div>
                <div style={{ fontSize:15, fontWeight:600 }}>{reports.length === 0 ? "ยังไม่มีรายการแจ้งซ่อม" : "ไม่พบรายการที่ตรงเงื่อนไข"}</div>
                {reports.length === 0 && <button className="btn-primary" onClick={()=>setTab("form")} style={{ marginTop:16 }}>➕ แจ้งซ่อมรายการแรก</button>}
              </div>
            ) : (
              <div style={{ display:"flex", flexDirection:"column", gap:10 }}>
                {filtered.map(r => {
                  const sc = STATUS_CONFIG[r.status];
                  const pc = getPriorityConfig(r.priority);
                  return (
                    <div key={r.id} className="card-hover" onClick={()=>setSelected(r)} style={{ background:"#fff", borderRadius:12, padding:"14px 16px", boxShadow:"0 1px 6px rgba(0,0,0,.07)", display:"flex", alignItems:"center", gap:14, borderLeft:`4px solid ${pc.color}` }}>
                      <div style={{ width:44, height:44, borderRadius:10, background:"#eff6ff", display:"flex", alignItems:"center", justifyContent:"center", fontSize:18, flexShrink:0 }}>
                        {r.category==="ระบบไฟฟ้า"?"⚡":r.category==="ระบบประปา"?"🚿":r.category==="แอร์/พัดลม"?"❄️":r.category==="เฟอร์นิเจอร์"?"🪑":r.category==="ห้องน้ำ"?"🚻":"🔧"}
                      </div>
                      <div style={{ flex:1, minWidth:0 }}>
                        <div style={{ display:"flex", alignItems:"center", gap:8, flexWrap:"wrap" }}>
                          <span style={{ fontWeight:700, fontSize:15 }}>ห้อง {r.roomId}</span>
                          <span style={{ fontSize:12, color:"#64748b" }}>ตึก {r.room?.building} | {r.category}</span>
                          <span className="badge" style={{ background:pc.bg, color:pc.color }}>{r.priority}</span>
                        </div>
                        <div style={{ fontSize:13, color:"#475569", marginTop:3, overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>{r.detail}</div>
                        <div style={{ fontSize:11, color:"#94a3b8", marginTop:2 }}>แจ้งโดย {r.reporter} • {r.reportDate}</div>
                      </div>
                      <div style={{ flexShrink:0, textAlign:"center" }}>
                        <span className="badge" style={{ background:`${sc.dot}18`, color:sc.dot, border:`1px solid ${sc.dot}30` }}>
                          <span style={{ width:6, height:6, borderRadius:"50%", background:sc.dot, display:"inline-block" }}></span>
                          {sc.label}
                        </span>
                        <div style={{ fontSize:11, color:"#cbd5e1", marginTop:4 }}>#{r.id}</div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* DETAIL VIEW */}
        {tab === "list" && selected && (() => {
          const r = selected;
          const sc = STATUS_CONFIG[r.status];
          const pc = getPriorityConfig(r.priority);
          return (
            <div>
              <button className="btn-secondary" onClick={()=>setSelected(null)} style={{ marginBottom:14, display:"flex", alignItems:"center", gap:6 }}>← กลับรายการ</button>
              <div style={{ background:"#fff", borderRadius:14, padding:24, boxShadow:"0 2px 12px rgba(0,0,0,.08)", borderTop:`4px solid ${pc.color}` }}>
                <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", flexWrap:"wrap", gap:10, marginBottom:20 }}>
                  <div>
                    <div style={{ fontSize:20, fontWeight:800, color:"#1e3a5f" }}>ห้อง {r.roomId} — {r.category}</div>
                    <div style={{ fontSize:13, color:"#64748b", marginTop:4 }}>#{r.id} • แจ้งโดย {r.reporter} • {r.reportDate}</div>
                  </div>
                  <span className="badge" style={{ background:pc.bg, color:pc.color, fontSize:13, padding:"5px 14px" }}>{r.priority}</span>
                </div>

                <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:14, marginBottom:20 }}>
                  {[
                    { label:"ตึก", val:r.room?.building },
                    { label:"ชั้น", val:r.room?.floor },
                    { label:"ประเภทห้อง", val:r.room?.type },
                    { label:"ราคา", val:`${r.room?.price} ฿` },
                    { label:"สถานะห้อง", val:r.room?.status || "ว่าง" },
                    { label:"ประเภทปัญหา", val:r.category },
                  ].map(item => (
                    <div key={item.label} style={{ background:"#f8fafc", borderRadius:8, padding:"10px 14px" }}>
                      <div style={{ fontSize:11, color:"#94a3b8", fontWeight:600, marginBottom:3 }}>{item.label}</div>
                      <div style={{ fontSize:14, fontWeight:600, color:"#1e293b" }}>{item.val}</div>
                    </div>
                  ))}
                </div>

                <div style={{ background:"#fffbeb", border:"1px solid #fde68a", borderRadius:10, padding:"12px 16px", marginBottom:20 }}>
                  <div style={{ fontSize:12, color:"#92400e", fontWeight:700, marginBottom:6 }}>รายละเอียดปัญหา</div>
                  <div style={{ fontSize:14, color:"#78350f", lineHeight:1.6 }}>{r.detail}</div>
                </div>

                <div style={{ marginBottom:20 }}>
                  <div style={{ fontSize:13, fontWeight:700, color:"#374151", marginBottom:10 }}>อัพเดทสถานะ</div>
                  <div style={{ display:"flex", gap:8, flexWrap:"wrap" }}>
                    {Object.entries(STATUS_CONFIG).map(([k,v]: any) => (
                      <button key={k} onClick={()=>updateStatus(r.id, k)} style={{ padding:"8px 18px", borderRadius:8, border:`2px solid ${r.status===k ? v.dot : "#e2e8f0"}`, background: r.status===k ? `${v.dot}18` : "#fff", color: r.status===k ? v.dot : "#64748b", fontFamily:"inherit", fontSize:13, fontWeight:600, cursor:"pointer", transition:"all .15s" }}>
                        {r.status===k && "✓ "}{v.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <div style={{ fontSize:13, fontWeight:700, color:"#374151", marginBottom:8 }}>หมายเหตุ / บันทึกช่าง</div>
                  <textarea defaultValue={r.note} onBlur={e=>updateNote(r.id, e.target.value)} placeholder="บันทึกการดำเนินการ, ชิ้นส่วนที่ใช้, วันที่แล้วเสร็จ..." rows={3} style={{ width:"100%", padding:"10px 12px", border:"1.5px solid #e2e8f0", borderRadius:8, fontSize:13, resize:"vertical", outline:"none", fontFamily:"inherit" }} />
                </div>
              </div>
            </div>
          );
        })()}
      </div>

      {toast && (
        <div className="toast" style={{ background: toast.type==="error" ? "#fee2e2" : "#dcfce7", color: toast.type==="error" ? "#dc2626" : "#15803d" }}>
          {toast.type==="error" ? "⚠️" : "✓"} {toast.msg}
        </div>
      )}
    </div>
  );
}
