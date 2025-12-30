const BASE_URL = "https://685013d7e7c42cfd17974a33.mockapi.io";

export async function getTaxes() {
  const res = await fetch(`${BASE_URL}/taxes`);
  return res.json();
}

export async function updateTax(id, payload) {
  const res = await fetch(`${BASE_URL}/taxes/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  return res.json();
}
