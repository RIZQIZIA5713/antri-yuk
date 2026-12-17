export type QueueStatus = "Menunggu" | "Dipanggil" | "Selesai" | "Dibatalkan";

export type Queue = {
  id: number;
  placeId: number | string;
  serviceId: number | string;
  placeName: string;
  serviceName: string;
  number: string;
  currentServingNumber?: string;
  position: number;
  estimatedTime: number;
  status: QueueStatus;
  createdAt: string;
};

export const queues: Queue[] = [
  {
    id: 101,
    placeId: 1,
    serviceId: 1,
    placeName: "Klinik Sehat Sentosa",
    serviceName: "Poli Umum & Konsultasi",
    number: "A-014",
    currentServingNumber: "A-011",
    position: 3,
    estimatedTime: 15,
    status: "Menunggu",
    createdAt: "Hari ini, 09:15 WIB",
  },
  {
    id: 102,
    placeId: 2,
    serviceId: 3,
    placeName: "Bank Digital Nusantara",
    serviceName: "Customer Service & Pembukaan Rekening",
    number: "B-008",
    currentServingNumber: "B-008",
    position: 0,
    estimatedTime: 0,
    status: "Selesai",
    createdAt: "Kemarin, 14:20 WIB",
  },
];