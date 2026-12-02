import api from "../api/api";

export interface ContactSettings {
  officeAddress: string;
  phone1: string;
  phone2: string;
  email: string;
  workingHours: string;
  googleMapEmbed: string;
  facebookLink?: string;
  facebookEnabled?: boolean;
  instagramLink?: string;
  instagramEnabled?: boolean;
  twitterLink?: string;
  twitterEnabled?: boolean;
  linkedinLink?: string;
  linkedinEnabled?: boolean;
  youtubeLink?: string;
  youtubeEnabled?: boolean;
}

export function getPublicContactDetails(settings: Pick<ContactSettings, "officeAddress" | "phone1" | "phone2" | "email" | "workingHours">) {
  return {
    address: settings.officeAddress || "Museum Road, Governorpet, Vijayawada - 520002",
    phones: [settings.phone1 || "0866-2433379", settings.phone1 ? settings.phone2 : "0866-2436365"].filter(Boolean),
    email: settings.email || "info@gandhibank.com",
    hours: settings.workingHours,
  };
}

// GET
export const getContactSettings = () => {
  return api.get("/contact-settings");
};

// POST (optional - only if you actually use it)
export const createContactSettings = (data: ContactSettings) => {
  return api.post("/contact-settings", data);
};

// PUT
export const updateContactSettings = (data: ContactSettings) => {
  return api.put("/contact-settings", data);
};
