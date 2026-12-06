import { NextRequest, NextResponse } from "next/server";

const BASE_URL = "https://api.rentcast.io/v1";

export async function GET(request: NextRequest) {
  const address = request.nextUrl.searchParams.get("address");
  if (!address) {
    return NextResponse.json({ error: "Address is required" }, { status: 400 });
  }

  const headers = {
    "X-Api-Key": process.env.RENTCAST_API_KEY ?? "",
    Accept: "application/json",
  };
  const query = `address=${encodeURIComponent(address)}`;

  const [valueRes, rentRes] = await Promise.all([
    fetch(`${BASE_URL}/avm/value?${query}`, { headers }),
    fetch(`${BASE_URL}/avm/rent/long-term?${query}`, { headers }),
  ]);

  if (!valueRes.ok || !rentRes.ok) {
    console.error("RentCast lookup failed:", valueRes.status, rentRes.status);
    return NextResponse.json({ error: "Lookup failed" }, { status: 502 });
  }

  const value = await valueRes.json();
  const rent = await rentRes.json();

  return NextResponse.json({
    purchasePrice: value.price ?? null,
    monthlyRent: rent.rent ?? null,
  });
}
