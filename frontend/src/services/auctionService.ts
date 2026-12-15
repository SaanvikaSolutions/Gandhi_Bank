import API from "../api/api";

const bankDay = new Intl.DateTimeFormat("sv-SE", { dateStyle: "short", timeZone: "Asia/Kolkata" });

export function isAuctionInNextSevenDays(auction: { status: string; auctionDate?: string }, now = Date.now()) {
  if (!["Upcoming", "Live"].includes(auction.status) || !auction.auctionDate) return false;
  const auctionDate = new Date(auction.auctionDate);
  if (!Number.isFinite(auctionDate.getTime())) return false;
  const date = bankDay.format(auctionDate);
  return date >= bankDay.format(now) && date <= bankDay.format(now + 6 * 86_400_000);
}

export const getAuctions = () =>
  API.get("/auctions");

export const getAuction = (id: string) =>
  API.get(`/auctions/${id}`);

export const createAuction = (data: any) =>
  API.post("/auctions", data);

export const updateAuction = (
  id: string,
  data: any
) =>
  API.put(`/auctions/${id}`, data);

export const deleteAuction = (id: string) =>
  API.delete(`/auctions/${id}`);
