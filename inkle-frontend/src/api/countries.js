export async function getCountries() {
  const res = await fetch(
    "https://685013d7e7c42cfd17974a33.mockapi.io/countries"
  );
  return res.json();
}
