export type CommunicationPoint = {
  date: string;
  email: number;
  whatsapp: number;
};

const emailVolume = [
  42, 48, 35, 56, 62, 45, 38,
  52, 61, 49, 72, 58, 43, 37,
  65, 54, 78, 63, 42, 39, 58,
  72, 81, 65, 48, 53, 60, 75,
  68, 70,
];

const whatsappVolume = [
  18, 24, 15, 32, 28, 21, 19,
  27, 35, 24, 38, 31, 22, 18,
  36, 29, 42, 34, 21, 20, 32,
  39, 45, 33, 26, 28, 31, 40,
  37, 42,
];

export const communicationData: CommunicationPoint[] =
  emailVolume.map((email, index) => ({
    date: `Nov ${index + 1}`,
    email,
    whatsapp: whatsappVolume[index],
  }));

export const deliveryData = [
  {
    name: "Delivered",
    value: 2445,
    color: "#228B22",
  },
  {
    name: "Failed",
    value: 20,
    color: "#DC143C",
  },
  {
    name: "Pending",
    value: 15,
    color: "#F59E0B",
  },
];

export const deliveryTotal = deliveryData.reduce(
  (total, item) => total + item.value,
  0
);