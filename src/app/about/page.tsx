"use client";

/* eslint-disable @next/next/no-img-element */

import { useState } from "react";
import {
  BarChart3,
  CalendarDays,
  Megaphone,
  Play,
  Sparkles,
  Users,
  X,
  BellRing,
} from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";

const demoEnabled = false;

const missionImage =
  "https://lh3.googleusercontent.com/aida-public/AB6AXuC7-QPCMXG4o9cC70Zn1tQEJ3Vkm0GA20XPeVjQo8vB-fAbskRuerlPdS6tz-BhGYES-ntlnn9J06THHT9BUiwIDIr_3TsPLqYqoWR-oXNP2vms0UA9rC9RfxlLuST5mDK3-lCOvRtGhPs3OJ4iyC1BH0kwFDrG3sm499mj_A2Ev9Wi072NpCxT4ow8DYZBEgMQuE3ATybI-XLVrRqbLRjENN7dmpbz9if6Al5QcXPVjlK66PS8pGTzaCdIqwDDWCBK5PGlvYqbpA";

const featureCards = [
  {
    title: "AI Content Generator",
    body: "Create creative content in seconds with AI that understands local context.",
    icon: Sparkles,
  },
  {
    title: "Content Calendar",
    body: "Visually manage your communication roadmap and post automatically to popular platforms.",
    icon: CalendarDays,
  },
  {
    title: "Analytics & Reports",
    body: "Detailed reports on effectiveness and campaign ROI with real-time in-depth dashboards.",
    icon: BarChart3,
  },
  {
    title: "Ad Management",
    body: "Budget management and ad optimization across channels using AI to reduce conversion costs.",
    icon: Megaphone,
  },
  {
    title: "Team Management",
    body: "Permissioning, content approval, and smooth collaboration between team members in the marketing team.",
    icon: Users,
  },
  {
    title: "Smart Notifications",
    body: "Instant alerts about hot trends and customer feedback so you don't miss any opportunities.",
    icon: BellRing,
  },
];

const stats = [
  ["10,000+", "TRUSTED BRANDS"],
  ["50M+", "POSTS MANAGED"],
  ["98%", "CUSTOMER SATISFACTION RATE"],
];

const foundingTeam = [
  {
    name: "Tran Hoang",
    role: "CEO & Founder",
    bio: "Expert with 15 years of experience in AI and Data Science.",
    image:
      "https://lh3.googleusercontent.com/aida-public/AB6AXuCzQYKoKCJBSorQTE5n0zdYlkJxxFuq3iHyoN9NamwEa6Gq4kYAiJDL6-9ZkRh9JjrNzYRbJhxTCOUK23FyXCzYrYwo6KLPDirdNtsJtH0-ql8yXHXjWnsd5BTDJ5SEX0zoDLnKWkh60L-ZQnB69-pNSbubj0ilF697mzfFO0-UZKAi1lJeZH9IFKyEcvxvNsjI26bbJHDwOeQ0EhQO5LZTX6UAlyTbJDDmRoup3Ppp0Kv7qtSR4BvjQqC9FAblvGpAKVyBGmUS6Q",
  },
  {
    name: "Mai Lan",
    role: "CMO",
    bio: "Former Marketing Director at major multinational corporations.",
    image:
      "https://lh3.googleusercontent.com/aida-public/AB6AXuAWlJWeIyfSWzwzXfXH6kkNeONBjc8oFKsPYpxCZUqkMPBVixA7VpZRExWQfANMnZMHOv3L0rYpGzu1cKrDIJuQjZ7lXGIKkJpPLwEqNmuEHvWOM_RZgqUxly-tHb9MIe-lainPMBVBuN3yR-cJw4pE6z_9Br6_nbjYxQj7ypywc1gG9c4TbUA1qnU801Kofor5fIXiRYFniAi8-HuLr-1I-D38UBRDunBKqEoEBrDBcEPa_fJYVhLrHYJOfWspOmt2ozPHtl5n9g",
  },
  {
    name: "Duy Phan",
    role: "CTO",
    bio: "Systems architect, leading AISAM's large data processing infrastructure.",
    image:
      "https://lh3.googleusercontent.com/aida-public/AB6AXuB-crvcdWQdP7x2hEdfWyb3IYMA7kW3HnjWw0rKraXaAHLJoZXpsHuEk4D8PruPb7xCTE8YRw48TIvE4iZYv9XAlzxUzD3Wgp2a1qdHNQtDXIvtllut1ocJoNfqd5H1oZd2o7q3wbPrlOUTLOxNDRvRYkCZYLcuPYbmTTP9z8STMt6o90BxZ-D_RWw1VgaGxnxVE2Wxwp2fQK1ir97bRVHoKegniEfh1nS5lGqrnjb-UY7jOn5xd7Be9pZhwxsIOSRZZBZO_F5mg",
  },
  {
    name: "Anh Nguyen",
    role: "Head of Product",
    bio: "Product designer focusing on modern, user-friendly experiences.",
    image:
      "https://lh3.googleusercontent.com/aida-public/AB6AXuCc-t8IsERlP6U5BxAsUBajzbQWNYWpX90VEDpNuLVwCmWv2LGOb-BH9JFXlGgC9QGtxgRHXphwrhMHkroynjBYAr43eGWX0m8qZuErfE9S3Arq5NSZnVLLNIA85659-JOh736A_3PSdtnVBBZrWg1EC372lNdBNwEdcH6ITV5H5vlb7y9qkTlN-URGjB0W9WSMU5KEjYhjH7bgWr-ta6gN5i9t-hSzubZWn7U_6PeQHSGcWruPgsTwifjdj1NYbNxqZ5cnIm7hvQ",
  },
];

export default function AboutPage() {
  const [demoOpen, setDemoOpen] = useState(false);

  return (
    <main className="min-h-screen bg-[#f9f9ff] text-[#151c29]">
      <header className="sticky top-0 z-40 border-b border-[rgba(190,201,192,0.32)] bg-white/92 backdrop-blur-md">
        <div className="mx-auto flex h-20 max-w-[1280px] items-center justify-between px-5 lg:px-16">
          <Link href="/about" className="text-2xl font-bold text-[#004f31]">
            AISAM
          </Link>
          <nav className="hidden items-center gap-8 text-sm font-semibold text-[#3f4942] md:flex">
            <a href="#solutions" className="transition hover:text-[#004f31]">
              Solutions
            </a>
            <a href="#about" className="border-b-2 border-[#004f31] pb-1 text-[#004f31]">
              About Us
            </a>
            <a href="#team" className="transition hover:text-[#004f31]">
              Case Studies
            </a>
            <a href="#features" className="transition hover:text-[#004f31]">
              Pricing
            </a>
            <a href="#footer" className="transition hover:text-[#004f31]">
              Contact
            </a>
          </nav>
          <Link
            href="/login"
            className="inline-flex h-11 items-center justify-center rounded-lg bg-[#004f31] px-6 text-sm font-bold text-white transition hover:opacity-90"
          >
            Get Started
          </Link>
        </div>
      </header>

      <section
        id="about"
        className="relative min-h-[calc(100vh-80px)] overflow-hidden bg-[#f0f3ff]"
      >
        <img
          src={missionImage}
          alt=""
          className="absolute inset-0 size-full object-cover"
          aria-hidden="true"
        />
        <div className="absolute inset-0 bg-[rgba(249,249,255,0.82)]" />
        <div className="relative mx-auto flex min-h-[calc(100vh-80px)] max-w-[1280px] flex-col items-center justify-center px-5 py-20 text-center lg:px-16">
          <div className="mb-6 rounded-full bg-[#c0e9d2] px-4 py-1.5 text-xs font-bold text-[#294e3d]">
            Empowering Modern Marketing
          </div>
          <h1 className="max-w-4xl text-4xl font-bold leading-[1.12] text-[#151c29] sm:text-5xl lg:text-[48px]">
            Intelligent AI-Powered Social Media Management Platform
          </h1>
          <p className="mt-6 max-w-2xl text-lg leading-7 text-[#3f4942]">
            AISAM helps businesses create content, schedule, analyze, and optimize
            ad campaigns — all in one place.
          </p>
          <div className="mt-10 flex flex-wrap justify-center gap-4">
            <Link
              href="/register"
              className="inline-flex h-14 items-center justify-center rounded-lg bg-[#004f31] px-8 text-sm font-bold text-white shadow-lg shadow-[rgba(0,79,49,0.12)] transition hover:shadow-xl"
            >
              Try for Free
            </Link>
            <button
              type="button"
              hidden={!demoEnabled}
              onClick={() => setDemoOpen(true)}
              className="inline-flex h-14 items-center justify-center gap-2 rounded-lg border border-[#bec9c0] bg-white px-8 text-sm font-bold text-[#004f31] transition hover:bg-[#f0f3ff]"
            >
              <Play className="size-4" />
              View Demo
            </button>
          </div>
        </div>
      </section>

      <section className="bg-white py-24">
        <div className="mx-auto grid max-w-[1280px] items-center gap-16 px-5 md:grid-cols-2 lg:px-16">
          <div>
            <h2 className="mb-8 text-3xl font-bold text-[#004f31]">
              Our Mission
            </h2>
            <p className="mb-6 text-lg leading-8 text-[#3f4942]">
              At AISAM, we believe that AI is not just a technical tool but the
              key to unlocking human creativity in the digital age.
            </p>
            <p className="text-lg leading-8 text-[#3f4942]">
              Our mission is to democratize the power of AI in Marketing, helping
              every business — from startups to large corporations — optimize their
              social presence, connect more deeply with customers, and drive
              sustainable growth through smart data and natural content automation.
            </p>
          </div>
          <div className="relative">
            <div className="absolute inset-0 rotate-3 scale-105 rounded-xl bg-[rgba(0,79,49,0.1)]" />
            <img
              src={missionImage}
              alt="Our Mission Illustration"
              className="relative h-[400px] w-full rounded-xl object-cover shadow-2xl"
            />
          </div>
        </div>
      </section>

      <section className="bg-[#004f31] py-16">
        <div className="mx-auto max-w-[1280px] px-5 lg:px-16">
          <div className="grid gap-12 text-center text-white md:grid-cols-3">
            {stats.map(([value, label]) => (
              <div key={label}>
                <div className="mb-2 text-4xl font-bold lg:text-[48px]">
                  {value}
                </div>
                <div className="text-sm font-bold opacity-80">{label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="features" className="bg-[#f0f3ff] py-24">
        <div className="mx-auto max-w-[1280px] px-5 lg:px-16">
          <h2 className="mb-16 text-center text-3xl font-bold">
            Why choose AISAM?
          </h2>
          <div className="grid gap-6 md:grid-cols-3">
            {featureCards.map((feature) => {
              const Icon = feature.icon;
              return (
                <article
                  key={feature.title}
                  className="flex h-full flex-col rounded-xl border border-[rgba(190,201,192,0.35)] bg-white p-6 transition hover:-translate-y-1 hover:shadow-xl"
                >
                  <div className="mb-6 grid size-12 place-items-center rounded-lg bg-[#c0e9d2] text-[#004f31]">
                    <Icon className="size-5" />
                  </div>
                  <h3 className="mb-4 text-2xl font-semibold">{feature.title}</h3>
                  <p className="text-base leading-6 text-[#3f4942]">
                    {feature.body}
                  </p>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <section id="team" className="bg-white py-24">
        <div className="mx-auto max-w-[1280px] px-5 lg:px-16">
          <h2 className="mb-16 text-center text-3xl font-bold">Founding Team</h2>
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {foundingTeam.map((member) => (
              <article key={member.name} className="flex flex-col items-center text-center">
                <div className="mb-6 size-48 overflow-hidden rounded-full p-2 outline outline-4 outline-[rgba(192,233,210,0.5)]">
                  <img
                    src={member.image}
                    alt={member.name}
                    className="size-full rounded-full object-cover"
                  />
                </div>
                <h3 className="mb-1 text-2xl font-semibold">{member.name}</h3>
                <p className="mb-3 text-sm font-bold text-[#004f31]">
                  {member.role}
                </p>
                <p className="text-base leading-6 text-[#3f4942]">{member.bio}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-[#f9f9ff] py-24">
        <div className="mx-auto max-w-[1280px] px-5 lg:px-16">
          <div className="relative overflow-hidden rounded-[24px] bg-[#004f31] p-8 text-center text-white sm:p-16">
            <div
              className="pointer-events-none absolute inset-0 opacity-10"
              style={{
                backgroundImage:
                  "radial-gradient(#ffffff 1px, transparent 1px)",
                backgroundSize: "32px 32px",
              }}
            />
            <div className="relative z-10">
              <h2 className="mb-6 text-4xl font-bold lg:text-[48px]">
                Ready to start?
              </h2>
              <p className="mx-auto mb-10 max-w-2xl text-lg leading-7 opacity-90">
                Join 10,000+ brands changing how they do marketing with the power
                of AI.
              </p>
              <Link
                href="/register"
                className="mb-6 inline-flex h-16 items-center justify-center rounded-lg bg-white px-10 text-lg font-bold text-[#004f31] transition hover:bg-[#f0f3ff]"
              >
                Create Free Account
              </Link>
              <p className="text-xs font-semibold opacity-70">
                Forever free with the Basic plan. No credit card required.
              </p>
            </div>
          </div>
        </div>
      </section>

      <footer id="footer" className="bg-[#e1e8fb]">
        <div className="mx-auto flex max-w-[1100px] flex-col items-center justify-between gap-6 px-5 py-12 md:flex-row lg:px-16">
          <div className="flex flex-col items-center gap-2 md:items-start">
            <div className="text-2xl font-bold">AISAM</div>
            <p className="text-xs font-semibold text-[#3f4942]">
              © 2024 AISAM AI Platform. All rights reserved.
            </p>
          </div>
          <div className="flex flex-wrap justify-center gap-8 text-xs font-semibold text-[#3f4942]">
            <a href="#" className="transition hover:text-[#004f31]">
              Privacy Policy
            </a>
            <a href="#solutions" className="transition hover:text-[#004f31]">
              Solutions
            </a>
            <a href="#" className="transition hover:text-[#004f31]">
              Blog
            </a>
          </div>
        </div>
      </footer>

      <DemoModal open={demoEnabled && demoOpen} onClose={() => setDemoOpen(false)} />
    </main>
  );
}

function DemoModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  return (
    <div
      className={cn(
        "fixed inset-0 z-50 grid place-items-center bg-black/50 p-5",
        !open && "hidden",
      )}
    >
      <section className="w-full max-w-3xl rounded-xl bg-white p-5 shadow-2xl">
        <div className="mb-4 flex items-center justify-between gap-4">
          <h2 className="text-xl font-bold text-[#004f31]">AISAM Product Demo</h2>
          <button
            type="button"
            onClick={onClose}
            className="grid size-9 place-items-center rounded-full border border-[#bec9c0]"
            aria-label="Close demo"
          >
            <X className="size-4" />
          </button>
        </div>
        <div className="grid aspect-video place-items-center rounded-lg bg-[#f0f3ff] text-sm font-semibold text-[#3f4942]">
          Demo asset pending release.
        </div>
      </section>
    </div>
  );
}
