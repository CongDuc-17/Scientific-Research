import { useEffect, useRef, useState } from "react";
import { Card, CardHeader, CardTitle, CardContent } from "./ui/card"; // Import Shadcn Card

interface AIData {
  frame_id: number;
  objects: {
    id: number;
    class: string;
    distance_m: number;
    bbox: [number, number, number, number]; // [x1, y1, x2, y2]
  }[];
}

const LiveCameraView = () => {
  // 1. Tạo các Ref để quản lý DOM mà không render lại
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const ctxRef = useRef<CanvasRenderingContext2D | null>(null);
  const wsRef = useRef<WebSocket | null>(null);
  const aiDataRef = useRef<AIData | null>(null); // Lưu dữ liệu AI mới nhất

  // 2. State để quản lý trạng thái camera (Tùy chọn)
  const [cameraError, setCameraError] = useState<string | null>(null);

  // --- EFFECT 1: Thiết lập Camera cục bộ và Canvas drawing context ---
  useEffect(() => {
    async function setupCamera() {
      try {
        // Yêu cầu quyền truy cập camera cục bộ của máy
        const stream = await navigator.mediaDevices.getUserMedia({
          video: {
            width: { ideal: 640 }, // Độ phân giải tối ưu cho NCKH
            height: { ideal: 480 },
            frameRate: { ideal: 24 }, // Yêu cầu FPS lý tưởng
          },
          audio: false, // Không cần âm thanh
        });

        if (videoRef.current) {
          videoRef.current.srcObject = stream; // Hiển thị luồng video vào thẻ <video>
        }

        // Thiết lập Canvas rendering context
        if (canvasRef.current) {
          ctxRef.current = canvasRef.current.getContext("2d");
        }

        // Bắt đầu vòng lặp vẽ
        startDrawingLoop();
      } catch (err) {
        console.error("Lỗi truy cập camera:", err);
        setCameraError("Không thể truy cập camera. Vui lòng cấp quyền.");
      }
    }

    setupCamera();

    // Cleanup khi Component unmount
    return () => {
      stopDrawingLoop();
      // Đóng luồng camera
      if (videoRef.current && videoRef.current.srcObject) {
        (videoRef.current.srcObject as MediaStream)
          .getTracks()
          .forEach((track) => track.stop());
      }
    };
  }, []);

  // --- EFFECT 2: Kết nối WebSocket để nhận dữ liệu AI (Giả lập) ---
  useEffect(() => {
    // Kết nối tới WebSocket của Backend AI (ví dụ: ws://localhost:8765)
    // wsRef.current = new WebSocket('ws://localhost:8765');
    // wsRef.current.onmessage = (event) => {
    //   aiDataRef.current = JSON.parse(event.data); // Cập nhật Ref chứa dữ liệu mới nhất
    // };

    // --- Giả lập dữ liệu AI cho NCKH ---
    const timer = setInterval(() => {
      // Giả lập dữ liệu đổi frame
      aiDataRef.current = {
        frame_id: Date.now() % 1000,
        objects: [
          {
            id: 1,
            class: "car",
            distance_m: (Math.random() * 20).toFixed(1) as any,
            bbox: [20, 50, 200, 200],
          },
          {
            id: 2,
            class: "person",
            distance_m: (Math.random() * 10).toFixed(1) as any,
            bbox: [250, 100, 350, 400],
          },
          { id: 3, class: "car", distance_m: 8.5, bbox: [400, 20, 600, 150] },
        ],
      };
    }, 50); // Cập nhật dữ liệu AI mỗi 50ms (20 FPS)

    return () => {
      if (wsRef.current) wsRef.current.close();
      clearInterval(timer); // Cleanup giả lập
    };
  }, []);

  // --- Vòng lặp vẽ và Logic Canvas ---
  const requestAnimationFrameId = useRef<number>();

  const startDrawingLoop = () => {
    if (!ctxRef.current || !videoRef.current || !canvasRef.current) return;

    // function draw() {
    //   if (!ctxRef.current || !videoRef.current || !canvasRef.current) return;

    //   const ctx = ctxRef.current;
    //   const video = videoRef.current;
    //   const canvas = canvasRef.current;
    //   const aiData = aiDataRef.current;

    //   // 1. Xóa canvas cũ
    //   ctx.clearRect(0, 0, canvas.width, canvas.height);

    //   // 2. Vẽ dữ liệu AI lên canvas nếu có
    //   if (aiData) {
    //     aiData.objects.forEach((obj) => {
    //       const [x1, y1, x2, y2] = obj.bbox;
    //       const width = x2 - x1;
    //       const height = y2 - y1;

    //       // Cấu hình Bounding Box
    //       ctx.strokeStyle = obj.class === "person" ? "#ef4444" : "#22c55e"; // Màu đỏ cho người, xanh cho xe (Tailwind colors)
    //       ctx.lineWidth = 3;
    //       ctx.beginPath();
    //       ctx.roundRect(x1, y1, width, height, 10); // Vẽ hình chữ nhật góc bo tròn
    //       ctx.stroke();

    //       // Cấu hình Nhãn và Khoảng cách
    //       const text = `${obj.class} - ${obj.distance_m}m`;
    //       ctx.font = "bold 16px Inter, sans-serif"; // Font Inter chuẩn Shadcn
    //       const textWidth = ctx.measureText(text).width;
    //       const textHeight = 24;

    //       // Vẽ nền cho nhãn (Label background)
    //       ctx.fillStyle = obj.class === "person" ? "#ef4444" : "#22c55e";
    //       ctx.beginPath();
    //       ctx.roundRect(
    //         x1 - 1,
    //         y1 - textHeight,
    //         textWidth + 10,
    //         textHeight,
    //         [8, 8, 0, 0],
    //       ); // Bo tròn 2 góc trên
    //       ctx.fill();

    //       // Vẽ chữ (Label text)
    //       ctx.fillStyle = "#ffffff"; // Màu trắng
    //       ctx.fillText(text, x1 + 5, y1 - 7);
    //     });
    //   }

    //   // 3. Yêu cầu vẽ khung hình tiếp theo (Vòng lặp không render lại React)
    //   requestAnimationFrameId.current = requestAnimationFrame(draw);
    // }

    // draw(); // Bắt đầu vòng lặp
  };

  const stopDrawingLoop = () => {
    if (requestAnimationFrameId.current) {
      cancelAnimationFrame(requestAnimationFrameId.current);
    }
  };

  return (
    <Card className="aspect-video relative overflow-hidden bg-gray-900 border-gray-700 w-full h-full p-0">
      <CardHeader className="absolute top-0 left-0 w-full z-10 p-4 pb-0 bg-gradient-to-b from-black/60 to-transparent">
        <CardTitle className="text-white">Camera Feed</CardTitle>
        <p className="text-sm text-gray-300">This is a card component.</p>
      </CardHeader>

      <CardContent className="p-0 w-full h-full relative">
        {cameraError ? (
          <div className="flex items-center justify-center w-full h-full text-white text-lg">
            {cameraError}
          </div>
        ) : (
          <>
            {/* 1. Thẻ video hiển thị luồng camera gốc (Độ trễ thấp nhất) */}
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className="absolute top-0 left-0 w-full h-full object-cover"
            />
            {/* 2. Thẻ canvas lồng đè để vẽ Bounding Box/Nhãn */}
            <canvas
              ref={canvasRef}
              width={640} // Kích thước logic, nên khớp với video
              height={480}
              className="absolute top-0 left-0 w-full h-full object-cover z-1" // Z-index cao hơn video
            />
          </>
        )}
      </CardContent>
    </Card>
  );
};

export default LiveCameraView;
