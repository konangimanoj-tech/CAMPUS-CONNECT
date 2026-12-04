// CampusConnect: simple front-end event management project
// All demo data is stored in the browser using localStorage.

const defaultEvents = [
  {id:"e1",title:"CodeSprint 2026",category:"Technology",date:"2026-12-12",time:"09:30",venue:"Innovation Lab",capacity:80,description:"A friendly 6-hour hackathon to build, experiment and solve real-world problems.",art:"⌘"},
  {id:"e2",title:"Rhythm & Roots",category:"Culture",date:"2026-12-15",time:"17:00",venue:"Open Air Theatre",capacity:120,description:"An evening of music, dance and performances celebrating campus creativity.",art:"♫"},
  {id:"e3",title:"Career Launchpad",category:"Career",date:"2026-12-18",time:"11:00",venue:"Seminar Hall 2",capacity:60,description:"Meet industry speakers and learn practical tips for interviews and internships.",art:"↗"},
  {id:"e4",title:"Campus Sports Meet",category:"Sports",date:"2026-12-20",time:"08:00",venue:"University Sports Ground",capacity:100,description:"Bring your team spirit for a day of games, challenges and friendly competition.",art:"◎"},
  {id:"e5",title:"AI for Everyone",category:"Technology",date:"2026-12-22",time:"10:00",venue:"Block ства A, Room 204",capacity:50,description:"Explore everyday applications of artificial intelligence in this beginner-friendly workshop.",art:"✳"},
  {id:"e6",title:"Portfolio & Pizza",category:"Career",date:"2026-12-27",time:"15:30",venue:"Student Activity Centre",capacity:45,description:"Build a portfolio that tells your story, get feedback and connect with other students.",art:"▤"}
];

const EVENT_KEY = "campusConnectEvents";
const REG_KEY = "campusConnectRegistrations";
let events = loadData(EVENT_KEY, defaultEvents);
let registrations = loadData(REG_KEY, []);
let activeCategory = "All";

function loadData(key, fallback) {
  try {
    const saved = localStorage.getItem(key);
    return saved ? JSON.parse(saved) : structuredClone(fallback);
  } catch (error) {
    console.error("Could not load saved data:", error);
    return structuredClone(fallback);
  }
}
function saveData() {
  localStorage.setItem(EVENT_KEY, JSON.stringify(events));
  localStorage.setItem(REG_KEY, JSON.stringify(registrations));
}
function getEventRegistrations(eventId) {
  return registrations.filter(item => item.eventId === eventId);
}
function getSeatsLeft(event) {
  return Math.max(0, Number(event.capacity) - getEventRegistrations(event.id).length);
}
function formatDate(date) {
  return new Date(date + "T00:00:00").toLocaleDateString("en-IN", {day:"numeric",month:"short",year:"numeric"});
}
function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, char => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[char]));
}
function showToast(message) {
  const toast = document.getElementById("toast");
  toast.textContent = message;
  toast.classList.add("show");
  setTimeout(() => toast.classList.remove("show"), 2600);
}
function renderEvents() {
  const search = document.getElementById("searchInput").value.toLowerCase().trim();
  const filtered = events.filter(event => {
    const matchesCategory = activeCategory === "All" || event.category === activeCategory;
    const matchesSearch = (event.title + " " + event.venue + " " + event.description).toLowerCase().includes(search);
    return matchesCategory && matchesSearch;
  });
  const grid = document.getElementById("eventGrid");
  grid.innerHTML = filtered.map(event => {
    const seats = getSeatsLeft(event);
    const percent = Math.min(100, ((event.capacity - seats) / event.capacity) * 100);
    return `<article class="event-card">
      <div class="event-visual visual-${event.category.toLowerCase()}">
        <span class="visual-art">${escapeHTML(event.art || "✦")}</span>
        <span class="event-category">${escapeHTML(event.category)}</span>
      </div>
      <div class="event-body">
        <div class="event-meta"><span>▣ ${formatDate(event.date)}</span><span>◷ ${escapeHTML(event.time)}</span></div>
        <h3>${escapeHTML(event.title)}</h3><p>${escapeHTML(event.description)}</p>
        <div class="event-meta">⌖ ${escapeHTML(event.venue)}</div>
        <div class="seat-row"><div><div class="seat-info"><strong>${seats}</strong> / ${event.capacity} seats left</div>
          <div class="seat-bar"><span style="width:${percent}%"></span></div></div>
          <button class="register-button" data-register="${escapeHTML(event.id)}" ${seats === 0 ? "disabled" : ""}>${seats === 0 ? "Full" : "Register →"}</button>
        </div>
      </div>
    </article>`;
  }).join("");
  document.getElementById("emptyState").hidden = filtered.length !== 0;
  document.getElementById("statEvents").textContent = events.length;
  document.getElementById("statSeats").textContent = events.reduce((sum,event) => sum + getSeatsLeft(event),0);
}
function openRegistration(eventId) {
  const event = events.find(item => item.id === eventId);
  if (!event) return;
  if (getSeatsLeft(event) <= 0) { showToast("Sorry, this event is full."); return; }
  document.getElementById("registerEventId").value = eventId;
  document.getElementById("registerEventName").textContent = `${event.title} · ${formatDate(event.date)} at ${event.time}`;
  document.getElementById("registrationForm").reset();
  document.getElementById("registerEventId").value = eventId;
  document.getElementById("registerModal").showModal();
}
function makeTicketCode() {
  return "CC-" + Math.random().toString(36).slice(2,6).toUpperCase() + "-" + Date.now().toString().slice(-4);
}
function handleRegistration(event) {
  event.preventDefault();
  const eventId = document.getElementById("registerEventId").value;
  const selectedEvent = events.find(item => item.id === eventId);
  if (!selectedEvent || getSeatsLeft(selectedEvent) <= 0) {
    showToast("This event no longer has seats available.");
    document.getElementById("registerModal").close();
    renderEvents();
    return;
  }
  const student = {
    name: document.getElementById("studentName").value.trim(),
    email: document.getElementById("studentEmail").value.trim(),
    regNo: document.getElementById("studentReg").value.trim()
  };
  const alreadyRegistered = registrations.some(item => item.eventId === eventId && (item.email.toLowerCase() === student.email.toLowerCase() || item.regNo.toLowerCase() === student.regNo.toLowerCase()));
  if (alreadyRegistered) { showToast("This student is already registered for this event."); return; }
  const record = {...student,eventId,code:makeTicketCode(),registeredAt:new Date().toISOString()};
  registrations.push(record);
  saveData();
  document.getElementById("registerModal").close();
  showConfirmation(record, selectedEvent);
  renderEvents();
}
function showConfirmation(record, event) {
  document.getElementById("ticketDetails").innerHTML = `
    <div><span>Student</span><strong>${escapeHTML(record.name)}</strong></div>
    <div><span>Registration no.</span><strong>${escapeHTML(record.regNo)}</strong></div>
    <div><span>Event</span><strong>${escapeHTML(event.title)}</strong></div>
    <div><span>Date & time</span><strong>${formatDate(event.date)} · ${escapeHTML(event.time)}</strong></div>
    <div><span>Venue</span><strong>${escapeHTML(event.venue)}</strong></div>`;
  document.getElementById("ticketCode").textContent = record.code;
  document.getElementById("confirmationModal").showModal();
}
function renderDashboard() {
  document.getElementById("dashEventCount").textContent = events.length;
  document.getElementById("dashRegistrationCount").textContent = registrations.length;
  document.getElementById("dashSeatCount").textContent = events.reduce((sum,event) => sum + getSeatsLeft(event),0);
  document.getElementById("manageEventList").innerHTML = events.map(event => `
    <div class="manage-item"><div><strong>${escapeHTML(event.title)}</strong><small>${formatDate(event.date)} · ${getSeatsLeft(event)} seats left</small></div>
    <button class="delete-event" data-delete="${escapeHTML(event.id)}">Delete</button></div>`).join("") || "<p class='form-note'>No events yet.</p>";
  document.getElementById("recentRegistrations").innerHTML = registrations.slice(-5).reverse().map(record => {
    const event = events.find(item => item.id === record.eventId);
    return `<div class="registration-item"><strong>${escapeHTML(record.name)}</strong> · ${escapeHTML(event ? event.title : "Event removed")}<br>${escapeHTML(record.regNo)} · ${escapeHTML(record.code)}</div>`;
  }).join("") || "<p class='form-note'>No registrations yet.</p>";
}
function openDashboard() {
  renderDashboard();
  document.getElementById("dashboardModal").showModal();
}
function addEvent(event) {
  event.preventDefault();
  const newEvent = {
    id:"e" + Date.now(),
    title:document.getElementById("eventTitle").value.trim(),
    category:document.getElementById("eventCategory").value,
    capacity:Number(document.getElementById("eventCapacity").value),
    date:document.getElementById("eventDate").value,
    time:document.getElementById("eventTime").value,
    venue:document.getElementById("eventVenue").value.trim(),
    description:document.getElementById("eventDescription").value.trim(),
    art:"✦"
  };
  if (!newEvent.date || newEvent.capacity < 1) { showToast("Enter a valid date and seat limit."); return; }
  events.push(newEvent);
  saveData();
  event.target.reset();
  document.getElementById("eventCapacity").value = 50;
  document.getElementById("eventTime").value = "10:00";
  renderEvents();
  renderDashboard();
  showToast("Your event has been added!");
}

// Event delegation: one listener handles all dynamically generated register buttons.
document.getElementById("eventGrid").addEventListener("click", event => {
  const button = event.target.closest("[data-register]");
  if (button) openRegistration(button.dataset.register);
});
document.getElementById("filterButtons").addEventListener("click", event => {
  const button = event.target.closest("[data-category]");
  if (!button) return;
  activeCategory = button.dataset.category;
  document.querySelectorAll(".filter").forEach(item => item.classList.toggle("active", item === button));
  renderEvents();
});
document.getElementById("searchInput").addEventListener("input", renderEvents);
document.getElementById("registrationForm").addEventListener("submit", handleRegistration);
document.getElementById("eventForm").addEventListener("submit", addEvent);
document.getElementById("manageEventList").addEventListener("click", event => {
  const button = event.target.closest("[data-delete]");
  if (!button) return;
  const id = button.dataset.delete;
  if (!confirm("Delete this event and its registrations?")) return;
  events = events.filter(item => item.id !== id);
  registrations = registrations.filter(item => item.eventId !== id);
  saveData(); renderEvents(); renderDashboard(); showToast("Event deleted.");
});
document.getElementById("openDashboard").addEventListener("click", openDashboard);
document.getElementById("ctaDashboard").addEventListener("click", openDashboard);
document.getElementById("printTicket").addEventListener("click", () => window.print());
document.querySelectorAll("[data-close]").forEach(button => button.addEventListener("click", () => document.getElementById(button.dataset.close).close()));
document.querySelectorAll(".modal").forEach(dialog => dialog.addEventListener("click", event => {
  if (event.target === dialog) dialog.close();
}));
document.getElementById("menuToggle").addEventListener("click", () => {
  const nav = document.getElementById("mainNav");
  const isOpen = nav.classList.toggle("open");
  document.getElementById("menuToggle").setAttribute("aria-expanded", String(isOpen));
});
document.querySelectorAll(".main-nav a").forEach(link => link.addEventListener("click", () => document.getElementById("mainNav").classList.remove("open")));

// Set a sensible default date for the organizer form.
document.getElementById("eventDate").min = new Date().toISOString().slice(0,10);
renderEvents();
