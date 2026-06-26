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