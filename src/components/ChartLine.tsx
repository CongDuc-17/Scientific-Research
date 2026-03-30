"use client";

import * as React from "react";
import { CartesianGrid, Line, LineChart, XAxis, YAxis } from "recharts";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "./ui/card";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "./ui/chart";

export const description = "Real-time collision metrics chart";

// Mock data: Mô phỏng kịch bản 1 chiếc xe đang từ xa tiến lại gần,
// sau đó phanh gấp (khoảng cách giảm dần, sau đó giữ nguyên hoặc tăng nhẹ)
const generateMockData = () => {
  const data = [];
  const now = new Date();

  // Tạo 30 điểm dữ liệu cho 30 giây qua
  let currentDist = 30.0;
  for (let i = 30; i >= 0; i--) {
    const time = new Date(now.getTime() - i * 1000).toISOString();

    // Giả lập logic xe tiến lại gần
    if (i > 20)
      currentDist -= Math.random() * 0.5 + 0.5; // Xe chạy đều
    else if (i > 10)
      currentDist -= Math.random() * 2 + 1; // Xe tiến sát rất nhanh
    else currentDist += Math.random() * 0.5; // Xe đã phanh lại, khoảng cách giãn ra nhẹ

    if (currentDist < 1.5) currentDist = 1.5; // Giới hạn không cho âm

    // Tốc độ giả định khoảng 5m/s -> Thời gian va chạm = Khoảng cách / Tốc độ
    const ttc = currentDist / 5.0;

    data.push({
      time: time,
      distance: parseFloat(currentDist.toFixed(1)),
      timeToCollision: parseFloat(ttc.toFixed(1)),
    });
  }
  return data;
};

const chartData = generateMockData();

const chartConfig = {
  views: {
    label: "Metrics",
  },
  distance: {
    label: "Distance (m)",
    color: "#22c55e",
  },
  timeToCollision: {
    label: "Time to Collision (s)",
    color: "#ef4444",
  },
} satisfies ChartConfig;

export function ChartLineInteractive() {
  const [activeChart, setActiveChart] =
    React.useState<keyof typeof chartConfig>("distance");

  // Thay vì tính TỔNG (Sum), chúng ta sẽ lấy giá trị HIỆN TẠI (Latest) ở khung hình cuối cùng
  const latestValues = React.useMemo(() => {
    const lastDataPoint = chartData[chartData.length - 1];
    return {
      distance: lastDataPoint.distance,
      timeToCollision: lastDataPoint.timeToCollision,
    };
  }, []);

  return (
    <Card className="py-4 sm:py-0 w-full shadow-md border-gray-200">
      <CardHeader className="flex flex-col items-stretch border-b p-0 sm:flex-row">
        <div className="flex flex-1 flex-col justify-center gap-1 px-6 py-4 sm:py-6">
          <CardTitle className="text-xl">Real-time Analytics</CardTitle>
          <CardDescription>
            Live monitoring for the last 30 seconds
          </CardDescription>
        </div>
        <div className="flex">
          {["distance", "timeToCollision"].map((key) => {
            const chart = key as keyof typeof chartConfig;
            return (
              <button
                key={chart}
                data-active={activeChart === chart}
                className="flex flex-1 flex-col justify-center gap-1 border-t px-6 py-4 text-left even:border-l data-[active=true]:bg-muted/50 sm:border-t-0 sm:border-l sm:px-8 sm:py-6 transition-colors"
                onClick={() => setActiveChart(chart)}
              >
                <span className="text-xs text-muted-foreground font-medium">
                  {chartConfig[chart].label}
                </span>
                <span className="text-lg leading-none font-bold sm:text-3xl">
                  {latestValues[key as keyof typeof latestValues]}
                  <span className="text-sm font-normal text-muted-foreground ml-1">
                    {key === "distance" ? "m" : "s"}
                  </span>
                </span>
              </button>
            );
          })}
        </div>
      </CardHeader>

      <CardContent className="px-2 sm:p-6">
        <ChartContainer
          config={chartConfig}
          className="aspect-auto h-[250px] w-full"
        >
          <LineChart
            accessibilityLayer
            data={chartData}
            margin={{
              left: 12,
              right: 12,
              top: 10,
            }}
          >
            <CartesianGrid vertical={false} strokeDasharray="3 3" />

            {/* Trục X hiển thị Thời Gian (Giây) */}
            <XAxis
              dataKey="time"
              tickLine={false}
              axisLine={false}
              tickMargin={8}
              minTickGap={32}
              tickFormatter={(value) => {
                const date = new Date(value);
                // Chỉ hiển thị Phút:Giây (VD: 10:45)
                return date.toLocaleTimeString("en-US", {
                  minute: "2-digit",
                  second: "2-digit",
                });
              }}
            />

            <YAxis
              tickLine={false}
              axisLine={false}
              tickMargin={8}
              domain={["auto", "auto"]}
            />

            <ChartTooltip
              content={
                <ChartTooltipContent
                  className="w-[180px]"
                  nameKey="views"
                  labelFormatter={(value) => {
                    return new Date(value).toLocaleTimeString("en-US", {
                      hour: "2-digit",
                      minute: "2-digit",
                      second: "2-digit",
                    });
                  }}
                />
              }
            />

            <Line
              dataKey={activeChart}
              type="monotone"
              stroke={`var(--color-${activeChart})`}
              strokeWidth={3}
              dot={false}
              activeDot={{ r: 6 }}
            />
          </LineChart>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}
