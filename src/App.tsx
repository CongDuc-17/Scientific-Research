import { useState, useEffect } from "react";
import { Card, CardTitle } from "./components/ui/card";
import { ChartLineInteractive } from "./components/ChartLine";

import { LiveLocationMap } from "./components/Map";
function App() {
  const [metrics, setMetrics] = useState({
    min_distance: 0,
    time_to_collision: 0,
    status: "SAFE",
  });

  // useEffect(() => {
  //   const fetchData = async () => {
  //     try {
  //       const response = await fetch("http://localhost:5000/api/data");
  //       const data = await response.json();
  //       setMetrics(data);
  //     } catch (error) {
  //       console.error("Lỗi kết nối tới server Python:", error);
  //     }
  //   };

  //   const interval = setInterval(fetchData, 100);
  //   return () => clearInterval(interval);
  // }, []);

  useEffect(() => {
    // Định nghĩa sẵn 3 kịch bản
    const mockStates = [
      { min_distance: 25.4, time_to_collision: 5.2, status: "SAFE" },
      { min_distance: 12.5, time_to_collision: 2.1, status: "WARNING" },
      { min_distance: 3.2, time_to_collision: 0.8, status: "DANGER" },
    ];

    let currentIndex = 0;

    // Chuyển đổi trạng thái mỗi 3 giây (3000ms)
    const interval = setInterval(() => {
      currentIndex = (currentIndex + 1) % mockStates.length;
      setMetrics(mockStates[currentIndex]);
    }, 500);

    // Dọn dẹp interval khi Component bị hủy
    return () => clearInterval(interval);
  }, []);

  const getTextColor = (status: string) => {
    if (status === "DANGER") return "text-red-600";
    if (status === "WARNING") return "text-amber-500";
    return "text-green-600";
  };

  const getBgColor = (status: string) => {
    if (status === "DANGER") return "bg-red-600";
    if (status === "WARNING") return "bg-amber-500";
    return "bg-green-600";
  };

  const getAlertMessage = (status: string) => {
    if (status === "DANGER") return "Immediate collision risk detected!";
    if (status === "WARNING") return "Maintain safe distance.";
    return "Path is clear and safe.";
  };

  return (
    <div>
      <div className="text-3xl font-bold shadow p-8">
        Collision Detection Dashboard
      </div>

      <div className="flex items-stretch justify-center gap-8 p-8">
        <div className="w-3/4 shadow-md h-[600px] rounded-xl overflow-hidden relative bg-black">
          <div className="absolute top-0 left-0 w-full z-10 p-4 bg-linear-to-b from-black/70 to-transparent">
            <h2 className="text-white font-bold text-xl">Camera Feed</h2>
            <p className="text-sm text-gray-300">Live Object Detection</p>
          </div>
          <img
            src="http://localhost:5000/video_feed"
            alt="AI Camera Stream"
            className="absolute top-0 left-0 w-full h-full object-cover"
          />
        </div>

        <div className="w-1/4 h-[600px] flex flex-col gap-4">
          <Card className="p-4 shadow-sm border-gray-200">
            <CardTitle>
              <div className="font-bold text-xl">Current distance min</div>
            </CardTitle>
            <div
              className={`text-5xl font-bold transition-colors duration-300 ${getTextColor(metrics.status)}`}
            >
              {metrics.min_distance} m
            </div>
            <div className="text-gray-600">to closest object</div>
          </Card>

          <Card className="p-4 shadow-sm border-gray-200">
            <CardTitle>
              <div className="font-bold text-xl">Time to Collision</div>
            </CardTitle>
            <div
              className={`text-5xl font-bold transition-colors duration-300 ${getTextColor(metrics.status)}`}
            >
              {metrics.time_to_collision} s
            </div>
            <div className="text-gray-600">Critical less than 1.5s</div>
          </Card>

          <Card
            className={`p-4 w-full flex-1 flex flex-col items-center justify-center gap-2 text-center text-white transition-all duration-500 shadow-lg ${getBgColor(metrics.status)}`}
          >
            <div className="font-bold text-4xl tracking-wider">
              {metrics.status}
            </div>
            <div className="text-lg font-medium">
              {getAlertMessage(metrics.status)}
            </div>
          </Card>
        </div>
      </div>

      <div className="p-8 grid grid-cols-2 gap-8">
        <ChartLineInteractive />
        <LiveLocationMap />
      </div>
    </div>
  );
}

export default App;
