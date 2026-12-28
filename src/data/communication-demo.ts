export type Channel = "email" | "whatsapp";

export type CommunicationStatus =
  | "delivered"
  | "sent"
  | "failed"
  | "retrying"
  | "scheduled";

export type Communication = {
  id: string;
  recipient: string;
  subject: string;
  channel: Channel;
  status: CommunicationStatus;
  time: string;
};

export const recentCommunications: Communication[] = [
  {
    id: "MSG-001",
    recipient: "Demo Member 01",
    subject: "Welcome to FitPulse",
    channel: "email",
    status: "delivered",
    time: "10:30 AM",
  },
  {
    id: "MSG-002",
    recipient: "Demo Member 02",
    subject: "Yoga Class Reminder",
    channel: "whatsapp",
    status: "delivered",
    time: "10:15 AM",
  },
  {
    id: "MSG-003",
    recipient: "Demo Member 03",
    subject: "Membership Renewal",
    channel: "email",
    status: "sent",
    time: "09:45 AM",
  },
  {
    id: "MSG-004",
    recipient: "Demo Member 04",
    subject: "Workout Session Reminder",
    channel: "whatsapp",
    status: "failed",
    time: "09:20 AM",
  },
  {
    id: "MSG-005",
    recipient: "Demo Member 05",
    subject: "Membership Expiry Notice",
    channel: "email",
    status: "retrying",
    time: "09:00 AM",
  },
];

export const upcomingMessages: Communication[] = [
  {
    id: "SCH-001",
    recipient: "Demo Member 06",
    subject: "Membership Renewal",
    channel: "email",
    status: "scheduled",
    time: "Today, 02:00 PM",
  },
  {
    id: "SCH-002",
    recipient: "Demo Member 07",
    subject: "Evening Yoga Reminder",
    channel: "whatsapp",
    status: "scheduled",
    time: "Today, 04:30 PM",
  },
  {
    id: "SCH-003",
    recipient: "Demo Member 08",
    subject: "Welcome Series — Day 2",
    channel: "email",
    status: "scheduled",
    time: "Tomorrow, 09:00 AM",
  },
  {
    id: "SCH-004",
    recipient: "Demo Member 09",
    subject: "Fitness Session Reminder",
    channel: "whatsapp",
    status: "scheduled",
    time: "Tomorrow, 10:30 AM",
  },
];