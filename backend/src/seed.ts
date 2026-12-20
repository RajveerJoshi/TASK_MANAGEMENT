import "dotenv/config";
import mongoose from "mongoose";
import { connectDB, disconnectDB } from "./config/db.js";
import { User } from "./models/User.js";
import { Project } from "./models/Project.js";
import { Task } from "./models/Task.js";
import { RefreshToken } from "./models/RefreshToken.js";
import { hashPassword } from "./utils/password.js";

export const seedDatabase = async () => {
  console.log("🌱 Starting database seeding...");
  await connectDB();

  // Clean collections
  await User.deleteMany({});
  await Project.deleteMany({});
  await Task.deleteMany({});
  await RefreshToken.deleteMany({});

  const defaultPassword = await hashPassword("Password123!");

  // 1. Create Users
  const users = await User.create([
    {
      name: "Alex Morgan",
      email: "alex@example.com",
      password: defaultPassword,
      role: "admin",
      avatarUrl: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80",
    },
    {
      name: "Sarah Connor",
      email: "sarah@example.com",
      password: defaultPassword,
      role: "user",
      avatarUrl: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80",
    },
    {
      name: "David Miller",
      email: "david@example.com",
      password: defaultPassword,
      role: "user",
      avatarUrl: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80",
    },
    {
      name: "Elena Rostova",
      email: "elena@example.com",
      password: defaultPassword,
      role: "user",
      avatarUrl: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150&auto=format&fit=crop&q=80",
    },
    {
      name: "Michael Chen",
      email: "michael@example.com",
      password: defaultPassword,
      role: "user",
      avatarUrl: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80",
    },
  ]);

  const [owner, sarah, david, elena, michael] = users;

  // 2. Create Project
  const project = await Project.create({
    name: "Core Product & Web App",
    description: "Next-gen task management and collaborative engineering workspace.",
    ownerId: owner._id,
    members: [
      { userId: owner._id, role: "owner", joinedAt: new Date() },
      { userId: sarah._id, role: "admin", joinedAt: new Date() },
      { userId: david._id, role: "member", joinedAt: new Date() },
      { userId: elena._id, role: "member", joinedAt: new Date() },
      { userId: michael._id, role: "member", joinedAt: new Date() },
    ],
  });

  // 3. Create Tasks matching the UI image
  const tasksData = [
    // --- To Do (4) ---
    {
      projectId: project._id,
      title: "Prototype User Flow for Onboarding Process",
      description: "Design high-fidelity interactive flow for the onboarding modal walkthrough.",
      status: "todo",
      tag: "Design",
      order: 1000,
      progress: 0,
      dueDate: new Date("2026-09-16"),
      assignees: [owner._id],
      createdBy: owner._id,
      attachments: [
        {
          url: "https://images.unsplash.com/photo-1581291518857-4e27b48ff24e?w=600&auto=format&fit=crop&q=80",
          name: "onboarding-wireframes.png",
        },
      ],
    },
    {
      projectId: project._id,
      title: "Validate Payment Processing Functionality",
      description: "Ensure stripe webhooks and 3D secure authentication flows function seamlessly.",
      status: "todo",
      tag: "QA",
      order: 2000,
      progress: 10,
      dueDate: new Date("2026-09-16"),
      assignees: [sarah._id],
      createdBy: owner._id,
    },
    {
      projectId: project._id,
      title: "Perform Mobile Responsiveness Testing",
      description: "Check typography hierarchy, drawer menus, and touch targets across iOS and Android.",
      status: "todo",
      tag: "QA",
      order: 3000,
      progress: 0,
      dueDate: new Date("2026-09-16"),
      assignees: [david._id],
      createdBy: owner._id,
    },
    {
      projectId: project._id,
      title: "Set Up Continuous Integration Pipeline",
      description: "Implement GitHub Actions for automated linting, test suites, and Docker builds.",
      status: "todo",
      tag: "Development",
      order: 4000,
      progress: 0,
      dueDate: new Date("2026-09-16"),
      assignees: [michael._id],
      createdBy: owner._id,
    },

    // --- In Progress (2) ---
    {
      projectId: project._id,
      title: "Design Mobile App Interface",
      description: "Craft responsive layout and modern component primitives for mobile viewports.",
      status: "in_progress",
      tag: "Design",
      order: 1000,
      progress: 0,
      dueDate: new Date("2026-09-16"),
      assignees: [elena._id],
      createdBy: owner._id,
    },
    {
      projectId: project._id,
      title: "Optimize Database Queries",
      description: "Add compound indexes on tasks collection for high-concurrency Kanban reads.",
      status: "in_progress",
      tag: "Development",
      order: 2000,
      progress: 25,
      dueDate: new Date("2026-09-16"),
      assignees: [michael._id],
      createdBy: owner._id,
    },

    // --- In review (3) ---
    {
      projectId: project._id,
      title: "User Research & Persona Development",
      description: "Synthesize 15 user interviews into actionable design personas and feature requests.",
      status: "in_review",
      tag: "Design",
      order: 1000,
      progress: 75,
      dueDate: new Date("2026-09-16"),
      assignees: [elena._id],
      createdBy: owner._id,
      attachments: [
        {
          url: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=600&auto=format&fit=crop&q=80",
          name: "personas-matrix.png",
        },
      ],
    },
    {
      projectId: project._id,
      title: "Test User Login and Signup Flows",
      description: "Verify JWT cookie rotation, refresh token invalidation, and session expiration.",
      status: "in_review",
      tag: "QA",
      order: 2000,
      progress: 75,
      dueDate: new Date("2026-09-16"),
      assignees: [sarah._id],
      createdBy: owner._id,
    },
    {
      projectId: project._id,
      title: "Develop User Profile",
      description: "Profile management UI with avatar uploads, preferences, and password change.",
      status: "in_review",
      tag: "Development",
      order: 3000,
      progress: 75,
      dueDate: new Date("2026-09-16"),
      assignees: [david._id],
      createdBy: owner._id,
    },

    // --- Done (4) ---
    {
      projectId: project._id,
      title: "Create Test Cases for New Features",
      description: "Comprehensive Jest unit tests and Playwright integration tests.",
      status: "done",
      tag: "QA",
      order: 1000,
      progress: 100,
      dueDate: new Date("2026-09-16"),
      assignees: [sarah._id],
      createdBy: owner._id,
    },
    {
      projectId: project._id,
      title: "Integrate Payment Gateway API",
      description: "Integrated Stripe Checkout session and automated invoice generation.",
      status: "done",
      tag: "Development",
      order: 2000,
      progress: 100,
      dueDate: new Date("2026-09-16"),
      assignees: [michael._id],
      createdBy: owner._id,
    },
    {
      projectId: project._id,
      title: "Implement User Authentication System",
      description: "Completed JWT access and refresh rotation with secure httpOnly cookies.",
      status: "done",
      tag: "Development",
      order: 3000,
      progress: 100,
      dueDate: new Date("2026-09-16"),
      assignees: [owner._id],
      createdBy: owner._id,
      attachments: [
        {
          url: "https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=600&auto=format&fit=crop&q=80",
          name: "auth-flowchart.png",
        },
      ],
    },
    {
      projectId: project._id,
      title: "Create Wireframes for New Dashboard Layout",
      description: "Finalized Kanban column hierarchy, color accents, and card components.",
      status: "done",
      tag: "Design",
      order: 4000,
      progress: 100,
      dueDate: new Date("2026-09-16"),
      assignees: [elena._id],
      createdBy: owner._id,
    },

    // --- On Hold (5) ---
    {
      projectId: project._id,
      title: "Fix Bug in Notification Module",
      description: "Investigating intermittent delay in email delivery for team invites.",
      status: "on_hold",
      tag: "Development",
      order: 1000,
      progress: 0,
      dueDate: new Date("2026-09-16"),
      assignees: [david._id, michael._id],
      createdBy: owner._id,
    },
    {
      projectId: project._id,
      title: "Create Wireframes for Mobile Dashboard Layout",
      description: "Paused pending user research survey feedback next sprint.",
      status: "on_hold",
      tag: "Design",
      order: 2000,
      progress: 0,
      dueDate: new Date("2026-09-16"),
      assignees: [elena._id],
      createdBy: owner._id,
    },
    {
      projectId: project._id,
      title: "Create Test Cases for Enterprise SSO",
      description: "Awaiting enterprise SAML 2.0 technical documentation from partner.",
      status: "on_hold",
      tag: "QA",
      order: 3000,
      progress: 0,
      dueDate: new Date("2026-09-16"),
      assignees: [sarah._id],
      createdBy: owner._id,
    },
    {
      projectId: project._id,
      title: "Set Up Continuous Integration Pipeline Staging",
      description: "AWS cloud sandbox provisioning in progress.",
      status: "on_hold",
      tag: "Development",
      order: 4000,
      progress: 0,
      dueDate: new Date("2026-09-16"),
      assignees: [michael._id],
      createdBy: owner._id,
    },
    {
      projectId: project._id,
      title: "Develop User Profile Extra Settings",
      description: "Drafting user data export and GDPR deletion flow.",
      status: "on_hold",
      tag: "Development",
      order: 5000,
      progress: 0,
      dueDate: new Date("2026-09-16"),
      assignees: [david._id],
      createdBy: owner._id,
    },
  ];

  await Task.insertMany(tasksData);

  console.log(`Seeded ${users.length} users, 1 project, and ${tasksData.length} tasks!`);
  console.log(`Demo Login: alex@example.com / Password123!`);

  await disconnectDB();
};

if (process.argv[1]?.endsWith("seed.ts") || process.argv[1]?.endsWith("seed.js")) {
  seedDatabase().catch((err) => {
    console.error("Seeding failed:", err);
    process.exit(1);
  });
}
