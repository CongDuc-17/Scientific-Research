import { useState, useEffect } from "react";
import {
  Map,
  MapMarker,
  MapPopup,
  MapTileLayer,
  MapZoomControl,
} from "./ui/map";
import { Card } from "./ui/card";

export function LiveLocationMap() {
  const [position, setPosition] = useState<[number, number] | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!navigator.geolocation) {
      setErrorMsg("Trình duyệt của bạn không hỗ trợ định vị GPS.");
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = pos.coords.latitude;
        const lng = pos.coords.longitude;
        setPosition([lat, lng]);
      },
      (err) => {
        console.error("Lỗi lấy vị trí: ", err);
        setErrorMsg(
          "Không thể lấy vị trí. Vui lòng cấp quyền vị trí cho trang web.",
        );

        setPosition([21.0285, 105.8542]);
      },
      {
        enableHighAccuracy: true, // Ưu tiên độ chính xác cao nhất có thể
        timeout: 10000, // Chờ tối đa 10 giây
        maximumAge: 0, // Không dùng vị trí đã lưu cache (lấy mới hoàn toàn)
      },
    );
  }, []);

  if (errorMsg && !position) {
    return <div className="p-4 text-red-500 font-bold">{errorMsg}</div>;
  }

  if (!position) {
    return (
      <div className="flex items-center justify-center w-full h-[400px] bg-gray-100 rounded-xl">
        <span className="text-gray-500 animate-pulse">
          Đang tìm vị trí của bạn...
        </span>
      </div>
    );
  }

  return (
    <Card className="w-full h-120 rounded-xl overflow-hidden shadow-md relative">
      <div>
        <h2 className="text-xl font-bold p-4">Live Location Map</h2>
      </div>
      <div className="w-full rounded-xl overflow-hidden shadow-md absolute bottom-0">
        <Map center={position} zoom={15}>
          <MapTileLayer />
          <MapZoomControl />
          <MapMarker position={position}>
            <MapPopup>Bạn đang ở đây!</MapPopup>
          </MapMarker>
        </Map>
      </div>
    </Card>
  );
}
