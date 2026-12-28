"use client";

import { useState, useId } from "react";
import { useReducedMotion } from "motion/react";
import { Activity } from "lucide-react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { communicationData } from "@/data/dashboard-demo";
import { cn } from "@/lib/utils";

const periods = [7, 14, 30] as const;

type Period = (typeof periods)[number];

export function CommunicationChart() {
  const [period, setPeriod] = useState<Period>(7);
  const reduceMotion = useReducedMotion();

  const emailGradient = useId();
  const whatsappGradient = useId();

  const data = communicationData.slice(-period);

  const emailTotal = data.reduce(
    (total, item) => total + item.email,
    0
  );

  const whatsappTotal = data.reduce(
    (total, item) => total + item.whatsapp,
    0
  );

  return (
    <section className="min-w-0 rounded-2xl border border-border bg-card p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Activity className="size-5 text-primary" />

            <h2 className="font-heading text-lg font-semibold">
              Communication Activity
            </h2>
          </div>

          <p className="mt-1 text-sm text-muted-foreground">
            Email and WhatsApp message trends
          </p>
        </div>

        <div className="flex rounded-xl border border-border bg-muted/40 p-1">
          {periods.map((item) => (
            <button
              key={item}
              type="button"
              aria-pressed={period === item}
              onClick={() => setPeriod(item)}
              className={cn(
                "rounded-lg px-3 py-1.5 text-xs font-medium transition-colors",
                period === item
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              {item}D
            </button>
          ))}
        </div>
      </div>

      <div className="mt-6 flex flex-wrap gap-8">
        <div>
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <span className="size-2.5 rounded-full bg-[#228B22]" />
            Email
          </div>

          <p className="mt-2 font-heading text-2xl font-bold">
            {emailTotal.toLocaleString("en-IN")}
          </p>
        </div>

        <div>
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <span className="size-2.5 rounded-full bg-[#4ADE80]" />
            WhatsApp
          </div>

          <p className="mt-2 font-heading text-2xl font-bold">
            {whatsappTotal.toLocaleString("en-IN")}
          </p>
        </div>
      </div>

      <div className="mt-8 h-280px w-full sm:h-320px">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart
            data={data}
            margin={{
              top: 10,
              right: 10,
              left: -20,
              bottom: 0,
            }}
          >
            <defs>
              <linearGradient
                id={emailGradient}
                x1="0"
                y1="0"
                x2="0"
                y2="1"
              >
                <stop
                  offset="5%"
                  stopColor="#228B22"
                  stopOpacity={0.4}
                />

                <stop
                  offset="95%"
                  stopColor="#228B22"
                  stopOpacity={0}
                />
              </linearGradient>

              <linearGradient
                id={whatsappGradient}
                x1="0"
                y1="0"
                x2="0"
                y2="1"
              >
                <stop
                  offset="5%"
                  stopColor="#4ADE80"
                  stopOpacity={0.25}
                />

                <stop
                  offset="95%"
                  stopColor="#4ADE80"
                  stopOpacity={0}
                />
              </linearGradient>
            </defs>

            <CartesianGrid
              vertical={false}
              strokeDasharray="4 4"
              stroke="var(--border)"
            />

            <XAxis
              dataKey="date"
              axisLine={false}
              tickLine={false}
              tickMargin={12}
              minTickGap={20}
              tick={{
                fill: "var(--muted-foreground)",
                fontSize: 11,
              }}
            />

            <YAxis
              axisLine={false}
              tickLine={false}
              allowDecimals={false}
              tick={{
                fill: "var(--muted-foreground)",
                fontSize: 11,
              }}
            />

            <Tooltip
              contentStyle={{
                backgroundColor: "var(--card)",
                border: "1px solid var(--border)",
                borderRadius: "12px",
                color: "var(--foreground)",
                fontSize: "12px",
              }}
              labelStyle={{
                color: "var(--foreground)",
                marginBottom: "6px",
              }}
            />

            <Area
              type="monotone"
              dataKey="email"
              name="Email"
              stroke="#228B22"
              strokeWidth={2.5}
              fill={`url(#${emailGradient})`}
              isAnimationActive={!reduceMotion}
            />

            <Area
              type="monotone"
              dataKey="whatsapp"
              name="WhatsApp"
              stroke="#4ADE80"
              strokeWidth={2.5}
              fill={`url(#${whatsappGradient})`}
              isAnimationActive={!reduceMotion}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      <p className="mt-4 text-xs text-muted-foreground">
        Illustrative historical data for dashboard preview.
      </p>
    </section>
  );
}