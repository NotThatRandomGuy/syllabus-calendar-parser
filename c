@tailwind base;
@tailwind components;
@tailwind utilities;

:root {
  font-family: "Inter", ui-sans-serif, system-ui, sans-serif;
}

body {
  margin: 0;
  min-height: 100vh;
}

#root {
  min-height: 100vh;
}

/* FullCalendar Custom Theme */
.fc {
  --fc-border-color: #e2e8f0;
  --fc-page-bg-color: #ffffff;
  --fc-neutral-bg-color: #f8fafc;
  --fc-today-bg-color: #eef2ff;
  --fc-now-indicator-color: #4f46e5;
  --fc-button-bg-color: #ffffff;
  --fc-button-border-color: #cbd5e1;
  --fc-button-text-color: #334155;
  --fc-button-hover-bg-color: #f8fafc;
  --fc-button-hover-border-color: #94a3b8;
  --fc-button-active-bg-color: #4f46e5;
  --fc-button-active-border-color: #4f46e5;
  --fc-text-color: #1e293b;
  --fc-event-border-color: transparent;
  --fc-event-text-color: #ffffff;
  --fc-event-bg-color: #4f46e5;
  --fc-non-business-color: #f8fafc;
  --fc-highlight-color: rgba(79, 70, 229, 0.1);
  font-family: "Inter", ui-sans-serif, system-ui, sans-serif;
}

/* Header toolbar buttons */
.fc .fc-button {
  text-transform: capitalize;
  font-weight: 600;
  font-size: 0.875rem;
  border-radius: 0.5rem;
  padding: 0.5rem 0.875rem;
  transition: all 0.15s ease;
}

.fc .fc-button:hover {
  background-color: #f8fafc;
}

.fc .fc-button:active {
  box-shadow: none;
}

.fc .fc-button-active {
  color: #ffffff;
}

.fc .fc-button-active:hover {
  background-color: #4338ca;
}

/* Toolbar title */
.fc .fc-toolbar-title {
  font-size: 1.125rem;
  font-weight: 700;
  color: #0f172a;
}

/* Day cells */
.fc .fc-daygrid-day {
  transition: background-color 0.15s ease;
}

.fc .fc-daygrid-day:hover {
  background-color: #f8fafc;
}

.fc .fc-daygrid-day.fc-day-today {
  background-color: #eef2ff;
}

.fc .fc-daygrid-day-number {
  color: #334155;
  font-weight: 500;
  padding: 0.5rem;
  text-decoration: none;
}

.fc .fc-daygrid-day.fc-day-today .fc-daygrid-day-number {
  color: #4f46e5;
  font-weight: 700;
}

/* Day header (weekday labels) */
.fc .fc-col-header-cell-cushion {
  color: #64748b;
  font-size: 0.75rem;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  padding: 0.75rem 0;
}

/* Event blocks */
.fc .fc-event {
  border-radius: 0.375rem;
  padding: 2px 6px;
  font-size: 0.75rem;
  font-weight: 600;
  border: none !important;
  cursor: pointer;
  transition: opacity 0.15s ease;
}

.fc .fc-event:hover {
  opacity: 0.85;
}

.fc .fc-daygrid-event-dot {
  border-color: currentColor;
  margin: 0 4px 0 0;
}

/* More link */
.fc .fc-daygrid-more-link {
  color: #4f46e5;
  font-weight: 600;
  font-size: 0.75rem;
}

.fc .fc-daygrid-more-link:hover {
  color: #4338ca;
}

/* Table borders */
.fc .fc-scrollgrid,
.fc .fc-scrollgrid table,
.fc .fc-scrollgrid tr,
.fc .fc-scrollgrid td,
.fc .fc-scrollgrid th {
  border-color: #e2e8f0;
}

.fc .fc-scrollgrid {
  border-radius: 0.75rem;
  overflow: hidden;
}

/* Remove outer border (we use our own card wrapper) */
.fc > .fc-scrollgrid {
  border: none;
}