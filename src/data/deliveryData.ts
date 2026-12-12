export interface Municipality {
  name: string;
  homePrice: number;
  officePrice: number;
}

export interface Wilaya {
  code: string;
  name: string;
  municipalities: Municipality[];
}

export interface DeliveryCompany {
  id: string;
  name: string;
  estimatedDays: string;
  extraFee?: number;
}

export const DELIVERY_COMPANIES: DeliveryCompany[] = [
  { id: "yalidine", name: "Yalidine Express", estimatedDays: "1 - 3 أيام", extraFee: 0 },
  { id: "zr", name: "ZR Express", estimatedDays: "1 - 3 أيام", extraFee: 0 },
  { id: "maystro", name: "Maystro Delivery", estimatedDays: "2 - 4 أيام", extraFee: 0 },
];

export const WILAYAS_DATA: Wilaya[] = [
  {
    code: "14",
    name: "تيارت",
    municipalities: [
      { name: "تيارت", homePrice: 600, officePrice: 350 },
      { name: "فرندة", homePrice: 700, officePrice: 450 },
      { name: "السوقر", homePrice: 650, officePrice: 400 },
      { name: "مهدية", homePrice: 700, officePrice: 450 },
      { name: "قصر الشلالة", homePrice: 750, officePrice: 450 },
    ],
  },
  {
    code: "16",
    name: "الجزائر",
    municipalities: [
      { name: "الجزائر الوسطى", homePrice: 450, officePrice: 250 },
      { name: "باب الزوار", homePrice: 450, officePrice: 250 },
      { name: "بئر مراد رايس", homePrice: 450, officePrice: 250 },
      { name: "الشراقة", homePrice: 500, officePrice: 300 },
      { name: "الرويبة", homePrice: 500, officePrice: 300 },
    ],
  },
  {
    code: "31",
    name: "وهران",
    municipalities: [
      { name: "وهران", homePrice: 550, officePrice: 300 },
      { name: "بئر الجير", homePrice: 550, officePrice: 300 },
      { name: "السانية", homePrice: 600, officePrice: 350 },
      { name: "أرزيو", homePrice: 650, officePrice: 400 },
    ],
  },
  {
    code: "25",
    name: "قسنطينة",
    municipalities: [
      { name: "قسنطينة", homePrice: 600, officePrice: 350 },
      { name: "الخروب", homePrice: 650, officePrice: 400 },
      { name: "عين السمارة", homePrice: 650, officePrice: 400 },
    ],
  },
  {
    code: "19",
    name: "سطيف",
    municipalities: [
      { name: "سطيف", homePrice: 600, officePrice: 350 },
      { name: "العلمة", homePrice: 650, officePrice: 400 },
      { name: "عين ولمان", homePrice: 700, officePrice: 450 },
    ],
  },
  {
    code: "09",
    name: "البليدة",
    municipalities: [
      { name: "البليدة", homePrice: 500, officePrice: 300 },
      { name: "بوفاريك", homePrice: 550, officePrice: 350 },
      { name: "العفرون", homePrice: 600, officePrice: 350 },
    ],
  },
];
