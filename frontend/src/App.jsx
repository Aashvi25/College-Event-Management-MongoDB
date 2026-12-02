
import React, { useEffect, useState } from "react";

const API = "http://localhost:5000/api";

export default function App() {
  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("user")) || null;
    } catch {
      return null;
    }
  });

  const [token, setToken] = useState(() => localStorage.getItem("token") || "");
  const [page, setPage] = useState("Dashboard");
  const [events, setEvents] = useState([]);
  const [registrations, setRegistrations] = useState([]);
  const [participants, setParticipants] = useState([]);
  const [selectedEvent, setSelectedEvent] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const [authMode, setAuthMode] = useState("login");
  const [auth, setAuth] = useState({
    name: "", email: "", mobile: "", password: ""
  });

  const [form, setForm] = useState({
    title: "",
    category: "Cultural",
    date: "",
    time: "",
    venue: "",
    capacity: "",
    description: ""
  });

  const isAdmin = user?.role === "admin";

  async function request(url, options = {}) {
    const response = await fetch(API + url, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...options.headers
      }
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      throw new Error(data.message || "Something went wrong");
    }

    return data;
  }

  async function loadEvents() {
    try {
      const data = await request("/events");
      setEvents(Array.isArray(data) ? data : data.events || []);
    } catch (error) {
      setMessage(error.message);
    }
  }

  async function loadRegistrations() {
    try {
      const data = await request("/registrations/my");
      setRegistrations(Array.isArray(data) ? data : []);
    } catch (error) {
      setMessage(error.message);
    }
  }

  async function loadParticipants(eventId) {
    if (!eventId) return;

    setLoading(true);
    setSelectedEvent(eventId);

    try {
      const data = await request(`/registrations/event/${eventId}`);
      setParticipants(Array.isArray(data) ? data : []);
      setMessage("");
    } catch (error) {
      setParticipants([]);
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (user && token) {
      loadEvents();
      if (user.role === "student") loadRegistrations();
    }
  }, [user, token]);

  async function handleAuth(e) {
    e.preventDefault();
    setLoading(true);
    setMessage("");

    try {
      const endpoint =
        authMode === "login" ? "/auth/login" : "/auth/register";

      const body = authMode === "login"
        ? { email: auth.email, password: auth.password }
        : auth;

      const response = await fetch(API + endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body)
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Login failed");
      }

      const receivedToken = data.token || data.accessToken;
      const receivedUser = data.user || data;

      if (!receivedToken || !receivedUser.role) {
        throw new Error("Login response ma token/user details malti nathi.");
      }

      localStorage.setItem("token", receivedToken);
      localStorage.setItem("user", JSON.stringify(receivedUser));

      setToken(receivedToken);
      setUser(receivedUser);
      setPage("Dashboard");
      setMessage("Login successful!");
    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  }

  function logout() {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setToken("");
    setUser(null);
    setEvents([]);
    setRegistrations([]);
    setParticipants([]);
    setPage("Dashboard");
    setMessage("");
  }

  async function createEvent(e) {
    e.preventDefault();
    setLoading(true);

    try {
      await request("/events", {
        method: "POST",
        body: JSON.stringify({
          ...form,
          capacity: Number(form.capacity)
        })
      });

      setMessage("Event created successfully!");

      setForm({
        title: "",
        category: "Cultural",
        date: "",
        time: "",
        venue: "",
        capacity: "",
        description: ""
      });

      await loadEvents();
      setPage("Manage Events");
    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  }

  async function deleteEvent(id) {
    if (!window.confirm("Are you sure you want to delete this event?")) return;

    try {
      await request(`/events/${id}`, { method: "DELETE" });
      setMessage("Event deleted successfully!");
      await loadEvents();
    } catch (error) {
      setMessage(error.message);
    }
  }

  async function registerEvent(id) {
    try {
      await request(`/registrations/${id}`, { method: "POST" });
      setMessage("Successfully registered for event!");
      await loadRegistrations();
    } catch (error) {
      setMessage(error.message);
    }
  }

  const registeredIds = registrations.map(r =>
    String(r.event?._id || r.event)
  );

  const menu = isAdmin
    ? ["Dashboard", "Manage Events", "Add Event", "Student Registrations", "My Profile"]
    : ["Dashboard", "View Events", "My Registrations", "My Profile"];

  if (!user) {
    return (
      <div style={styles.authPage}>
        <form style={styles.authCard} onSubmit={handleAuth}>
          <h1>College Event Management</h1>
          <p>Welcome! Please continue to your account.</p>

          <div style={styles.tabs}>
            <button type="button"
              onClick={() => setAuthMode("login")}
              style={authMode === "login" ? styles.activeTab : styles.tab}>
              Login
            </button>

            <button type="button"
              onClick={() => setAuthMode("register")}
              style={authMode === "register" ? styles.activeTab : styles.tab}>
              Student Register
            </button>
          </div>

          {authMode === "register" && (
            <>
              <input required placeholder="Full Name"
                value={auth.name}
                onChange={e => setAuth({ ...auth, name: e.target.value })} />

              <input required placeholder="Mobile Number"
                value={auth.mobile}
                onChange={e => setAuth({ ...auth, mobile: e.target.value })} />
            </>
          )}

          <input required type="email" placeholder="Email Address"
            value={auth.email}
            onChange={e => setAuth({ ...auth, email: e.target.value })} />

          <input required type="password" placeholder="Password"
            value={auth.password}
            onChange={e => setAuth({ ...auth, password: e.target.value })} />

          <button style={styles.primaryButton} disabled={loading}>
            {loading ? "Please wait..." :
              authMode === "login" ? "Login" : "Create Student Account"}
          </button>

          {message && <p style={styles.error}>{message}</p>}
        </form>
      </div>
    );
  }

  return (
    <div style={styles.app}>
      <aside style={styles.sidebar}>
        <h2>College Events</h2>
        <p style={styles.role}>
          {isAdmin ? "ADMIN PANEL" : "STUDENT PANEL"}
        </p>

        {menu.map(item => (
          <button key={item}
            onClick={() => {
              setPage(item);
              setMessage("");

              if (item === "View Events" || item === "Manage Events") {
                loadEvents();
              }

              if (item === "My Registrations") {
                loadRegistrations();
              }

              if (item === "Student Registrations") {
                setParticipants([]);
                setSelectedEvent("");
                loadEvents();
              }
            }}
            style={page === item ? styles.activeMenu : styles.menuButton}>
            {item}
          </button>
        ))}

        <button onClick={logout} style={styles.logout}>Logout</button>
      </aside>

      <main style={styles.main}>
        <header style={styles.header}>
          <div>
            <h2>{page}</h2>
            <p>Welcome, {user.name || "User"}</p>
          </div>
          <span style={styles.userBadge}>{user.role}</span>
        </header>

        {message && (
          <div style={styles.messageBox}>
            <span>{message}</span>
            <button onClick={() => setMessage("")}>×</button>
          </div>
        )}

        {page === "Dashboard" && (
          <>
            <h2>Dashboard Overview</h2>

            <div style={styles.stats}>
              <div style={styles.statCard}>
                <h3>Total Events</h3>
                <h1>{events.length}</h1>
              </div>

              {!isAdmin && (
                <div style={styles.statCard}>
                  <h3>My Registrations</h3>
                  <h1>{registrations.length}</h1>
                </div>
              )}

              {isAdmin && (
                <div style={styles.statCard}>
                  <h3>Admin Panel</h3>
                  <h2>Management</h2>
                </div>
              )}
            </div>

            <button style={styles.primaryButton}
              onClick={() => setPage(isAdmin ? "Manage Events" : "View Events")}>
              {isAdmin ? "Manage Events" : "Explore Events"}
            </button>
          </>
        )}

        {(page === "View Events" || page === "Manage Events") && (
          <>
            <h2>{page}</h2>

            <div style={styles.eventGrid}>
              {events.length === 0 ? (
                <p>No events available.</p>
              ) : events.map(event => (
                <div style={styles.eventCard} key={event._id}>
                  <span style={styles.category}>{event.category}</span>
                  <h2>{event.title}</h2>
                  <p>{event.description}</p>
                  <p>📅 {new Date(event.date).toLocaleDateString()}</p>
                  <p>🕒 {event.time}</p>
                  <p>📍 {event.venue}</p>
                  <p>👥 Capacity: {event.capacity}</p>

                  {!isAdmin && (
                    <button
                      style={styles.primaryButton}
                      disabled={registeredIds.includes(String(event._id))}
                      onClick={() => registerEvent(event._id)}>
                      {registeredIds.includes(String(event._id))
                        ? "Already Registered" : "Register Now"}
                    </button>
                  )}

                  {isAdmin && (
                    <button style={styles.deleteButton}
                      onClick={() => deleteEvent(event._id)}>
                      Delete Event
                    </button>
                  )}
                </div>
              ))}
            </div>
          </>
        )}

        {page === "Add Event" && isAdmin && (
          <>
            <h2>Create New Event</h2>

            <form style={styles.form} onSubmit={createEvent}>
              <input required placeholder="Event Title"
                value={form.title}
                onChange={e => setForm({ ...form, title: e.target.value })} />

              <select value={form.category}
                onChange={e => setForm({ ...form, category: e.target.value })}>
                <option>Cultural</option>
                <option>Technical</option>
                <option>Sports</option>
                <option>Educational</option>
                <option>Other</option>
              </select>

              <input required type="date" value={form.date}
                onChange={e => setForm({ ...form, date: e.target.value })} />

              <input required type="time" value={form.time}
                onChange={e => setForm({ ...form, time: e.target.value })} />

              <input required placeholder="Venue" value={form.venue}
                onChange={e => setForm({ ...form, venue: e.target.value })} />

              <input required type="number" min="1" placeholder="Capacity"
                value={form.capacity}
                onChange={e => setForm({ ...form, capacity: e.target.value })} />

              <textarea required placeholder="Event Description"
                value={form.description}
                onChange={e => setForm({ ...form, description: e.target.value })} />

              <button style={styles.primaryButton} disabled={loading}>
                {loading ? "Creating..." : "Create Event"}
              </button>
            </form>
          </>
        )}

        {page === "Student Registrations" && isAdmin && (
          <>
            <h2>Student Event Registrations</h2>
            <p>Select an event to view registered students.</p>

            <select
              style={styles.select}
              value={selectedEvent}
              onChange={e => loadParticipants(e.target.value)}>
              <option value="">-- Select Event --</option>
              {events.map(event => (
                <option key={event._id} value={event._id}>
                  {event.title}
                </option>
              ))}
            </select>

            {loading && <p>Loading registrations...</p>}

            {selectedEvent && !loading && (
              <div style={styles.tableWrap}>
                <h3>Registered Students: {participants.length}</h3>

                {participants.length === 0 ? (
                  <p>No students have registered for this event yet.</p>
                ) : (
                  <table style={styles.table}>
                    <thead>
                      <tr>
                        <th style={styles.th}>No.</th>
                        <th style={styles.th}>Student Name</th>
                        <th style={styles.th}>Email</th>
                        <th style={styles.th}>Event</th>
                        <th style={styles.th}>Registration Date</th>
                      </tr>
                    </thead>

                    <tbody>
                      {participants.map((item, index) => (
                        <tr key={item._id}>
                          <td style={styles.td}>{index + 1}</td>
                          <td style={styles.td}>{item.student?.name || "N/A"}</td>
                          <td style={styles.td}>{item.student?.email || "N/A"}</td>
                          <td style={styles.td}>{item.event?.title || "N/A"}</td>
                          <td style={styles.td}>
                            {item.createdAt
                              ? new Date(item.createdAt).toLocaleDateString()
                              : "N/A"}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            )}
          </>
        )}

        {page === "My Registrations" && !isAdmin && (
          <>
            <h2>My Registered Events</h2>

            <div style={styles.eventGrid}>
              {registrations.length === 0 ? (
                <p>You have not registered for any event yet.</p>
              ) : registrations.map(reg => (
                <div style={styles.eventCard} key={reg._id}>
                  <h2>{reg.event?.title || "Event"}</h2>
                  <p>📅 {reg.event?.date
                    ? new Date(reg.event.date).toLocaleDateString()
                    : "Date not available"}</p>
                  <p>📍 {reg.event?.venue || ""}</p>
                  <p style={styles.success}>Registration Successful ✓</p>
                </div>
              ))}
            </div>
          </>
        )}

        {page === "My Profile" && (
          <div style={styles.profileCard}>
            <h2>My Profile</h2>
            <p><b>Name:</b> {user.name}</p>
            <p><b>Email:</b> {user.email}</p>
            <p><b>Role:</b> {user.role}</p>
          </div>
        )}
      </main>
    </div>
  );
}

const styles = {
  authPage: {
    minHeight: "100vh", display: "flex", alignItems: "center",
    justifyContent: "center", background: "linear-gradient(135deg,#172554,#2563eb)",
    padding: 20, fontFamily: "Arial"
  },
  authCard: {
    background: "white", padding: 35, borderRadius: 18,
    width: "100%", maxWidth: 420, display: "flex",
    flexDirection: "column", gap: 15, boxShadow: "0 15px 45px #0003"
  },
  tabs: { display: "flex", gap: 8 },
  tab: {
    flex: 1, padding: 12, border: "1px solid #ddd",
    background: "white", borderRadius: 8, cursor: "pointer"
  },
  activeTab: {
    flex: 1, padding: 12, border: 0, background: "#2563eb",
    color: "white", borderRadius: 8, cursor: "pointer"
  },
  app: {
    minHeight: "100vh", display: "flex", background: "#f1f5f9",
    fontFamily: "Arial, sans-serif"
  },
  sidebar: {
    width: 240, background: "#172554", color: "white",
    padding: 22, display: "flex", flexDirection: "column", gap: 12,
    minHeight: "100vh", boxSizing: "border-box"
  },
  role: { color: "#93c5fd", fontSize: 12, letterSpacing: 2 },
  menuButton: {
    padding: 13, textAlign: "left", border: 0, borderRadius: 8,
    color: "white", background: "transparent", cursor: "pointer"
  },
  activeMenu: {
    padding: 13, textAlign: "left", border: 0, borderRadius: 8,
    color: "white", background: "#2563eb", cursor: "pointer"
  },
  logout: {
    marginTop: "auto", padding: 13, background: "#dc2626",
    color: "white", border: 0, borderRadius: 8, cursor: "pointer"
  },
  main: { flex: 1, padding: 30, minWidth: 0 },
  header: {
    display: "flex", justifyContent: "space-between",
    alignItems: "center", marginBottom: 25
  },
  userBadge: {
    background: "#dbeafe", color: "#1d4ed8",
    padding: "8px 15px", borderRadius: 20
  },
  stats: {
    display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(220px,1fr))",
    gap: 20, margin: "25px 0"
  },
  statCard: {
    background: "white", padding: 25, borderRadius: 14,
    boxShadow: "0 3px 12px #0001"
  },
  eventGrid: {
    display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(260px,1fr))",
    gap: 20, marginTop: 20
  },
  eventCard: {
    background: "white", padding: 22, borderRadius: 14,
    boxShadow: "0 3px 12px #0001", lineHeight: 1.6
  },
  category: {
    background: "#dbeafe", color: "#1d4ed8",
    padding: "5px 10px", borderRadius: 20, fontSize: 12
  },
  form: {
    background: "white", padding: 25, borderRadius: 14,
    display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(220px,1fr))",
    gap: 15, maxWidth: 850
  },
  select: {
    width: "100%", maxWidth: 450, padding: 13,
    border: "1px solid #cbd5e1", borderRadius: 8,
    background: "white", margin: "15px 0"
  },
  tableWrap: {
    background: "white", padding: 20, borderRadius: 12,
    marginTop: 20, overflowX: "auto"
  },
  table: {
    width: "100%", borderCollapse: "collapse",
    textAlign: "left", minWidth: 600
  },
  th: {
    background: "#172554", color: "white",
    padding: 13, border: "1px solid #ddd"
  },
  td: {
    padding: 13, border: "1px solid #ddd"
  },
  profileCard: {
    background: "white", padding: 25, borderRadius: 14, maxWidth: 500
  },
  primaryButton: {
    padding: 13, background: "#2563eb", color: "white",
    border: 0, borderRadius: 8, cursor: "pointer", fontWeight: "bold"
  },
  deleteButton: {
    padding: 12, background: "#dc2626", color: "white",
    border: 0, borderRadius: 8, cursor: "pointer"
  },
  error: { color: "#dc2626", fontWeight: "bold" },
  messageBox: {
    padding: 14, background: "#dbeafe", color: "#1e40af",
    borderRadius: 8, marginBottom: 20,
    display: "flex", justifyContent: "space-between"
  },
  success: { color: "#15803d", fontWeight: "bold" }
};
