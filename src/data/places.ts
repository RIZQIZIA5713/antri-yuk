export type ServiceItem = {
  id: string;
  name: string;
  queue: number;
  duration: number;
  queueCount: number;
  estimatedMinutes: number;
};

export type PlaceItem = {
  id: string | number;
  name: string;
  category: string;
  address: string;
  isOpen: boolean;
  imageUrl: string;
  image: string;
  description?: string;
  hours?: string;
  services: ServiceItem[];
};

export const categories: string[] = [
  "Semua",
  "Kesehatan",
  "Kecantikan",
  "Otomotif",
];

const KLINIK_IMAGE =
  "https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?auto=format&fit=crop&w=1000&q=80";
const BARBERSHOP_IMAGE =
  "https://images.unsplash.com/photo-1585747860715-2ba37e788b70?auto=format&fit=crop&w=1000&q=80";
const BENGKEL_IMAGE =
  "https://images.unsplash.com/photo-1487754180451-c456f719a1fc?auto=format&fit=crop&w=1000&q=80";

function createService(
  id: string,
  name: string,
  queue: number,
  duration: number,
): ServiceItem {
  return {
    id,
    name,
    queue,
    duration,
    queueCount: queue,
    estimatedMinutes: duration,
  };
}

export const places: PlaceItem[] = [
  {
    id: "klinik-sehat-prima",
    name: "Klinik Sehat Prima",
    category: "Kesehatan",
    address: "Jl. Teuku Umar, Banda Aceh",
    isOpen: true,
    imageUrl: KLINIK_IMAGE,
    image: KLINIK_IMAGE,
    description:
      "Layanan pemeriksaan kesehatan umum, gigi, dan anak dengan jadwal antrean teratur.",
    hours: "08.00 - 21.00 WIB",
    services: [
      createService("pemeriksaan-umum", "Pemeriksaan Umum", 5, 15),
      createService("pemeriksaan-gigi", "Pemeriksaan Gigi", 2, 20),
      createService("pemeriksaan-anak", "Pemeriksaan Anak", 1, 20),
    ],
  },
  {
    id: "barbershop-aesthetic",
    name: "Barbershop Aesthetic",
    category: "Kecantikan",
    address: "Jl. T. Nyak Arief, Banda Aceh",
    isOpen: true,
    imageUrl: BARBERSHOP_IMAGE,
    image: BARBERSHOP_IMAGE,
    description:
      "Layanan potong rambut dan perawatan rambut dengan estimasi waktu yang jelas.",
    hours: "10.00 - 22.00 WIB",
    services: [
      createService("potong-rambut", "Potong Rambut", 3, 15),
      createService("hair-treatment", "Hair Treatment", 2, 30),
    ],
  },
  {
    id: "bengkel-maju-jaya",
    name: "Bengkel Maju Jaya",
    category: "Otomotif",
    address: "Jl. Moh. Hasan, Banda Aceh",
    isOpen: true,
    imageUrl: BENGKEL_IMAGE,
    image: BENGKEL_IMAGE,
    description:
      "Layanan servis berkala dan ganti oli kendaraan tanpa antre menumpuk di bengkel.",
    hours: "08.00 - 18.00 WIB",
    services: [
      createService("servis-motor", "Servis Motor", 4, 30),
      createService("ganti-oli", "Ganti Oli", 2, 15),
    ],
  },
];

export const PLACES_DATA = places;

export function getPlaceById(placeId?: string | number): PlaceItem {
  if (placeId === undefined || placeId === null || placeId === "") {
    return places[0];
  }
  const target = String(placeId).toLowerCase();
  return (
    places.find(
      (item) =>
        String(item.id).toLowerCase() === target ||
        item.name.toLowerCase() === target,
    ) ?? places[0]
  );
}
