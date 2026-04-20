import { useEffect, useState } from "react";

function prettyJson(value) {
  return JSON.stringify(value, null, 2);
}

function gapClass(gap) {
  if (gap > 0) return "badge badge-danger";
  if (gap === 0) return "badge badge-good";
  return "badge badge-neutral";
}

export default function App() {
  const [activeView, setActiveView] = useState("overview");
  const [apiBase, setApiBase] = useState("http://127.0.0.1:8000");
  const [token, setToken] = useState("");
  const [tenantId, setTenantId] = useState("");
  const [status, setStatus] = useState("");

  const [forecastDate, setForecastDate] = useState(new Date().toISOString().slice(0, 10));
  const [forecastRows, setForecastRows] = useState([]);
  const [staffScheduleRows, setStaffScheduleRows] = useState([]);
  const [staffPayrollRows, setStaffPayrollRows] = useState([]);

  const [attendanceChildId, setAttendanceChildId] = useState("");
  const [attendanceStaffId, setAttendanceStaffId] = useState("");
  const [attendanceMethod, setAttendanceMethod] = useState("tablet");
  const [attendanceType, setAttendanceType] = useState("check_in");
  const [attendanceRows, setAttendanceRows] = useState([]);

  const [bookingChildId, setBookingChildId] = useState("");
  const [bookingClassroomId, setBookingClassroomId] = useState("");
  const [bookingStartAt, setBookingStartAt] = useState("");
  const [bookingEndAt, setBookingEndAt] = useState("");
  const [bookingType, setBookingType] = useState("full_time");
  const [bookings, setBookings] = useState([]);

  const [msgChildId, setMsgChildId] = useState("");
  const [msgType, setMsgType] = useState("update");
  const [msgBody, setMsgBody] = useState("");
  const [messages, setMessages] = useState([]);

  const [debugOut, setDebugOut] = useState("");
  const [isMockMode, setIsMockMode] = useState(true);

  async function api(path, options = {}) {
    const headers = {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(tenantId ? { "X-Tenant-Id": tenantId } : {}),
      ...(options.headers || {})
    };
    const res = await fetch(`${apiBase}${path}`, { ...options, headers });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data.detail || `HTTP ${res.status}`);
    }
    return data;
  }

  async function loadBookings() {
    try {
      const rows = await api("/api/daycare/bookings");
      setBookings(rows);
    } catch (err) {
      setStatus(`Bookings load failed: ${err.message}`);
    }
  }

  async function loadMessages() {
    try {
      const rows = await api("/api/daycare/communications/messages");
      setMessages(rows);
    } catch (err) {
      setStatus(`Messages load failed: ${err.message}`);
    }
  }

  function loadMockData() {
    const today = new Date().toISOString().slice(0, 10);
    setForecastDate(today);
    setForecastRows([
      {
        date: today,
        classroom_id: "c1",
        classroom_name: "Infant Room",
        ratio_children_per_staff: 4,
        predicted_attendance: 11,
        required_staff: 3,
        scheduled_staff: 2,
        gap: 1,
        method: "mock_forecast_v1"
      },
      {
        date: today,
        classroom_id: "c2",
        classroom_name: "Toddler Room",
        ratio_children_per_staff: 6,
        predicted_attendance: 18,
        required_staff: 3,
        scheduled_staff: 3,
        gap: 0,
        method: "mock_forecast_v1"
      },
      {
        date: today,
        classroom_id: "c3",
        classroom_name: "Pre-K Room",
        ratio_children_per_staff: 10,
        predicted_attendance: 21,
        required_staff: 3,
        scheduled_staff: 4,
        gap: -1,
        method: "mock_forecast_v1"
      }
    ]);
    setStaffScheduleRows([
      {
        id: "s1",
        staff_name: "Emma Johnson",
        employment_type: "full_time",
        classroom_name: "Infant Room",
        start_at: `${today}T07:30:00Z`,
        end_at: `${today}T15:30:00Z`,
        status: "scheduled",
        swap_candidate: "No"
      },
      {
        id: "s2",
        staff_name: "Noah Kim",
        employment_type: "part_time",
        classroom_name: "Toddler Room",
        start_at: `${today}T09:00:00Z`,
        end_at: `${today}T13:00:00Z`,
        status: "scheduled",
        swap_candidate: "Yes"
      },
      {
        id: "s3",
        staff_name: "Sophia Patel",
        employment_type: "full_time",
        classroom_name: "Pre-K Room",
        start_at: `${today}T08:00:00Z`,
        end_at: `${today}T16:00:00Z`,
        status: "swapped",
        swap_candidate: "No"
      },
      {
        id: "s4",
        staff_name: "Liam Martinez",
        employment_type: "part_time",
        classroom_name: "Infant Room",
        start_at: `${today}T12:00:00Z`,
        end_at: `${today}T17:00:00Z`,
        status: "pending_swap",
        swap_candidate: "Yes"
      }
    ]);
    setStaffPayrollRows([
      {
        id: "p1",
        staff_name: "Emma Johnson",
        pay_period: "Apr 14 - Apr 20",
        regular_hours: 40,
        overtime_hours: 2,
        hourly_rate: 28.5,
        gross_pay: 1254
      },
      {
        id: "p2",
        staff_name: "Noah Kim",
        pay_period: "Apr 14 - Apr 20",
        regular_hours: 24,
        overtime_hours: 0,
        hourly_rate: 24,
        gross_pay: 576
      },
      {
        id: "p3",
        staff_name: "Sophia Patel",
        pay_period: "Apr 14 - Apr 20",
        regular_hours: 40,
        overtime_hours: 1.5,
        hourly_rate: 31,
        gross_pay: 1317.75
      },
      {
        id: "p4",
        staff_name: "Liam Martinez",
        pay_period: "Apr 14 - Apr 20",
        regular_hours: 28,
        overtime_hours: 3,
        hourly_rate: 23,
        gross_pay: 713
      }
    ]);

    setAttendanceRows([
      {
        id: "a1",
        child_id: "child-001",
        event_type: "check_in",
        method: "qr",
        occurred_at: `${today}T08:03:00Z`,
        note: "Arrived with parent"
      },
      {
        id: "a2",
        child_id: "child-014",
        event_type: "check_in",
        method: "pin",
        occurred_at: `${today}T08:16:00Z`,
        note: ""
      },
      {
        id: "a3",
        child_id: "child-009",
        event_type: "check_out",
        method: "tablet",
        occurred_at: `${today}T15:42:00Z`,
        note: "Picked up by guardian"
      }
    ]);

    setBookings([
      {
        id: "b1",
        child_id: "child-001",
        classroom_id: "c1",
        booking_type: "full_time",
        start_at: `${today}T08:00:00Z`,
        end_at: `${today}T16:30:00Z`
      },
      {
        id: "b2",
        child_id: "child-014",
        classroom_id: "c2",
        booking_type: "part_time",
        start_at: `${today}T09:00:00Z`,
        end_at: `${today}T13:00:00Z`
      },
      {
        id: "b3",
        child_id: "child-021",
        classroom_id: "c3",
        booking_type: "drop_in",
        start_at: `${today}T10:30:00Z`,
        end_at: `${today}T14:30:00Z`
      }
    ]);

    setMessages([
      {
        id: "m1",
        child_id: "child-001",
        message_type: "daily_report",
        body: "Napped 70 mins, ate lunch well, enjoyed sensory play.",
        created_at: `${today}T12:30:00Z`
      },
      {
        id: "m2",
        child_id: "child-014",
        message_type: "update",
        body: "Outdoor play moved indoors due to rain.",
        created_at: `${today}T13:15:00Z`
      },
      {
        id: "m3",
        child_id: "child-021",
        message_type: "alert",
        body: "Please bring extra clothes for water activity tomorrow.",
        created_at: `${today}T14:10:00Z`
      }
    ]);

    setAttendanceChildId("child-001");
    setAttendanceStaffId("staff-100");
    setBookingChildId("child-001");
    setBookingClassroomId("c1");
    setBookingStartAt(`${today}T08:00:00Z`);
    setBookingEndAt(`${today}T16:30:00Z`);
    setMsgChildId("child-001");
    setMsgBody("Today we had music circle and art time.");
    setIsMockMode(true);
    setStatus("Mock data loaded for all modules.");
    setDebugOut(
      prettyJson({
        mode: "mock",
        loaded: ["staffing", "staff_schedule", "staff_payroll", "attendance", "bookings", "communications"]
      })
    );
  }

  async function runForecast() {
    setStatus("Loading staffing forecast...");
    try {
      const rows = await api(`/api/daycare/staffing/forecast?for_date=${forecastDate}`);
      setForecastRows(rows);
      setStatus("Forecast loaded.");
    } catch (err) {
      setStatus(`Forecast failed: ${err.message}`);
    }
  }

  async function submitAttendance() {
    setStatus("Saving attendance event...");
    try {
      const body = {
        child_id: attendanceChildId,
        recorded_by_staff_id: attendanceStaffId || null,
        event_type: attendanceType,
        method: attendanceMethod
      };
      const out = await api("/api/daycare/attendance/events", { method: "POST", body: JSON.stringify(body) });
      setDebugOut(prettyJson(out));
      setAttendanceRows((prev) => [
        {
          id: out.id || crypto.randomUUID(),
          child_id: body.child_id,
          event_type: body.event_type,
          method: body.method,
          occurred_at: out.occurred_at || new Date().toISOString(),
          note: out.note || ""
        },
        ...prev
      ]);
      setStatus("Attendance event saved.");
      setIsMockMode(false);
    } catch (err) {
      setStatus(`Attendance failed: ${err.message}`);
    }
  }

  async function submitBooking() {
    setStatus("Creating booking...");
    try {
      const body = {
        child_id: bookingChildId,
        classroom_id: bookingClassroomId,
        start_at: bookingStartAt,
        end_at: bookingEndAt,
        booking_type: bookingType
      };
      const out = await api("/api/daycare/bookings", { method: "POST", body: JSON.stringify(body) });
      setDebugOut(prettyJson(out));
      setStatus("Booking created.");
      await loadBookings();
      setIsMockMode(false);
    } catch (err) {
      setStatus(`Booking failed: ${err.message}`);
    }
  }

  async function submitMessage() {
    setStatus("Sending message...");
    try {
      const body = { child_id: msgChildId, message_type: msgType, body: msgBody };
      const out = await api("/api/daycare/communications/messages", { method: "POST", body: JSON.stringify(body) });
      setDebugOut(prettyJson(out));
      setMsgBody("");
      setStatus("Message sent.");
      await loadMessages();
      setIsMockMode(false);
    } catch (err) {
      setStatus(`Message failed: ${err.message}`);
    }
  }

  async function checkHealth() {
    setStatus("Checking API...");
    try {
      const out = await api("/api/health");
      setDebugOut(prettyJson(out));
      setStatus("API healthy.");
    } catch (err) {
      setStatus(`Health check failed: ${err.message}`);
    }
  }

  useEffect(() => {
    loadMockData();
  }, []);

  useEffect(() => {
    if (!token) return;
    loadBookings();
    loadMessages();
  }, [token, tenantId]);

  const staffingRisk = forecastRows.filter((r) => r.gap > 0).length;
  const totalRequired = forecastRows.reduce((sum, r) => sum + r.required_staff, 0);
  const totalScheduled = forecastRows.reduce((sum, r) => sum + r.scheduled_staff, 0);

  return (
    <div className="shell">
      <aside className="sidebar">
        <div className="brand">
          <h1>KidCare Ops</h1>
          <p>Daycare Scheduling Suite</p>
        </div>
        <nav>
          <button className={`sidebtn ${activeView === "overview" ? "active" : ""}`} onClick={() => setActiveView("overview")}>
            Overview
          </button>
          <button className={`sidebtn ${activeView === "staffing" ? "active" : ""}`} onClick={() => setActiveView("staffing")}>
            Staffing
          </button>
          <button className={`sidebtn ${activeView === "staffSchedule" ? "active" : ""}`} onClick={() => setActiveView("staffSchedule")}>
            Staff Schedule
          </button>
          <button className={`sidebtn ${activeView === "staffPayroll" ? "active" : ""}`} onClick={() => setActiveView("staffPayroll")}>
            Staff Payroll
          </button>
          <button className={`sidebtn ${activeView === "attendance" ? "active" : ""}`} onClick={() => setActiveView("attendance")}>
            Attendance
          </button>
          <button className={`sidebtn ${activeView === "bookings" ? "active" : ""}`} onClick={() => setActiveView("bookings")}>
            Bookings
          </button>
          <button className={`sidebtn ${activeView === "comms" ? "active" : ""}`} onClick={() => setActiveView("comms")}>
            Parent Comms
          </button>
        </nav>
      </aside>

      <main className="main">
        {activeView === "overview" && (
          <>
            <section className="kpis">
              <article className="kpi">
                <h3>Bookings</h3>
                <strong>{bookings.length}</strong>
              </article>
              <article className="kpi">
                <h3>Messages</h3>
                <strong>{messages.length}</strong>
              </article>
              <article className="kpi">
                <h3>Staffing Risk Rooms</h3>
                <strong>{staffingRisk}</strong>
              </article>
              <article className="kpi">
              <h3>Required vs Scheduled</h3>
              <strong>
                {totalRequired} / {totalScheduled}
              </strong>
            </article>
            <article className="kpi">
              <h3>Mode</h3>
              <strong>{isMockMode ? "Mock" : "Live API"}</strong>
            </article>
          </section>

            <section className="panel">
              <h3>Connection</h3>
              <div className="grid3">
                <label>
                  API Base URL
                  <input value={apiBase} onChange={(e) => setApiBase(e.target.value)} placeholder="http://127.0.0.1:8000" />
                </label>
                <label>
                  Tenant ID
                  <input value={tenantId} onChange={(e) => setTenantId(e.target.value)} placeholder="tenant uuid" />
                </label>
                <label>
                  Bearer Token
                  <input value={token} onChange={(e) => setToken(e.target.value)} placeholder="paste JWT token" />
                </label>
              </div>
            </section>

            <section className="panel">
              <h3>Overall Status</h3>
              <p className="status">{status || "Ready."}</p>
              <pre>{debugOut || "{}"}</pre>
            </section>
          </>
        )}

        {activeView === "staffing" && (
          <section className="panel">
          <div className="panel-title">
            <h3>Staff Scheduling & Ratios</h3>
            <div className="row">
              <label>
                Forecast Date
                <input type="date" value={forecastDate} onChange={(e) => setForecastDate(e.target.value)} />
              </label>
              <button onClick={runForecast}>Run Forecast</button>
            </div>
          </div>
          <table>
            <thead>
              <tr>
                <th>Classroom</th>
                <th>Ratio</th>
                <th>Predicted Attendance</th>
                <th>Required Staff</th>
                <th>Scheduled Staff</th>
                <th>Gap</th>
              </tr>
            </thead>
            <tbody>
              {forecastRows.map((r) => (
                <tr key={r.classroom_id}>
                  <td>{r.classroom_name}</td>
                  <td>1:{r.ratio_children_per_staff}</td>
                  <td>{r.predicted_attendance}</td>
                  <td>{r.required_staff}</td>
                  <td>{r.scheduled_staff}</td>
                  <td>
                    <span className={gapClass(r.gap)}>{r.gap}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          </section>
        )}

        {activeView === "attendance" && (
          <section className="panel">
            <h3>Check-In / Check-Out</h3>
            <div className="grid4">
              <label>
                Child ID
                <input value={attendanceChildId} onChange={(e) => setAttendanceChildId(e.target.value)} />
              </label>
              <label>
                Staff ID (optional)
                <input value={attendanceStaffId} onChange={(e) => setAttendanceStaffId(e.target.value)} />
              </label>
              <label>
                Event Type
                <select value={attendanceType} onChange={(e) => setAttendanceType(e.target.value)}>
                  <option value="check_in">check_in</option>
                  <option value="check_out">check_out</option>
                </select>
              </label>
              <label>
                Method
                <select value={attendanceMethod} onChange={(e) => setAttendanceMethod(e.target.value)}>
                  <option value="tablet">tablet</option>
                  <option value="pin">pin</option>
                  <option value="qr">qr</option>
                </select>
              </label>
            </div>
            <button onClick={submitAttendance}>Submit Attendance Event</button>
            <table>
              <thead>
                <tr>
                  <th>Child</th>
                  <th>Event</th>
                  <th>Method</th>
                  <th>Time</th>
                  <th>Note</th>
                </tr>
              </thead>
              <tbody>
                {attendanceRows.map((row) => (
                  <tr key={row.id}>
                    <td>{row.child_id}</td>
                    <td>{row.event_type}</td>
                    <td>{row.method}</td>
                    <td>{new Date(row.occurred_at).toLocaleString()}</td>
                    <td>{row.note || "-"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        )}

        {activeView === "staffSchedule" && (
          <section className="panel">
            <h3>Staff Schedule</h3>
            <table>
              <thead>
                <tr>
                  <th>Staff</th>
                  <th>Employment</th>
                  <th>Classroom</th>
                  <th>Shift Start</th>
                  <th>Shift End</th>
                  <th>Status</th>
                  <th>Swap Candidate</th>
                </tr>
              </thead>
              <tbody>
                {staffScheduleRows.map((row) => (
                  <tr key={row.id}>
                    <td>{row.staff_name}</td>
                    <td>{row.employment_type}</td>
                    <td>{row.classroom_name}</td>
                    <td>{new Date(row.start_at).toLocaleString()}</td>
                    <td>{new Date(row.end_at).toLocaleString()}</td>
                    <td>{row.status}</td>
                    <td>{row.swap_candidate}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        )}

        {activeView === "staffPayroll" && (
          <section className="panel">
            <h3>Staff Payroll</h3>
            <table>
              <thead>
                <tr>
                  <th>Staff</th>
                  <th>Pay Period</th>
                  <th>Regular Hours</th>
                  <th>Overtime Hours</th>
                  <th>Hourly Rate</th>
                  <th>Gross Pay</th>
                </tr>
              </thead>
              <tbody>
                {staffPayrollRows.map((row) => (
                  <tr key={row.id}>
                    <td>{row.staff_name}</td>
                    <td>{row.pay_period}</td>
                    <td>{row.regular_hours}</td>
                    <td>{row.overtime_hours}</td>
                    <td>${row.hourly_rate.toFixed(2)}</td>
                    <td>${row.gross_pay.toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        )}

        {activeView === "bookings" && (
          <section className="panel">
          <h3>Flexible Booking</h3>
          <div className="grid5">
            <label>
              Child ID
              <input value={bookingChildId} onChange={(e) => setBookingChildId(e.target.value)} />
            </label>
            <label>
              Classroom ID
              <input value={bookingClassroomId} onChange={(e) => setBookingClassroomId(e.target.value)} />
            </label>
            <label>
              Start (ISO datetime)
              <input value={bookingStartAt} onChange={(e) => setBookingStartAt(e.target.value)} placeholder="2026-04-21T08:00:00Z" />
            </label>
            <label>
              End (ISO datetime)
              <input value={bookingEndAt} onChange={(e) => setBookingEndAt(e.target.value)} placeholder="2026-04-21T16:00:00Z" />
            </label>
            <label>
              Type
              <select value={bookingType} onChange={(e) => setBookingType(e.target.value)}>
                <option value="full_time">full_time</option>
                <option value="part_time">part_time</option>
                <option value="drop_in">drop_in</option>
              </select>
            </label>
          </div>
          <button onClick={submitBooking}>Create Booking</button>
          <table>
            <thead>
              <tr>
                <th>Child</th>
                <th>Classroom</th>
                <th>Type</th>
                <th>Start</th>
                <th>End</th>
              </tr>
            </thead>
            <tbody>
              {bookings.map((b) => (
                <tr key={b.id}>
                  <td>{b.child_id}</td>
                  <td>{b.classroom_id}</td>
                  <td>{b.booking_type}</td>
                  <td>{new Date(b.start_at).toLocaleString()}</td>
                  <td>{new Date(b.end_at).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
          </section>
        )}

        {activeView === "comms" && (
          <section className="panel">
          <h3>Parent Communication</h3>
          <div className="grid3">
            <label>
              Child ID
              <input value={msgChildId} onChange={(e) => setMsgChildId(e.target.value)} />
            </label>
            <label>
              Message Type
              <select value={msgType} onChange={(e) => setMsgType(e.target.value)}>
                <option value="update">update</option>
                <option value="daily_report">daily_report</option>
                <option value="alert">alert</option>
              </select>
            </label>
            <label>
              Message
              <input value={msgBody} onChange={(e) => setMsgBody(e.target.value)} />
            </label>
          </div>
          <button onClick={submitMessage}>Send Message</button>
          <table>
            <thead>
              <tr>
                <th>Child</th>
                <th>Type</th>
                <th>Body</th>
                <th>Created</th>
              </tr>
            </thead>
            <tbody>
              {messages.map((m) => (
                <tr key={m.id}>
                  <td>{m.child_id}</td>
                  <td>{m.message_type}</td>
                  <td>{m.body}</td>
                  <td>{new Date(m.created_at).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
          </section>
        )}
      </main>
    </div>
  );
}
